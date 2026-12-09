import { useEffect, useState } from 'react';
import { Check, Clock, Copy, Inbox, Mail, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  clearInbox,
  getInbox,
  subscribeToInbox,
  type OtpInboxItem,
} from '@/services/otpService';

interface OtpInboxProps {
  email?: string;
  onUse?: (code: string) => void;
  compact?: boolean;
}

function timeLeftLabel(expiresAt: number): string {
  const seconds = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

export function OtpInbox({ email, onUse, compact = false }: OtpInboxProps) {
  const [items, setItems] = useState<OtpInboxItem[]>(() => getInbox());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [, forceTick] = useState(0);

  useEffect(() => {
    const unsubscribe = subscribeToInbox(setItems);
    const interval = window.setInterval(() => forceTick((n) => n + 1), 1000);
    return () => {
      unsubscribe();
      window.clearInterval(interval);
    };
  }, []);

  const filtered = email
    ? items.filter((item) => item.email === email.trim().toLowerCase())
    : items;

  const handleCopy = async (item: OtpInboxItem) => {
    try {
      await navigator.clipboard.writeText(item.code);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard may be blocked; the code is visible anyway.
    }
  };

  if (filtered.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-indigo-300/60 bg-indigo-50/50 p-4 text-center dark:border-indigo-800 dark:bg-indigo-950/20">
        <Inbox className="mx-auto mb-2 h-5 w-5 text-indigo-500" />
        <p className="text-xs text-muted-foreground">
          Waiting for a code. It will appear here instantly — no email required.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
          <Mail className="h-3.5 w-3.5" />
          Verification inbox (local)
        </p>
        {!compact && (
          <button
            type="button"
            onClick={() => clearInbox()}
            className="text-[11px] text-muted-foreground hover:text-foreground"
          >
            <RefreshCw className="mr-1 inline h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      {filtered.slice(0, compact ? 1 : 4).map((item) => {
        const expired = Date.now() > item.expiresAt;
        return (
          <div
            key={item.id}
            className={cn(
              'rounded-xl border p-3 transition-colors',
              expired
                ? 'border-border bg-muted/40 opacity-60'
                : 'border-indigo-200 bg-white shadow-sm dark:border-indigo-800 dark:bg-gray-900'
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-xs text-muted-foreground">{item.email}</p>
                <p className="text-[10px] uppercase tracking-wide text-indigo-500">
                  {item.purpose === 'signup' ? 'Sign-up verification' : item.purpose === 'signin' ? 'Sign-in verification' : 'Email verification'}
                </p>
              </div>
              <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <Clock className="h-3 w-3" />
                {expired ? 'expired' : timeLeftLabel(item.expiresAt)}
              </span>
            </div>

            <div className="mt-2 flex items-center gap-2">
              <code className="flex-1 rounded-lg bg-indigo-50 px-3 py-2 text-center text-xl font-bold tracking-[0.35em] text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300">
                {item.code}
              </code>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void handleCopy(item)}
                className="h-9 shrink-0 px-2.5"
                title="Copy code"
              >
                {copiedId === item.id ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </Button>
              {onUse && !expired && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => onUse(item.code)}
                  className="h-9 shrink-0 bg-indigo-600 px-3 text-xs hover:bg-indigo-700"
                >
                  Use code
                </Button>
              )}
            </div>
          </div>
        );
      })}

      <p className="text-[10px] leading-relaxed text-muted-foreground">
        Codes are generated and verified inside your browser. Nothing is emailed or uploaded.
        {filtered.some((item) => item.webhookStatus === 'sent') &&
          ' A copy was also forwarded to your configured webhook.'}
      </p>
    </div>
  );
}
