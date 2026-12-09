/**
 * UpgradeModal — simplified for Zevronat AI Free tier.
 * All features are free, so this just informs users they already have access.
 */
import { useNavigate } from 'react-router-dom';
import { Crown, Sparkles, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog, DialogContent, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  /** Optional feature name to show in the headline */
  featureName?: string;
}

export function UpgradeModal({ open, onClose, featureName }: UpgradeModalProps) {
  const navigate = useNavigate();

  const handleClose = () => {
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-md p-0 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-blue-500/10 px-6 pt-6 pb-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Crown className="w-5 h-5 text-white" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-transparent">
                {featureName ? `${featureName} is Free!` : 'All Features Unlocked'}
              </DialogTitle>
              <DialogDescription className="text-sm text-gray-500 dark:text-gray-400">
                No upgrade needed — everything is free forever
              </DialogDescription>
            </div>
          </div>
        </div>

        {/* Features list */}
        <div className="p-6 space-y-3">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-800">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900 dark:text-white">Zevzenith 1.1</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Browser-based assistant with deterministic tools and optional web research</p>
            </div>
            <Check className="w-5 h-5 text-green-500 shrink-0" />
          </div>

          <div className="flex items-center gap-3 p-3 rounded-xl bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800">
            <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900 dark:text.white">Unlimited Messages</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">No daily limits, no monthly caps</p>
            </div>
            <Check className="w-5 h-5 text-green-500 shrink-0" />
          </div>

          <div className="flex items-center gap-3 p-3 rounded-xl bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-800">
            <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <Crown className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900 dark:text-white">Free API Keys</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Generate unlimited keys at /api-keys</p>
            </div>
            <Check className="w-5 h-5 text-green-500 shrink-0" />
          </div>

          <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800">
            <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900 dark:text-white">Voice Mode</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Browser voices free, Chirp 3 HD with BYOK</p>
            </div>
            <Check className="w-5 h-5 text-green-500 shrink-0" />
          </div>

          <div className="flex items-center gap-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800">
            <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
              <Check className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900 dark:text-white">Learning Cache</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Instant responses for repeated questions</p>
            </div>
            <Check className="w-5 h-5 text-green-500 shrink-0" />
          </div>
        </div>

        {/* CTA */}
        <div className="px-6 pb-6 flex gap-2 justify-end">
          <Button variant="outline" size="sm" onClick={handleClose}>
            Got it!
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}