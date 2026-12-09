/**
 * Anonymous Session Service
 * Manages anonymous user sessions for accessing Zevronat AI without login
 */

const ANON_SESSION_KEY = 'zevronat_anon_session';
const ANON_SESSION_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

export interface AnonSession {
  id: string;
  createdAt: number;
  expiresAt: number;
}

/**
 * Get or create an anonymous session
 */
export function getOrCreateAnonSession(): AnonSession {
  try {
    const stored = localStorage.getItem(ANON_SESSION_KEY);
    if (stored) {
      const session: AnonSession = JSON.parse(stored);
      // Check if expired
      if (Date.now() < session.expiresAt) {
        return session;
      }
    }
  } catch {
    // Continue if localStorage is unavailable
  }

  // Create new session
  const now = Date.now();
  const session: AnonSession = {
    id: `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: now,
    expiresAt: now + ANON_SESSION_EXPIRY,
  };

  try {
    localStorage.setItem(ANON_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Continue if localStorage is unavailable
  }

  return session;
}

/**
 * Get the current anonymous session (or null if not available)
 */
export function getCurrentAnonSession(): AnonSession | null {
  try {
    const stored = localStorage.getItem(ANON_SESSION_KEY);
    if (stored) {
      const session: AnonSession = JSON.parse(stored);
      if (Date.now() < session.expiresAt) {
        return session;
      }
    }
  } catch {
    // Continue if localStorage is unavailable
  }
  return null;
}

/**
 * Clear anonymous session
 */
export function clearAnonSession(): void {
  try {
    localStorage.removeItem(ANON_SESSION_KEY);
  } catch {
    // Continue if localStorage is unavailable
  }
}

const ANON_CREDITS_KEY = 'zevronat_anon_credits';
const ANON_CREDITS_DAILY_LIMIT = 5;
const ANON_CREDITS_RESET_KEY = 'zevronat_anon_credits_reset';

function getTodayTimestamp(): number {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
}

/**
 * Get remaining anonymous credits for today
 */
export function getAnonRemainingCredits(): number {
  try {
    const resetTimestamp = parseInt(localStorage.getItem(ANON_CREDITS_RESET_KEY) || '0', 10);
    const today = getTodayTimestamp();
    
    if (resetTimestamp !== today) {
      // New day, reset credits
      localStorage.setItem(ANON_CREDITS_KEY, ANON_CREDITS_DAILY_LIMIT.toString());
      localStorage.setItem(ANON_CREDITS_RESET_KEY, today.toString());
      return ANON_CREDITS_DAILY_LIMIT;
    }
    
    const stored = localStorage.getItem(ANON_CREDITS_KEY);
    if (stored) {
      return Math.max(0, parseInt(stored, 10));
    }
    // First time, initialize
    localStorage.setItem(ANON_CREDITS_KEY, ANON_CREDITS_DAILY_LIMIT.toString());
    localStorage.setItem(ANON_CREDITS_RESET_KEY, today.toString());
    return ANON_CREDITS_DAILY_LIMIT;
  } catch {
    return ANON_CREDITS_DAILY_LIMIT;
  }
}

/**
 * Check if anonymous user has credits remaining
 */
export function hasAnonCredits(): boolean {
  return getAnonRemainingCredits() > 0;
}

/**
 * Decrement anonymous credits (call when message is sent)
 */
export function decrementAnonCredits(): void {
  try {
    const remaining = getAnonRemainingCredits();
    if (remaining > 0) {
      localStorage.setItem(ANON_CREDITS_KEY, (remaining - 1).toString());
    }
  } catch {
    // Ignore errors
  }
}