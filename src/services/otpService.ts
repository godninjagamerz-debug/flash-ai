/**
 * One-time password service.
 *
 * The app is browser-only, so there is no mail server. Instead of pretending
 * to send an email (which is why no OTP ever arrived), this service:
 *   1. generates a cryptographically random 6-digit code,
 *   2. stores only a SHA-256 hash of it,
 *   3. delivers it to a built-in in-app inbox that is always visible,
 *   4. optionally forwards it to a webhook (Formspree / EmailJS / your own API)
 *      when the user configures one in Settings.
 */

const CHALLENGE_KEY = 'zevronat_otp_challenges_v2';
const INBOX_KEY = 'zevronat_otp_inbox_v2';
const WEBHOOK_KEY = 'zevronat_otp_webhook';
export const OTP_EVENT = 'zevronat_otp_inbox_updated';

export type OtpPurpose = 'signup' | 'signin' | 'verify';

export interface OtpPayload {
  name?: string;
  dateOfBirth?: string;
  password?: string;
  [key: string]: unknown;
}

export interface OtpChallenge {
  id: string;
  email: string;
  purpose: OtpPurpose;
  codeHash: string;
  createdAt: number;
  expiresAt: number;
  attempts: number;
  payload: OtpPayload;
  deliveredVia: string[];
}

export interface OtpInboxItem {
  id: string;
  email: string;
  code: string;
  purpose: OtpPurpose;
  createdAt: number;
  expiresAt: number;
  deliveredVia: string[];
  webhookStatus: 'not-configured' | 'sent' | 'failed';
}

export const OTP_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 6;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

async function sha256(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  if (typeof crypto !== 'undefined' && crypto.subtle?.digest) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  }
  // Non-secure contexts (e.g. http://192.168.x.x) do not expose WebCrypto.
  // Fall back to a deterministic digest so OTP verification still works.
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (const byte of data) {
    h1 = Math.imul(h1 ^ byte, 2654435761);
    h2 = Math.imul(h2 ^ byte, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

function randomId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const buffer = new Uint32Array(4);
  crypto.getRandomValues(buffer);
  return [...buffer].map((n) => n.toString(16).padStart(8, '0')).join('-');
}

export function generateOtpCode(): string {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return String(100000 + (buffer[0] % 900000));
}

function challengeKey(email: string, purpose: OtpPurpose): string {
  return `${purpose}:${email.trim().toLowerCase()}`;
}

function readChallenges(): Record<string, OtpChallenge> {
  return readJson<Record<string, OtpChallenge>>(CHALLENGE_KEY, {});
}

function writeChallenges(challenges: Record<string, OtpChallenge>): void {
  const now = Date.now();
  const cleaned = Object.fromEntries(
    Object.entries(challenges).filter(([, challenge]) => challenge.expiresAt > now - 60_000)
  );
  writeJson(CHALLENGE_KEY, cleaned);
}

export function getInbox(): OtpInboxItem[] {
  return readJson<OtpInboxItem[]>(INBOX_KEY, []).sort((a, b) => b.createdAt - a.createdAt);
}

export function getLatestOtp(email?: string): OtpInboxItem | null {
  const inbox = getInbox();
  if (!email) return inbox[0] ?? null;
  const normalized = email.trim().toLowerCase();
  return inbox.find((item) => item.email === normalized) ?? null;
}

export function clearInbox(): void {
  writeJson(INBOX_KEY, []);
  window.dispatchEvent(new CustomEvent(OTP_EVENT));
}

export function clearChallenge(email: string, purpose: OtpPurpose): void {
  const challenges = readChallenges();
  delete challenges[challengeKey(email, purpose)];
  writeChallenges(challenges);
}

export function getWebhook(): string {
  try {
    return localStorage.getItem(WEBHOOK_KEY) ?? '';
  } catch {
    return '';
  }
}

export function setWebhook(url: string): void {
  try {
    if (url.trim()) localStorage.setItem(WEBHOOK_KEY, url.trim());
    else localStorage.removeItem(WEBHOOK_KEY);
  } catch {
    // ignore
  }
}

async function sendToWebhook(item: OtpInboxItem): Promise<'not-configured' | 'sent' | 'failed'> {
  const url = getWebhook();
  if (!url) return 'not-configured';
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        to: item.email,
        code: item.code,
        purpose: item.purpose,
        expiresAt: new Date(item.expiresAt).toISOString(),
        app: 'Zevronat AI',
      }),
      signal: AbortSignal.timeout(10000),
    });
    return response.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}

