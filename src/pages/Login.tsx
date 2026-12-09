import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowRight, Sparkles, RotateCcw, AlertCircle, Mail, User, Calendar,
  Lock, CheckCircle, Loader2, ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { OtpInbox } from '@/components/auth/OtpInbox';
import { supabase, isSupabaseConfigured } from '@/db/supabase';
import { toast } from 'sonner';
import { ZevronatLogo } from '@/components/common/ZevronatLogo';
import { guestService } from '@/services/guestService';
import {
  createOtp,
  verifyOtp,
  OTP_TTL_MS,
  type OtpPurpose,
} from '@/services/otpService';

const LOCAL_AUTH_KEY = 'zevronat_local_users';
const LOCAL_SESSION_KEY = 'zevronat_local_session';

interface LocalUser {
  hash: string;
  salt: string;
  createdAt: string;
  name?: string;
  dateOfBirth?: string;
  emailConfirmed?: boolean;
}

async function hashPassword(password: string, salt?: string): Promise<{ hash: string; salt: string }> {
  const encoder = new TextEncoder();
  const saltBytes = salt ? new TextEncoder().encode(salt) : crypto.getRandomValues(new Uint8Array(16));
  const saltStr = Array.from(saltBytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  const data = encoder.encode(password + saltStr);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hash = Array.from(new Uint8Array(hashBuffer)).map((b) => b.toString(16).padStart(2, '0')).join('');
  return { hash, salt: saltStr };
}

async function verifyPassword(password: string, hash: string, salt: string): Promise<boolean> {
  const { hash: computed } = await hashPassword(password, salt);
  return computed === hash;
}

function getLocalUsers(): Record<string, LocalUser> {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_AUTH_KEY) || '{}') as Record<string, LocalUser>;
  } catch {
    return {};
  }
}

function saveLocalUsers(users: Record<string, LocalUser>): void {
  try {
    localStorage.setItem(LOCAL_AUTH_KEY, JSON.stringify(users));
  } catch {
    // ignore
  }
}

function createLocalSession(email: string): void {
  try {
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify({ email, createdAt: new Date().toISOString() }));
  } catch {
    // ignore
  }
}

