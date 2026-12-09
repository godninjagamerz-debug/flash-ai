import { useEffect, useState } from 'react';

/**
 * Browser Compatibility Warning Component
 * Shows warning for browsers without WebGPU support
 * Now self-contained without external service dependency
 */

interface BrowserCompat {
  webgpu: boolean;
  webgl: boolean;
  creditRate: 'normal' | 'reduced' | 'minimal';
  vramMB: number | null;
  device: 'cpu' | 'gpu' | 'unknown';
  supported: boolean;
  message: string;
}

function checkCompatibility(): BrowserCompat {
  // Check WebGPU support
  const webgpu = typeof navigator !== 'undefined' && 'gpu' in navigator;

  // Check WebGL support
  let webgl = false;
  try {
    const canvas = document.createElement('canvas');
    webgl = !!(
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')
    );
  } catch {
    webgl = false;
  }

  // Estimate VRAM and credit rate
  let vramMB: number | null = null;
  let device: 'cpu' | 'gpu' | 'unknown' = 'unknown';
  let creditRate: 'normal' | 'reduced' | 'minimal' = 'minimal';
  let message = 'WebGPU not available. AI features will run on CPU (slower).';
  let supported = false;

  if (webgpu) {
    // We can't synchronously check VRAM, assume reasonable defaults
    // The actual check happens asynchronously in the neural chatbot
    creditRate = 'normal';
    device = 'gpu';
    supported = true;
    message = 'Full hardware acceleration available. Optimal AI performance.';
  } else if (webgl) {
    creditRate = 'reduced';
    device = 'cpu';
    supported = true;
    message = 'WebGL available but no WebGPU. AI will run with reduced performance.';
  } else {
    creditRate = 'minimal';
    device = 'cpu';
    supported = false;
    message = 'No WebGPU or WebGL support. AI features may not work correctly.';
  }

  return { webgpu, webgl, creditRate, vramMB, device, supported, message };
}

export function BrowserCompatWarning() {
  const [compat, setCompat] = useState<BrowserCompat | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Check localStorage for cached compatibility
    const cached = localStorage.getItem('zevronat_browser_compat');
    if (cached) {
      try {
        setCompat(JSON.parse(cached));
      } catch {
        // Ignore parse errors
      }
    }

    // Run fresh check synchronously first
    const initial = checkCompatibility();
    setCompat(initial);
    localStorage.setItem('zevronat_browser_compat', JSON.stringify(initial));
  }, []);

  if (!compat || dismissed || compat.supported) {
    return null;
  }

  const isReduced = compat.creditRate === 'reduced';
  const isMinimal = compat.creditRate === 'minimal';

  return (
    <div
      className={`pointer-events-none fixed bottom-4 right-4 z-50 max-w-md animate-slide-up ${
        isMinimal ? 'border-red-500/50 bg-red-500/10' : 'border-amber-500/50 bg-amber-500/10'
      } dark:border-white/10 backdrop-blur-sm rounded-xl border p-4 shadow-xl`}
      role="alert"
    >
      <div className="flex items-start gap-3">
        <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
          isMinimal ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'
        }`}>
          {isMinimal ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white dark:text-gray-100">
            {isMinimal ? 'Browser Not Fully Supported' : 'Limited Hardware Acceleration'}
          </p>
          <p className="text-xs text-gray-300 dark:text-gray-400 mt-1 leading-relaxed">
            {compat.message}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
              isMinimal ? 'bg-red-500/20 text-red-300 border border-red-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
            }`}>
              Credit Rate: {isMinimal ? 'Minimal' : 'Reduced'}
            </span>
          </div>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="pointer-events-auto flex-shrink-0 text-gray-400 hover:text-white dark:text-gray-500 dark:hover:text-gray-100 transition-colors"
          aria-label="Dismiss warning"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {isMinimal && (
        <div className="mt-3 pt-3 border-t border-white/10">
          <p className="text-xs text-gray-400 dark:text-gray-500">
            <strong>Recommended browsers:</strong> Chrome 113+, Edge 113+, Firefox 120+, Safari 16.4+
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Hook to get browser compatibility info
 */
export function useBrowserCompat() {
  const [compat, setCompat] = useState<BrowserCompat | null>(null);

  useEffect(() => {
    const cached = localStorage.getItem('zevronat_browser_compat');
    if (cached) {
      try {
        setCompat(JSON.parse(cached));
      } catch {}
    }
    // Run fresh check
    const initial = checkCompatibility();
    setCompat(initial);
    localStorage.setItem('zevronat_browser_compat', JSON.stringify(initial));
  }, []);

  return compat;
}