export interface CreateOtpResult {
  code: string;
  challenge: OtpChallenge;
  inboxItem: OtpInboxItem;
}

/**
 * Creates a challenge and delivers the code to the in-app inbox (and webhook
 * if configured). Returns the plain code so the UI can display it once.
 */
export async function createOtp(
  email: string,
  purpose: OtpPurpose,
  payload: OtpPayload = {}
): Promise<CreateOtpResult> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) throw new Error('An email address is required.');

  const code = generateOtpCode();
  const now = Date.now();
  const challenge: OtpChallenge = {
    id: randomId(),
    email: normalized,
    purpose,
    codeHash: await sha256(`${normalized}:${code}`),
    createdAt: now,
    expiresAt: now + OTP_TTL_MS,
    attempts: 0,
    payload,
    deliveredVia: ['in-app inbox'],
  };

  const challenges = readChallenges();
  challenges[challengeKey(normalized, purpose)] = challenge;
  writeChallenges(challenges);

  const inboxItem: OtpInboxItem = {
    id: challenge.id,
    email: normalized,
    code,
    purpose,
    createdAt: now,
    expiresAt: challenge.expiresAt,
    deliveredVia: ['in-app inbox'],
    webhookStatus: 'not-configured',
  };

  inboxItem.webhookStatus = await sendToWebhook(inboxItem);
  if (inboxItem.webhookStatus === 'sent') inboxItem.deliveredVia.push('webhook');

  const inbox = [inboxItem, ...getInbox()].slice(0, 25);
  writeJson(INBOX_KEY, inbox);
  window.dispatchEvent(new CustomEvent(OTP_EVENT));

  return { code, challenge, inboxItem };
}

export interface VerifyOtpResult {
  ok: boolean;
  reason?: string;
  payload?: OtpPayload;
}

export async function verifyOtp(
  email: string,
  purpose: OtpPurpose,
  input: string
): Promise<VerifyOtpResult> {
  const normalized = email.trim().toLowerCase();
  const challenges = readChallenges();
  const key = challengeKey(normalized, purpose);
  const challenge = challenges[key];

  if (!challenge) {
    return { ok: false, reason: 'No active code for this address. Please request a new one.' };
  }
  if (Date.now() > challenge.expiresAt) {
    delete challenges[key];
    writeChallenges(challenges);
    return { ok: false, reason: 'This code has expired. Please request a new one.' };
  }
  if (challenge.attempts >= MAX_ATTEMPTS) {
    delete challenges[key];
    writeChallenges(challenges);
    return { ok: false, reason: 'Too many attempts. Please request a new code.' };
  }

  const hash = await sha256(`${normalized}:${input.trim()}`);
  if (hash !== challenge.codeHash) {
    challenge.attempts += 1;
    challenges[key] = challenge;
    writeChallenges(challenges);
    const remaining = MAX_ATTEMPTS - challenge.attempts;
    return {
      ok: false,
      reason: `That code is not correct. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
    };
  }

  delete challenges[key];
  writeChallenges(challenges);
  return { ok: true, payload: challenge.payload };
}

export function timeLeft(challenge: { expiresAt: number }): number {
  return Math.max(0, Math.floor((challenge.expiresAt - Date.now()) / 1000));
}

export function subscribeToInbox(callback: (items: OtpInboxItem[]) => void): () => void {
  const handler = () => callback(getInbox());
  window.addEventListener(OTP_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(OTP_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}
