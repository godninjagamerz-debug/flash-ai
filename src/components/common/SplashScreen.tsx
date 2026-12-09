import { useEffect, useState, useRef } from 'react';
import { Zap, Sparkles } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
  ready?: boolean; // When true, start the exit animation
  progress?: number; // External progress (0-100)
  message?: string; // External message to display
}

const loadingMessages = [
  'Initializing Zevzenith 1.1...',
  'Loading neural networks...',
  'Calibrating language models...',
  'Establishing secure connection...',
  'Optimizing response algorithms...',
  'Preparing conversation engine...',
  'Loading knowledge base...',
  'Configuring user preferences...',
  'Activating intelligence modules...',
  'Synchronizing data streams...',
  'Warming up processors...',
  'Checking system integrity...',
  'Loading conversation history...',
  'Initializing chat interface...',
  'Preparing AI assistant...',
  'Almost ready...',
  'Finalizing setup...',
  'Getting everything ready...',
];

export function SplashScreen({ onComplete, ready = false, progress: externalProgress, message: externalMessage }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const messageIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const exitTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Determine if we're using external progress or internal animation
  const useExternalProgress = externalProgress !== undefined;

  // Start progress animation immediately (only if not using external progress)
  useEffect(() => {
    if (useExternalProgress) return;

    setShowContent(true);
    // Progress animation (0 to 100)
    progressIntervalRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
          return 100;
        }
        return prev + 1;
      });
    }, 20); // ~2 seconds to reach 100

    // Message rotation
    messageIntervalRef.current = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % loadingMessages.length);
    }, 200);

    return () => {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      if (messageIntervalRef.current) clearInterval(messageIntervalRef.current);
      if (exitTimeoutRef.current) clearTimeout(exitTimeoutRef.current);
    };
  }, [useExternalProgress]);

  // Sync with external progress
  useEffect(() => {
    if (useExternalProgress && externalProgress !== undefined) {
      setProgress(externalProgress);
    }
  }, [externalProgress, useExternalProgress]);

  const displayProgress = useExternalProgress ? (externalProgress ?? progress) : progress;
  const displayProgressInt = Math.floor(displayProgress);
  const displayMessage = externalMessage || loadingMessages[messageIndex];

  // When ready prop becomes true, start exit animation
  // Use displayProgress (which accounts for external progress) for the check
  const currentProgressRef = useRef(displayProgress);
  currentProgressRef.current = displayProgress;

  useEffect(() => {
    if (ready && !isExiting && currentProgressRef.current >= 100) {
      setIsExiting(true);
      exitTimeoutRef.current = setTimeout(() => {
        onComplete();
      }, 500);
    }
  }, [ready, isExiting, onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center transition-opacity duration-700 ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      } bg-gradient-to-br from-white via-gray-50 to-white dark:from-gray-900 dark:via-gray-950 dark:to-gray-900`}
    >
      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full blur-3xl animate-pulse bg-indigo-400/20" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-3xl animate-pulse delay-1000 bg-purple-400/10" />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center gap-8">
        {/* Logo with animations */}
        <div
          className={`relative transition-all duration-1000 ${
            isExiting ? 'scale-50 -translate-y-32' : 'scale-100'
          }`}
        >
          {/* Glow effect */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-48 h-48 rounded-full blur-3xl animate-pulse bg-indigo-400/30" />
          </div>

          {/* Logo container */}
          <div className="relative w-40 h-40 flex items-center justify-center">
            <div className="absolute inset-0 rounded-3xl animate-float shadow-2xl bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-transparent shadow-indigo-500/50" />
            <div className="relative w-32 h-32 rounded-3xl flex items-center justify-center shadow-2xl animate-float bg-gradient-to-br from-indigo-500 via-purple-600 to-blue-700 shadow-indigo-500/50">
              <Zap className="w-16 h-16 text-white" />
            </div>
          </div>
        </div>

        {/* App name */}
        <div
          className={`text-center transition-all duration-1000 ${
            isExiting ? 'opacity-0 translate-y-8' : 'opacity-100'
          }`}
        >
          <h1 className="text-5xl font-bold mb-2 animate-fade-in bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-transparent">
            Zevronat AI
          </h1>
          <p className="text-lg font-medium animate-fade-in-delay text-muted-foreground">
            Powered by Zevzenith 1.1
          </p>
        </div>

        {/* Progress bar */}
        <div
          className={`w-80 max-w-[90vw] transition-all duration-1000 ${
            isExiting ? 'opacity-0 translate-y-8' : 'opacity-100'
          }`}
        >
          <div className="relative h-2 rounded-full overflow-hidden backdrop-blur-sm bg-muted/30">
            <div
              className="absolute inset-y-0 left-0 rounded-full transition-all duration-300 ease-out shadow-lg bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-600 shadow-indigo-500/50"
              style={{ width: `${displayProgressInt}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
            </div>
          </div>

          {/* Progress percentage */}
          <div className="flex items-center justify-between mt-3">
            <span className="text-sm font-mono text-muted-foreground">
              {displayProgressInt}%
            </span>
            <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
              {displayProgressInt === 100 ? 'Complete!' : 'Loading...'}
            </span>
          </div>
        </div>

        {/* Loading messages */}
        <div
          className={`h-8 transition-all duration-1000 ${
            isExiting ? 'opacity-0 translate-y-8' : 'opacity-100'
          }`}
        >
          <p className="text-sm font-medium animate-fade-in-out text-center px-4 text-muted-foreground">
            {displayMessage}
          </p>
        </div>

        {/* Decorative elements */}
        <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 flex gap-2">
          <div className="w-2 h-2 rounded-full animate-bounce bg-indigo-500/50" />
          <div className="w-2 h-2 rounded-full animate-bounce delay-100 bg-indigo-500/50" />
          <div className="w-2 h-2 rounded-full animate-bounce delay-200 bg-indigo-500/50" />
        </div>
      </div>
    </div>
  );
}
