import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User, Session, SupabaseClient } from '@supabase/supabase-js';
import type { Profile } from '@/types/types';
import { profilesApi } from '@/db/api';
import { isSupabaseConfigured } from '@/db/supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  loginAsGuest: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getGuestProfile(): Profile | null {
  try {
    const guestRaw = localStorage.getItem('zevronat_guest_user');
    return guestRaw ? JSON.parse(guestRaw) as Profile : null;
  } catch {
    return null;
  }
}

function storeGuestProfile(profile: Profile): void {
  try {
    localStorage.setItem('zevronat_guest_user', JSON.stringify(profile));
  } catch {
    // Guest mode remains usable for this session without persistent storage.
  }
}

function removeGuestProfile(): void {
  try {
    localStorage.removeItem('zevronat_guest_user');
  } catch {
    // Ignore unavailable storage.
  }
}

const LOCAL_SESSION_KEY = 'zevronat_local_session';

function getLocalSession(): { email: string; createdAt: string } | null {
  try {
    const data = localStorage.getItem(LOCAL_SESSION_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

function createLocalProfile(email: string): Profile {
  const localId = `local_${btoa(email).replace(/[^a-zA-Z0-9]/g, '').slice(0, 20)}`;
  // Get stored user data for name, DOB, email confirmation
  let name: string | null = null;
  let dateOfBirth: string | null = null;
  let emailConfirmed = true; // Default to true for backward compatibility

  try {
    const users = JSON.parse(localStorage.getItem('zevronat_local_users') || '{}');
    const emailKey = email.toLowerCase();
    if (users[emailKey]) {
      name = users[emailKey].name || null;
      dateOfBirth = users[emailKey].dateOfBirth || null;
      emailConfirmed = users[emailKey].emailConfirmed !== false; // Default true for existing users
    }
  } catch {}

  return {
    id: localId,
    username: email.split('@')[0],
    full_name: name,
    email,
    plan: 'free',
    role: 'user',
    avatar_url: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    upload_limit_mb: 10240,
    api_enabled: true,
    country_code: 'US',
    currency_code: 'USD',
    credits: 999999999,
    plan_billing_cycle: 'monthly',
    plan_expires_at: null,
    total_messages_sent: 0,
    name,
    date_of_birth: dateOfBirth,
    email_confirmed: emailConfirmed,
  };
}

// Create a complete mock User object for local auth that satisfies Supabase User type
function createMockUser(email: string, localId: string): User {
  return {
    id: localId,
    email,
    aud: 'authenticated',
    role: 'authenticated',
    email_confirmed_at: new Date().toISOString(),
    phone: '',
    confirmed_at: new Date().toISOString(),
    last_sign_in_at: new Date().toISOString(),
    app_metadata: { provider: 'local', providers: ['local'] },
    user_metadata: { email },
    identities: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_anonymous: false,
  } as User;
}

interface AuthProviderProps {
  client: SupabaseClient;
  children: ReactNode;
}

export function AuthProvider({ client, children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    console.log('[AuthProvider] refreshProfile called');
    if (user) {
      const profileData = await profilesApi.getCurrentProfile();
      setProfile(profileData);
    } else {
      setProfile(getGuestProfile());
    }
  }, [user]);

  const loginAsGuest = () => {
    console.log('[AuthProvider] loginAsGuest called');
    const guestId = `guest_${Math.random().toString(36).slice(2, 10)}`;
    const guestUser: Profile = {
      id: guestId,
      username: 'Guest User',
      full_name: 'Guest User',
      email: 'guest@zevronat.ai',
      plan: 'free',
      role: 'user',
      avatar_url: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      upload_limit_mb: 10240,
      api_enabled: true,
      country_code: 'US',
      currency_code: 'USD',
      credits: 999999999,
      plan_billing_cycle: 'monthly',
      plan_expires_at: null,
      total_messages_sent: 0,
    };
    storeGuestProfile(guestUser);
    setProfile(guestUser);
  };

  useEffect(() => {
    console.log('[AuthProvider] Initializing auth...');
    let isMounted = true;

    const initAuth = async () => {
      // If Supabase is not configured, skip the network call entirely
      if (!isSupabaseConfigured) {
        console.log('[AuthProvider] Supabase not configured, using local/guest auth');
        if (isMounted) {
          const localSession = getLocalSession();
          if (localSession) {
            console.log('[AuthProvider] Found local session:', localSession.email);
            const localProfile = createLocalProfile(localSession.email);
            setProfile(localProfile);
            setUser(createMockUser(localSession.email, localProfile.id));
          } else {
            const guestProfile = getGuestProfile();
            if (guestProfile) {
              setProfile(guestProfile);
            }
          }
          setLoading(false);
        }
        return;
      }

      try {
        // Get initial session from Supabase (with timeout protection)
        const { data: { session }, error } = await client.auth.getSession();
        if (error) {
          console.error('[AuthProvider] Get session error:', error);
        }

        if (isMounted) {
          if (session?.user) {
            setSession(session);
            setUser(session.user);
            // Fetch profile
            const profileData = await profilesApi.getCurrentProfile();
            setProfile(profileData);
          } else {
            // No Supabase session - check for local session
            const localSession = getLocalSession();
            if (localSession) {
              console.log('[AuthProvider] Found local session:', localSession.email);
              const localProfile = createLocalProfile(localSession.email);
              setProfile(localProfile);
              // Create a complete mock user object for local auth
              setUser(createMockUser(localSession.email, localProfile.id));
            } else {
              // No session - check for guest profile
              const guestProfile = getGuestProfile();
              if (guestProfile) {
                setProfile(guestProfile);
              }
            }
          }
          setLoading(false);
        }
      } catch (e) {
        console.error('[AuthProvider] Auth init error:', e);
        // Fallback to guest mode
        if (isMounted) {
          const guestProfile = getGuestProfile();
          if (guestProfile) {
            setProfile(guestProfile);
          }
          setLoading(false);
        }
      }
    };

    initAuth();

    // Only listen for auth state changes if Supabase is configured
    let subscription: { unsubscribe: () => void } | null = null;
    if (isSupabaseConfigured) {
      const { data } = client.auth.onAuthStateChange(async (event, session) => {
        console.log('[AuthProvider] Auth state changed:', event, session?.user?.id);

        if (!isMounted) return;

        if (session?.user) {
          // Check if email is confirmed for Supabase users
          if (!session.user.email_confirmed_at) {
            console.log('[AuthProvider] Email not confirmed, signing out');
            await client.auth.signOut();
            setSession(null);
            setUser(null);
            setProfile(null);
            return;
          }

          setSession(session);
          setUser(session.user);
          const profileData = await profilesApi.getCurrentProfile();
          setProfile(profileData);
        } else if (event === 'SIGNED_OUT') {
          setSession(null);
          setUser(null);
          // Check for local session after Supabase sign out
          const localSession = getLocalSession();
          if (localSession) {
            const localProfile = createLocalProfile(localSession.email);
            setProfile(localProfile);
            setUser(createMockUser(localSession.email, localProfile.id));
          } else {
            setProfile(getGuestProfile());
          }
        }
      });
      subscription = data.subscription;
    }

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    removeGuestProfile();
    // Clear local session
    try {
      localStorage.removeItem(LOCAL_SESSION_KEY);
    } catch {}
    try {
      localStorage.removeItem('zevronat_anon_session');
      sessionStorage.removeItem('zevronat_daily_used');
    } catch {}
    await client.auth.signOut().catch(() => {});
    setUser(null);
    setSession(null);
    setProfile(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, session, profile, loading, signOut, refreshProfile, loginAsGuest }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}