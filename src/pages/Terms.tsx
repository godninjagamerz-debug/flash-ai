import { useEffect } from 'react';
import { ArrowLeft, Scale, Shield, Lock, Database, Globe, Code, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { ZevronatLogo } from '@/components/common/ZevronatLogo';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

export default function Terms() {
  const navigate = useNavigate();

  // Set light theme as default for terms page
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('dark');
    root.classList.add('light');
    localStorage.setItem('zevronat-ui-theme', 'light');
  }, []);

  const lastUpdated = 'November 21, 2026';
  const effectiveDate = 'November 21, 2026';

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors duration-300">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/')}
            className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white flex-shrink-0"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            <span>Back to Chat</span>
          </Button>

          <div className="flex items-center gap-3 flex-1 justify-center">
            <ZevronatLogo className="w-8 h-8" />
            <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-transparent">
              Zevronat AI
            </span>
          </div>

          <ThemeToggle className="flex-shrink-0" />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-12 md:py-20">
        {/* Hero */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
            <Scale className="w-4 h-4" />
            Terms of Service
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4 text-balance">
            Terms of Service
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto text-pretty">
            Welcome to Zevronat AI. By using our service, you agree to these terms. Please read them carefully.
          </p>
          <div className="mt-6 flex items-center justify-center gap-6 text-sm text-gray-500 dark:text-gray-400">
            <span>Last updated: {lastUpdated}</span>
            <span>Effective: {effectiveDate}</span>
          </div>
        </div>

        {/* Terms Sections */}
        <div className="space-y-10">
          {/* Section 1: Acceptance */}
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Scale className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              1. Acceptance of Terms
            </h2>
            <div className="prose prose-gray dark:prose-invert max-w-none text-gray-700 dark:text-gray-300">
              <p>
                By accessing or using Zevronat AI ("the Service"), you agree to be bound by these Terms of Service ("Terms").
                If you disagree with any part of these Terms, you may not use the Service.
              </p>
              <p>
                Zevronat AI is provided by Zevronat ("we", "us", "our"). These Terms constitute a legally binding agreement
                between you and Zevronat regarding your use of the Service.
              </p>
            </div>
          </section>

          {/* Section 2: Service Description */}
          <section className="space-y-4 border-t border-gray-200 dark:border-gray-800 pt-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Code className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              2. Service Description
            </h2>
            <div className="prose prose-gray dark:prose-invert max-w-none text-gray-700 dark:text-gray-300">
              <p>
                Zevronat AI is a browser-based assistant powered by Zevzenith 1.1, a response pipeline using deterministic tools, heuristics, templates, and optional web research.
                The Service provides:
              </p>
              <ul>
                <li>Conversational AI chat with streaming responses</li>
                <li>Code generation and Claude-style interactive artifacts</li>
                <li>Image generation capabilities</li>
                <li>Voice mode (requires your own Google AI Studio API key)</li>
                <li>Free API keys for developers</li>
                <li>Learning cache for faster repeated responses</li>
                <li>File upload and media management</li>
              </ul>
              <p>
                The Service is provided "as is" and "as available" without warranties of any kind. We continuously improve
                the Service and may add, remove, or modify features at any time.
              </p>
            </div>
          </section>

          {/* Section 3: Free Service */}
          <section className="space-y-4 border-t border-gray-200 dark:border-gray-800 pt-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Shield className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              3. Free Service - No Payments Required
            </h2>
            <div className="prose prose-gray dark:prose-invert max-w-none text-gray-700 dark:text-gray-300">
              <p className="font-semibold text-indigo-700 dark:text-indigo-300">
                Zevronat AI is completely free to use. There are no subscriptions, no credit card requirements, no hidden fees,
                and no payment walls.
              </p>
              <p>
                We believe AI should be accessible to everyone. The Service is funded through efficient infrastructure
                and community support. You will never be asked for payment information to use any feature of Zevronat AI.
              </p>
              <p>
                Free API keys are available for developers with generous rate limits (60 requests/minute). No billing setup required.
              </p>
            </div>
          </section>

          {/* Section 4: User Responsibilities */}
          <section className="space-y-4 border-t border-gray-200 dark:border-gray-800 pt-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Lock className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              4. User Responsibilities
            </h2>
            <div className="prose prose-gray dark:prose-invert max-w-none text-gray-700 dark:text-gray-300">
              <p>You agree to use the Service responsibly and not to:</p>
              <ul>
                <li>Generate illegal content, hate speech, harassment, or violence</li>
                <li>Attempt to reverse engineer, decompile, or extract the underlying models</li>
                <li>Use the Service for spam, automation abuse, or malicious activities</li>
                <li>Violate any applicable laws or regulations</li>
                <li>Share your API keys publicly or allow unauthorized access</li>
                <li>Attempt to overload or disrupt the Service</li>
              </ul>
              <p>
                We reserve the right to suspend or terminate access for users who violate these terms.
              </p>
            </div>
          </section>

          {/* Section 5: Content & Intellectual Property */}
          <section className="space-y-4 border-t border-gray-200 dark:border-gray-800 pt-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Code className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              5. Content & Intellectual Property
            </h2>
            <div className="prose prose-gray dark:prose-invert max-w-none text-gray-700 dark:text-gray-300">
              <h3 className="font-semibold">Your Content</h3>
              <p>
                You retain ownership of content you provide to the Service (prompts, uploads, code). By using the Service,
                you grant us a license to process your content solely to provide the Service.
              </p>
              <h3 className="font-semibold">AI-Generated Content</h3>
              <p>
                Content generated by Zevronat AI is provided to you without warranty. You are free to use, modify, and
                distribute AI-generated content, including for commercial purposes. However, you are responsible for
                verifying the accuracy and appropriateness of generated content before use.
              </p>
              <h3 className="font-semibold">Our Intellectual Property</h3>
              <p>
                The Service, Zevzenith model, branding, and underlying technology are owned by Zevronat. You may not
                copy, redistribute, or create derivative works of the Service itself without permission.
              </p>
            </div>
          </section>

          {/* Section 6: Privacy & Data */}
          <section className="space-y-4 border-t border-gray-200 dark:border-gray-800 pt-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Database className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              6. Privacy & Data Handling
            </h2>
            <div className="prose prose-gray dark:prose-invert max-w-none text-gray-700 dark:text-gray-300">
              <h3 className="font-semibold">Data We Collect</h3>
              <ul>
                <li>Account information (email, username) if you create an account</li>
                <li>Conversation history (stored securely in Supabase)</li>
                <li>Uploaded files and generated media</li>
                <li>Usage analytics (anonymous, aggregated)</li>
                <li>Learning cache (stored locally in your browser)</li>
              </ul>
              <h3 className="font-semibold">Learning Cache</h3>
              <p>
                Zevronat AI uses a local learning cache in your browser to store question-answer pairs. This cache:
              </p>
              <ul>
                <li>Is stored entirely in your browser's localStorage</li>
                <li>Never leaves your device</li>
                <li>Can be cleared anytime from Settings</li>
                <li>Helps provide faster responses for repeated questions</li>
              </ul>
              <h3 className="font-semibold">Data Retention & Deletion</h3>
              <p>
                You can delete your account and all associated data at any time from Settings. We do not sell your data
                to third parties. See our Privacy Policy for full details.
              </p>
            </div>
          </section>

          {/* Section 7: Voice Mode & Third-Party APIs */}
          <section className="space-y-4 border-t border-gray-200 dark:border-gray-800 pt-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Globe className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              7. Voice Mode & Third-Party APIs
            </h2>
            <div className="prose prose-gray dark:prose-invert max-w-none text-gray-700 dark:text-gray-300">
              <p>
                The Voice Mode feature requires your own Google AI Studio API key. By using Voice Mode, you acknowledge:
              </p>
              <ul>
                <li>You are responsible for obtaining and managing your Google AI Studio API key</li>
                <li>Google's Terms of Service and Privacy Policy apply to voice data processed through their API</li>
                <li>We do not store or have access to your Google API key (stored locally in your browser)</li>
                <li>Voice data is processed by Google's servers, not ours</li>
              </ul>
              <p>
                For other third-party integrations, their respective terms and policies apply.
              </p>
            </div>
          </section>

          {/* Section 8: Disclaimers */}
          <section className="space-y-4 border-t border-gray-200 dark:border-gray-800 pt-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Shield className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              8. Disclaimers & Limitation of Liability
            </h2>
            <div className="prose prose-gray dark:prose-invert max-w-none text-gray-700 dark:text-gray-300">
              <h3 className="font-semibold">No Warranties</h3>
              <p>
                THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED,
                INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE,
                AND NON-INFRINGEMENT.
              </p>
              <h3 className="font-semibold">AI Limitations</h3>
              <p>
                Zevzenith 1.1 may produce inaccurate or incomplete responses. Its responses are not generated by a trained large language model.
                Do not rely on the Service for medical, legal, financial, or safety-critical decisions. Always verify
                important information from authoritative sources.
              </p>
              <h3 className="font-semibold">Limitation of Liability</h3>
              <p>
                TO THE MAXIMUM EXTENT PERMITTED BY LAW, ZEVRONAT SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL,
                SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS, DATA, OR BUSINESS OPPORTUNITIES.
              </p>
            </div>
          </section>

          {/* Section 9: Modifications */}
          <section className="space-y-4 border-t border-gray-200 dark:border-gray-800 pt-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Code className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              9. Modifications to Terms
            </h2>
            <div className="prose prose-gray dark:prose-invert max-w-none text-gray-700 dark:text-gray-300">
              <p>
                We may update these Terms from time to time. The "Last updated" date at the top will reflect the most
                recent changes. Continued use of the Service after changes constitutes acceptance of the new Terms.
                For material changes, we will provide notice through the Service or via email.
              </p>
            </div>
          </section>

          {/* Section 10: Governing Law */}
          <section className="space-y-4 border-t border-gray-200 dark:border-gray-800 pt-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Scale className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              10. Governing Law & Dispute Resolution
            </h2>
            <div className="prose prose-gray dark:prose-invert max-w-none text-gray-700 dark:text-gray-300">
              <p>
                These Terms are governed by the laws of the jurisdiction where Zevronat operates, without regard to
                conflict of law principles. Disputes will be resolved through binding arbitration or in courts of
                competent jurisdiction in that jurisdiction.
              </p>
            </div>
          </section>

          {/* Section 11: Contact */}
          <section className="space-y-4 border-t border-gray-200 dark:border-gray-800 pt-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Mail className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              11. Contact Us
            </h2>
            <div className="prose prose-gray dark:prose-invert max-w-none text-gray-700 dark:text-gray-300">
              <p>
                If you have questions about these Terms, please contact us at:
              </p>
              <ul>
                <li>Email: legal@zevronat.ai</li>
                <li>Website: <a href="https://zevronat.ai" className="text-indigo-600 dark:text-indigo-400 hover:underline">zevronat.ai</a></li>
              </ul>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-gray-200 dark:border-gray-800 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>
            Zevronat AI &copy; {new Date().getFullYear()} &mdash; Powered by Zevzenith 1.1
          </p>
          <p className="mt-2">
            <a href="/" className="text-indigo-600 dark:text-indigo-400 hover:underline">Back to Chat</a>
            {' | '}
            <a href="/settings" className="text-indigo-600 dark:text-indigo-400 hover:underline">Settings</a>
          </p>
        </footer>
      </main>
    </div>
  );
}