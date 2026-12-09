import { useState } from 'react';
import { Zap, ArrowLeft, Sparkles, Shield, Rocket, Check, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/components/auth/AuthProvider';
import { cn } from '@/lib/utils';

const FEATURES = [
  { icon: Sparkles, color: 'text-indigo-500 bg-indigo-500/10', title: 'Zevzenith 1.1', desc: 'A browser-based assistant with deterministic tools and optional web research' },
  { icon: Zap, color: 'text-green-500 bg-green-500/10', title: 'Unlimited Messages', desc: 'No daily limits, no monthly caps — chat as much as you want' },
  { icon: Crown, color: 'text-purple-500 bg-purple-500/10', title: 'Free Forever', desc: 'No payment required, no credit card, no subscription' },
  { icon: Shield, color: 'text-blue-500 bg-blue-500/10', title: 'Secure & Private', desc: 'Your conversations are encrypted and never shared with third parties' },
  { icon: Rocket, color: 'text-pink-500 bg-pink-500/10', title: 'Code & Artifacts', desc: 'Generate, preview, and download full applications instantly' },
  { icon: Check, color: 'text-amber-500 bg-amber-500/10', title: 'Learning Cache', desc: 'Instant responses for repeated questions — no API calls needed' },
];

const FAQS = [
  {
    question: 'What is Zevronat AI?',
    answer: 'Zevronat AI is a free browser-based assistant powered by Zevzenith 1.1. It supports chat, image generation, code artifacts, voice mode, and a local learning cache.',
  },
  {
    question: 'Is it really free?',
    answer: 'Yes, completely free. No payment, no credits, no limits. Zevronat AI is free forever with unlimited usage.',
  },
  {
    question: 'What is Zevzenith 1.1?',
    answer: 'Zevzenith 1.1 is Zevronat AI’s browser-based response pipeline. It uses deterministic tools, heuristics, templates, and optional web research; it is not a trained large language model.',
  },
  {
    question: 'How does the Learning Cache work?',
    answer: 'When you ask a question, Zevronat AI first checks the local cache. If a similar question was asked before, the cached response is returned instantly — no API call, no wait. New responses are automatically cached for future use.',
  },
  {
    question: 'Can I use the API?',
    answer: 'Yes! Generate free API keys at the API Keys page. 60 requests per minute, no expiration, no payment required.',
  },
  {
    question: 'What about Voice Mode?',
    answer: 'Voice Mode includes free browser voices and premium Google Chirp 3 HD voices (requires your own Google AI Studio API key from aistudio.google.com).',
  },
];

export default function Plans() {
  const navigate = useNavigate();
  const { profile } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-indigo-500/5 to-background">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 flex-shrink-0">
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              <span className="hidden sm:inline">Back</span>
            </Button>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-blue-600 flex items-center justify-center flex-shrink-0">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-transparent truncate">Zevronat AI Plans</h1>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 hidden sm:block">Simple, transparent pricing</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-10 md:py-16">

        {/* Hero */}
        <div className="text-center mb-10 md:mb-12">
          <div className="inline-flex items-center gap-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-4 py-1.5 rounded-full text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            Free Forever
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-transparent mb-3 text-balance">
            One Plan. Unlimited Power.
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto text-pretty">
            Zevronat AI is completely free. No tiers, no credits, no payment walls. Just pure AI power.
          </p>
        </div>

        {/* Single Plan Card */}
        <div className="max-w-2xl mx-auto mb-16">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-3xl p-8 md:p-10 shadow-xl relative overflow-hidden">
            {/* Gradient border top */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-600" />

            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-4 py-1.5 rounded-full text-xs font-semibold mb-4">
                <Crown className="w-3.5 h-3.5" />
                Free Plan
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">Zevronat AI</h3>
              <p className="text-gray-600 dark:text-gray-400">Everything included. No limits.</p>
            </div>

            <div className="text-center mb-8">
              <span className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-transparent">$0</span>
              <span className="text-gray-500 dark:text-gray-400 ml-2">/ forever</span>
            </div>

            {/* Features */}
            <div className="space-y-3 mb-8">
              {FEATURES.map((feature) => (
                <div key={feature.title} className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 text-left">
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', feature.color)}>
                    <feature.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">{feature.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Current badge if on free plan */}
            {profile?.plan === 'free' && (
              <div className="inline-flex items-center gap-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-4 py-2 rounded-full text-sm font-semibold">
                <Check className="w-4 h-4" />
                Current Plan
              </div>
            )}
          </div>
        </div>

        {/* Why Zevronat */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-3xl p-8 md:p-12 mb-12">
          <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-8 text-center text-balance">Why Choose Zevronat AI?</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {[
              { icon: Zap, color: 'text-indigo-500 bg-indigo-500/10', title: 'Browser Based', desc: 'Zevzenith 1.1 runs its response pipeline in your browser.' },
              { icon: Shield, color: 'text-green-500 bg-green-500/10', title: 'Secure & Private', desc: 'Your conversations are encrypted and never shared with third parties.' },
              { icon: Rocket, color: 'text-purple-500 bg-purple-500/10', title: 'Always Improving', desc: 'Regular updates with new features and quality improvements.' },
            ].map(item => (
              <div key={item.title} className="text-center p-4">
                <div className={cn('w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4', item.color)}>
                  <item.icon className="w-7 h-7" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">{item.title}</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 text-pretty">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Comparison - Just one column now */}
        <div className="mb-12 overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap">Feature</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                  Zevronat AI (Free)
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                { feature: 'Messages', value: 'Unlimited', check: true },
                { feature: 'Monthly price', value: 'Free', check: true },
                { feature: 'Upload limit', value: '10 GB', check: true },
                { feature: 'Zevzenith 1.1 assistant', value: '✓', check: true },
                { feature: 'Image generation', value: '✓', check: true },
                { feature: 'Code artifacts', value: '✓', check: true },
                { feature: 'Voice mode (browser)', value: '✓', check: true },
                { feature: 'Voice mode (Google Chirp 3 HD)', value: 'BYOK', check: true },
                { feature: 'Learning cache', value: '✓', check: true },
                { feature: 'API access', value: '✓', check: true },
                { feature: 'Rate limit', value: '60 RPM', check: true },
                { feature: 'Support', value: 'Community', check: true },
              ].map(row => (
                <tr key={row.feature} className="border-t border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-5 py-3 text-xs font-medium text-gray-900 dark:text-white whitespace-nowrap">{row.feature}</td>
                  <td className="px-4 py-3 text-center text-xs text-gray-600 dark:text-gray-400">
                    <span className={cn(row.check ? 'text-green-600 dark:text-green-400 font-semibold' : 'text-gray-400')}>{row.value}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* FAQ */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-3xl p-8 md:p-12">
          <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center text-balance">Frequently Asked Questions</h3>
          <div className="max-w-3xl mx-auto space-y-4">
            {FAQS.map((faq, idx) => (
              <details key={idx} className="group border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-800/50">
                <summary className="p-4 cursor-pointer list-none flex items-center justify-between">
                  <span className="font-medium text-gray-900 dark:text-white text-sm">{faq.question}</span>
                  <Sparkles className="w-4 h-4 text-indigo-500 transition-transform group-open:rotate-90" />
                </summary>
                <div className="px-4 pb-4 text-sm text-gray-600 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}