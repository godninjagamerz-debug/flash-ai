import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Key, Plus, Trash2, Copy, Check, ArrowLeft, Zap, Clock, Shield, Terminal, Gauge,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useAuth } from '@/components/auth/AuthProvider';

const LOCAL_API_KEYS_STORAGE = 'zevronat_realtime_api_keys';

interface ActiveApiKey {
  id: string;
  name: string;
  key: string;
  rpmLimit: number;
  dailyCreditsLimit: number;
  creditsUsedToday: number;
  createdAt: string;
}

export default function ApiKeys() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [keys, setKeys] = useState<ActiveApiKey[]>([]);
  const [newKeyName, setNewKeyName] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LOCAL_API_KEYS_STORAGE) || '[]');
      setKeys(saved);
    } catch {
      setKeys([]);
    }
  }, []);

  const saveKeys = (updated: ActiveApiKey[]) => {
    setKeys(updated);
    localStorage.setItem(LOCAL_API_KEYS_STORAGE, JSON.stringify(updated));
  };

  const handleCreateKey = () => {
    if (!newKeyName.trim()) {
      toast.error('Please enter a name for your API key first.');
      return;
    }

    const rawSecret = `zv_live_${crypto.randomUUID().replace(/-/g, '')}`;
    const newEntry: ActiveApiKey = {
      id: crypto.randomUUID(),
      name: newKeyName.trim(),
      key: rawSecret,
      rpmLimit: 60,
      dailyCreditsLimit: 999999999,
      creditsUsedToday: 0,
      createdAt: new Date().toISOString(),
    };

    saveKeys([newEntry, ...keys]);
    setNewKeyName('');
    toast.success('Free API key generated! No credits required.');
  };

  const handleDeleteKey = (id: string) => {
    saveKeys(keys.filter((k) => k.id !== id));
    toast.success('API Key revoked.');
  };

  const copyKey = (id: string, keyStr: string) => {
    navigator.clipboard.writeText(keyStr);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast.success('API key copied to clipboard!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-indigo-50 dark:from-gray-950 dark:via-gray-950 dark:to-indigo-900/20 overflow-x-hidden">
      <div className="container mx-auto px-4 py-6 max-w-5xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              Back to Chat
            </Button>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-transparent">Free Developer API Keys</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Generate unlimited free API keys — powered by Zevronat AI
              </p>
            </div>
          </div>
        </div>

        {/* Free Tier Info */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-blue-500/10 border border-indigo-200 dark:border-indigo-800">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                <Zap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Free Tier — Unlimited</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">No payment, no credits, no limits</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1"><Gauge className="w-3.5 h-3.5" /> 60 RPM Rate Limit</span>
              <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> Free forever</span>
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> No expiration</span>
            </div>
          </div>
        </div>

        {/* Create New Key */}
        <Card className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Key className="w-5 h-5 text-indigo-500" />
              Generate New API Key
            </CardTitle>
            <CardDescription>
              Free API keys for integrating Zevronat AI into your applications. No Stripe, no payment.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                placeholder="Key Name (e.g. Production Backend Key)"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                className="flex-1"
              />
              <Button onClick={handleCreateKey} className="gap-1.5 font-semibold bg-indigo-600 hover:bg-indigo-700">
                <Key className="w-4 h-4" />
                Generate Free Key
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Active API Keys List */}
        <Card className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Your API Keys ({keys.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {keys.length === 0 ? (
              <p className="text-xs text-gray-500 dark:text-gray-400 py-6 text-center">
                No API keys yet. Generate one above to get started.
              </p>
            ) : (
              keys.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm">{item.name}</span>
                      <Badge variant="default" className="uppercase text-[10px] bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
                        Free · {item.rpmLimit} RPM
                      </Badge>
                      <Badge variant="outline" className="text-[10px]">
                        Unlimited
                      </Badge>
                    </div>
                    <p className="text-xs font-mono text-gray-500 dark:text-gray-400 truncate">{item.key}</p>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      Created: {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button size="sm" variant="outline" onClick={() => copyKey(item.id, item.key)}>
                      {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => handleDeleteKey(item.id)} className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Quick Integration Snippet */}
        <Card className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Terminal className="w-4 h-4 text-indigo-500" />
              Quick Start API Request
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="p-3 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto">
{`curl https://api.zevronat.ai/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_ZV_LIVE_API_KEY" \\
  -d '{"model": "zevzenith-1.2", "messages": [{"role": "user", "content": "Hello!"}]}'`}
            </pre>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
              Replace <code className="font-mono bg-gray-100 dark:bg-gray-800 px-1 rounded">YOUR_ZV_LIVE_API_KEY</code> with your generated key
            </p>
          </CardContent>
        </Card>

        {/* Usage Guide */}
        <Card className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Shield className="w-4 h-4 text-indigo-500" />
              Integration Notes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
            <p>• <strong>Model:</strong> Always use <code className="font-mono bg-gray-100 dark:bg-gray-800 px-1 rounded">zevzenith-1.2</code> as the model</p>
            <p>• <strong>Rate Limit:</strong> 60 requests per minute per key</p>
            <p>• <strong>Streaming:</strong> Supported via Server-Sent Events (SSE)</p>
            <p>• <strong>Free Forever:</strong> No credits, no expiration, no payment required</p>
            <p>• <strong>CORS:</strong> Enabled for browser-based applications</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}