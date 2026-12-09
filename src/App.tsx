import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import { AuthProvider } from '@/components/auth/AuthProvider';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { BrowserCompatWarning } from '@/components/common/BrowserCompatWarning';
import { ResetNotification } from '@/components/common/ResetNotification';
import { SplashScreen } from '@/components/common/SplashScreen';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/toaster';
import { isSupabaseConfigured, supabase } from '@/db/supabase';
import { initializeCommonAnswers } from '@/services/commonAnswers';
import routes from './routes';

console.log('[App] Module loaded, isSupabaseConfigured:', isSupabaseConfigured);

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(false);
  const [hasSeenSplash, setHasSeenSplash] = useState(false);
  const [commonAnswersInitialized, setCommonAnswersInitialized] = useState(false);
  const [setupProgress, setSetupProgress] = useState(0);
  const modelInitializationStartedRef = useRef(false);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Check if setup was already done in a previous session - runs synchronously on mount
  useEffect(() => {
    let setupDone = false;
    try {
      setupDone = localStorage.getItem('zevronat_setup_complete') === 'true';
    } catch {
      // Ignore storage errors
    }

    if (setupDone) {
      setHasSeenSplash(true);
      setShowSplash(false);
      startBackgroundModelInitialization();
      return;
    }

    // First visit - show splash immediately for quick setup
    setShowSplash(true);
    startBackgroundModelInitialization();
    startQuickSetup();
  }, []);

  // Fallback: ensure splash shows on first visit if effect hasn't run yet
  // This handles the initial render before useEffect fires
  const fallbackTriggeredRef = useRef(false);
  useEffect(() => {
    if (fallbackTriggeredRef.current) return;
    if (!hasSeenSplash && !showSplash) {
      try {
        const setupDone = localStorage.getItem('zevronat_setup_complete') === 'true';
        if (!setupDone) {
          fallbackTriggeredRef.current = true;
          setShowSplash(true);
          startQuickSetup();
        }
      } catch {}
    }
  }, [hasSeenSplash, showSplash]);

  const startQuickSetup = () => {
    setSetupProgress(0);
    // Quick setup animation - completes in ~3 seconds
    progressIntervalRef.current = setInterval(() => {
      setSetupProgress(prev => {
        if (prev >= 100) {
          if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
          return 100;
        }
        // Use integer increment to avoid decimals
        return Math.min(100, prev + Math.floor(Math.random() * 15) + 1);
      });
    }, 200);
  };

  const startBackgroundModelInitialization = () => {
    if (modelInitializationStartedRef.current) return;
    modelInitializationStartedRef.current = true;

    // The Zevronat engine is pure TypeScript and needs no model download.
    // Warm up the CLM hierarchy and Krypton engine
    import('@/engine/krypton/engine').then(({ krypton }) => {
      return krypton.initialize();
    }).then(() => {
      console.log('[App] Zevronat engine (CLM + Krypton) ready');
    }).catch(err => {
      console.warn('[App] Engine warm-up failed:', err);
    });
  };

  const handleSplashComplete = () => {
    // Called by SplashScreen after its exit animation completes
    setShowSplash(false);
    setHasSeenSplash(true);
    // Mark setup as complete for future visits
    try {
      localStorage.setItem('zevronat_setup_complete', 'true');
    } catch {}
    startBackgroundModelInitialization();
  };

  useEffect(() => {
    // Initialize common answers cache in BACKGROUND - don't block app load
    if (!commonAnswersInitialized) {
      initializeCommonAnswers().then(() => {
        setCommonAnswersInitialized(true);
      }).catch(err => {
        console.warn('[App] Common answers init failed:', err);
        setCommonAnswersInitialized(true);
      });
    }

    // Preload the Chat route so it's ready when splash completes
    import('./pages/Chat').catch(() => {});
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, []);

  console.log('[App] Rendering full app with ThemeProvider');
  return (
    <ThemeProvider defaultTheme="light" storageKey="zevronat-ui-theme">
      {showSplash && !hasSeenSplash && (
        <SplashScreen
          onComplete={handleSplashComplete}
          ready={setupProgress >= 100}
          progress={setupProgress}
          message="Setting up Zevronat AI — loading intelligence modules..."
        />
      )}
      <Router>
        <AuthProvider client={supabase}>
          <RequireAuth whiteList={['/login', '/plans', '/', '/builder']}>
            <div className="flex flex-col min-h-screen bg-background">
              <main className="flex-grow">
                <Suspense fallback={(
                  <div role="status" className="flex min-h-screen items-center justify-center bg-background">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                      <p className="text-sm text-muted-foreground">Loading Zevronat AI…</p>
                    </div>
                  </div>
                )}>
                  <Routes>
                    {routes.map((route, index) => (
                      <Route key={index} path={route.path} element={route.element} />
                    ))}
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Suspense>
              </main>
            </div>
            <ResetNotification />
            <BrowserCompatWarning />
          </RequireAuth>
          <Toaster />
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
};

export default App;