function calculateAge(dateOfBirth: string): number {
  const birthDate = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
  return age;
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
  const [purpose, setPurpose] = useState<OtpPurpose>('signin');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [otp, setOtp] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [otpTimer, setOtpTimer] = useState(0);
  const [resendDisabled, setResendDisabled] = useState(false);

  const from = (location.state as { from?: { pathname?: string } })?.from?.pathname || '/';

  useEffect(() => {
    if (otpTimer <= 0) return;
    const interval = window.setInterval(() => {
      setOtpTimer((previous) => {
        if (previous <= 1) {
          setResendDisabled(false);
          return 0;
        }
        return previous - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [otpTimer]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const startOtp = async (
    targetEmail: string,
    nextPurpose: OtpPurpose,
    payload: Record<string, unknown> = {}
  ) => {
    await createOtp(targetEmail, nextPurpose, payload);
    setPurpose(nextPurpose);
    setStep('otp');
    setOtp('');
    setOtpTimer(Math.floor(OTP_TTL_MS / 1000));
    setResendDisabled(true);
    toast.success('Code generated — it is shown below and in your local inbox.');
  };

  const handleCredentials = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const emailKey = email.trim().toLowerCase();

    try {
      if (!emailKey || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailKey)) {
        throw new Error('Please enter a valid email address.');
      }
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters.');
      }

      if (mode === 'signup') {
        if (!name.trim()) throw new Error('Please enter your full name.');
        if (!dateOfBirth) throw new Error('Please enter your date of birth.');
        if (calculateAge(dateOfBirth) < 13) {
          throw new Error('You must be at least 13 years old to create an account.');
        }
        if (getLocalUsers()[emailKey]) {
          throw new Error('An account already exists for this email. Sign in instead.');
        }

        await startOtp(emailKey, 'signup', {
          name: name.trim(),
          dateOfBirth,
          password,
        });
        return;
      }

      // Sign in
      if (isSupabaseConfigured) {
        try {
          const { data, error: supabaseError } = await supabase.auth.signInWithPassword({
            email: emailKey,
            password,
          });
          if (!supabaseError && data.user) {
            if (!data.user.email_confirmed_at) {
              throw new Error('Verify your email before signing in, or use the local account flow.');
            }
            guestService.exitGuestMode();
            toast.success('Welcome back!');
            navigate(from, { replace: true });
            return;
          }
        } catch (supabaseError) {
          console.log('[Login] Supabase sign-in unavailable, using local account:', supabaseError);
        }
      }

      const user = getLocalUsers()[emailKey];
      if (!user) {
        throw new Error('No account found for this email. Create an account first.');
      }

      const valid = await verifyPassword(password, user.hash, user.salt);
      if (!valid) throw new Error('Incorrect password.');

      if (user.emailConfirmed === false) {
        await startOtp(emailKey, 'verify');
        return;
      }

      createLocalSession(emailKey);
      guestService.exitGuestMode();
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Authentication failed.';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!/^\d{6}$/.test(otp.trim())) {
        throw new Error('Enter the 6-digit code.');
      }

      const emailKey = email.trim().toLowerCase();
      const result = await verifyOtp(emailKey, purpose, otp.trim());
      if (!result.ok) throw new Error(result.reason || 'Verification failed.');

      const payload = result.payload ?? {};

      if (purpose === 'signup') {
        const users = getLocalUsers();
        const { hash, salt } = await hashPassword(String(payload.password ?? password));
        users[emailKey] = {
          hash,
          salt,
          createdAt: new Date().toISOString(),
          name: payload.name as string | undefined,
          dateOfBirth: payload.dateOfBirth as string | undefined,
          emailConfirmed: true,
        };
        saveLocalUsers(users);
      } else {
        const users = getLocalUsers();
        if (users[emailKey]) {
          users[emailKey].emailConfirmed = true;
          saveLocalUsers(users);
        }
      }

      createLocalSession(emailKey);
      guestService.exitGuestMode();
      toast.success(purpose === 'signup' ? 'Account created and verified!' : 'Email verified — welcome back!');
      navigate(from, { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Verification failed.';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendDisabled || loading) return;
    setError(null);
    setResendDisabled(true);
    try {
      const emailKey = email.trim().toLowerCase();
      if (purpose === 'signup') {
        await startOtp(emailKey, 'signup', { name: name.trim(), dateOfBirth, password });
      } else {
        await startOtp(emailKey, purpose);
      }
      toast.success('New code generated.');
    } catch (err) {
      setResendDisabled(false);
      toast.error(err instanceof Error ? err.message : 'Could not resend the code.');
    }
  };

  const handleGuestEntry = () => {
    guestService.enterGuestMode();
    toast.info('Entered Guest Mode — unlimited free access');
    navigate(from, { replace: true });
  };

  const handleBack = () => {
    setStep('credentials');
    setOtp('');
    setError(null);
    setOtpTimer(0);
    setResendDisabled(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 dark:bg-neutral-950">
      <Card className="w-full max-w-md border border-gray-200 bg-white shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
        <CardHeader className="space-y-2 pb-4 text-center">
          <div className="mb-2 flex justify-center">
            <ZevronatLogo className="h-12 w-12" />
          </div>
          <CardTitle className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
            {step === 'otp'
              ? 'Verify your email'
              : mode === 'signup'
                ? 'Create your account'
                : 'Welcome to Zevronat AI'}
          </CardTitle>
          <CardDescription>
            {step === 'otp'
              ? `Enter the 6-digit code for ${email}`
              : mode === 'signup'
                ? 'Your verification code appears instantly — no email needed'
                : 'Sign in to sync your chats in this browser'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {step === 'credentials' && (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={handleGuestEntry}
                className="flex w-full items-center justify-center gap-2 border-dashed border-indigo-500/50 py-5 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-900/30"
              >
                <Sparkles className="h-4 w-4" />
                Continue as Guest (Unlimited)
              </Button>

              <div className="relative my-2">
                <Separator />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="bg-white px-2 text-xs uppercase text-muted-foreground dark:bg-neutral-900">
                    Email authentication
                  </span>
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {step === 'otp' ? (
            <form onSubmit={handleVerify} className="space-y-3">
              <OtpInbox email={email} onUse={(code) => setOtp(code)} compact />

              <div className="space-y-1">
                <Label htmlFor="otp">Verification code</Label>
                <Input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  placeholder="000000"
                  value={otp}
                  onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                  disabled={loading}
                  autoFocus
                  className="text-center font-mono text-2xl tracking-[0.4em]"
                  maxLength={6}
                  autoComplete="one-time-code"
                />
              </div>

              <Button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="mt-2 w-full bg-indigo-600 hover:bg-indigo-700"
              >
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
                Verify & continue
              </Button>

              <div className="text-center text-sm">
                <p className="text-gray-500 dark:text-gray-400">
                  Code expires in{' '}
                  <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                    {formatTime(otpTimer)}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resendDisabled || loading}
                  className="mt-1 inline-block text-xs text-indigo-600 hover:underline disabled:opacity-50 dark:text-indigo-400"
                >
                  {resendDisabled ? `Resend available in ${formatTime(otpTimer)}` : 'Resend code'}
                </button>
              </div>

              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={loading}
                  className="text-xs text-gray-500 hover:underline dark:text-gray-400"
                >
                  ← Back to email entry
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleCredentials} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    disabled={loading}
                    className="h-10 pl-10"
                    autoComplete="email"
                  />
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    minLength={6}
                    disabled={loading}
                    className="h-10 pl-10"
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  />
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                </div>
              </div>

              {mode === 'signup' && (
                <>
                  <div className="space-y-1">
                    <Label htmlFor="name">Full name</Label>
                    <div className="relative">
                      <Input
                        id="name"
                        type="text"
                        placeholder="Alex Morgan"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        required
                        disabled={loading}
                        className="h-10 pl-10"
                        autoComplete="name"
                      />
                      <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="dob">Date of birth</Label>
                    <div className="relative">
                      <Input
                        id="dob"
                        type="date"
                        value={dateOfBirth}
                        onChange={(event) => setDateOfBirth(event.target.value)}
                        required
                        disabled={loading}
                        className="h-10 pl-10"
                        max={new Date(Date.now() - 13 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                      />
                      <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    </div>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400">Must be 13 or older</p>
                  </div>
                </>
              )}

              <Button type="submit" disabled={loading} className="mt-2 w-full bg-indigo-600 hover:bg-indigo-700">
                {loading ? (
                  <RotateCcw className="mr-2 h-4 w-4 animate-spin" />
                ) : mode === 'signup' ? (
                  <ArrowRight className="mr-2 h-4 w-4" />
                ) : (
                  <CheckCircle className="mr-2 h-4 w-4" />
                )}
                {mode === 'signup' ? 'Create account & get code' : 'Sign in'}
              </Button>
            </form>
          )}

          {step === 'credentials' && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'signup' ? 'signin' : 'signup');
                  setError(null);
                }}
                className="text-xs text-indigo-600 hover:underline dark:text-indigo-400"
              >
                {mode === 'signup'
                  ? 'Already have an account? Sign in'
                  : "Don't have an account? Sign up"}
              </button>
            </div>
          )}

          {!isSupabaseConfigured && step === 'credentials' && (
            <p className="text-center text-xs text-muted-foreground">
              Local mode — accounts and codes stay in this browser.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
