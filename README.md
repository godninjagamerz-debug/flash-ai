# Zevronat AI — Next-Generation AI Assistant

Zevronat AI is a powerful, privacy-first AI assistant running locally in your browser with a hybrid AI architecture. Built with React, TypeScript, Vite, and Supabase.

## 🚀 Key Features

### Hybrid AI Architecture (Priority Chain)
1. **Browser LLM** — Llama 3.2 1B Instruct running in-browser via Transformers.js + WebGPU (Priority 1)
2. **Local LLM Server** — Ollama, LM Studio, KoboldCPP, Text-Gen-WebUI on your machine (Priority 2)
3. **Local Chatbot** — Instant offline responses for simple queries (Priority 3)
4. **Gemini API** — Cloud fallback with learning cache (Priority 4)
5. **Learning Cache** — SHA-256 keyed, LRU eviction, 30-day TTL, 1000 entry limit

### Core Features
- **In-Browser LLM**: Llama 3.2 1B runs entirely in Chrome/Edge via WebGPU — no server needed
- **Zero-Config**: Auto-detects and uses the best available AI backend
- **Voice Input (Vibe Coding)**: Speech-to-text via Web Speech API for hands-free coding
- **Offline-First**: Works without internet via local chatbot + browser LLM
- **Learning Cache**: Instant responses for repeated queries
- **Code Artifacts**: Interactive file previews with live editing
- **Image Generation**: AI image generation support
- **OTP Authentication**: Email OTP signup with name & date of birth
- **Email Verification**: Enforced on both Supabase and local auth
- **Guest Mode**: Full functionality without account creation
- **Splash Screen**: Loads only during first browser LLM download, then cached
- **Browser Compatibility**: WebGPU detection with credit rate warnings for unsupported browsers

## 📦 Tech Stack

- **Frontend**: React 18, TypeScript, Vite 5
- **Styling**: Tailwind CSS, Radix UI primitives
- **Auth/DB**: Supabase (PostgreSQL, Auth, Realtime)
- **AI**: Transformers.js (WebGPU), Google Gemini API, Local LLM servers
- **State**: React Context + localStorage
- **Build**: Vite, TypeScript, ESLint

## 🛠 Quick Start

### Prerequisites
- Node.js ≥ 20
- npm ≥ 10

### Installation

```bash
# 1. Clone/extract the project
cd zevronat-ai

# 2. Install dependencies
npm install

# 3. Configure environment
# Create .env.local with your Supabase credentials:
# VITE_SUPABASE_URL=https://your-project.supabase.co
# VITE_SUPABASE_ANON_KEY=your-anon-key

# 4. Start development server
npm run dev
```

### Supabase Setup

1. Create a Supabase project at https://supabase.com
2. Run the database migrations (in `supabase/migrations/`)
3. Configure Auth:
   - Enable Email provider
   - Set Site URL to your deployed URL
   - Add `http://localhost:5173` to redirect allow list
   - In Email Templates → Confirm signup: use `{{ .Token }}` for 6-digit OTP
4. Add credentials to `.env.local`

## 🏗 Project Structure

```
zevronat-ai/
├── public/                 # Static assets
├── src/
│   ├── App.tsx             # Root component with splash screen logic
│   ├── main.tsx            # Entry point
│   ├── routes.tsx          # Route definitions
│   ├── index.css           # Global styles + Tailwind
│   ├── components/
│   │   ├── auth/           # AuthProvider, RequireAuth
│   │   ├── chat/           # MessageBubble, ArtifactCard, ChatHistory, etc.
│   │   ├── common/         # SplashScreen, BrowserCompatWarning, ThemeToggle
│   │   ├── voice/          # LiveVoiceModeModal
│   │   └── ui/             # Radix-based UI primitives
│   ├── pages/
│   │   ├── Chat.tsx        # Main chat interface
│   │   ├── Login.tsx       # OTP signup/login
│   │   ├── Settings.tsx    # Browser AI tab, API keys, preferences
│   │   ├── Plans.tsx       # Subscription plans
│   │   ├── Admin.tsx       # Admin dashboard
│   │   └── ...             # Other pages
│   ├── services/
│   │   ├── browserLLM.ts   # Transformers.js + WebGPU in-browser LLM
│   │   ├── localLLM.ts     # Ollama/LM Studio client
│   │   ├── localChatbot.ts # Offline pattern-based chatbot
│   │   ├── learningCacheService.ts # SHA-256 cached responses
│   │   ├── llm.ts          # Unified streaming with priority chain
│   │   ├── voiceAssistantService.ts # TTS (disabled) + STT
│   │   └── ...
│   ├── db/
│   │   ├── supabase.ts     # Supabase client
│   │   └── api.ts          # Database API functions
│   ├── types/
│   │   ├── chat.ts         # Message, attachment types
│   │   ├── plans.ts        # Model/effort/plan types
│   │   └── types.ts        # Profile, conversation types
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utilities
│   └── utils/              # Helper functions
├── .env.local              # Environment variables (not committed)
├── package.json
├── vite.config.ts
├── tsconfig.json
└── README.md               # This file
```

## 🔧 Configuration

### Environment Variables (.env.local)

```env
# Supabase (required for cloud features)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Optional: Gemini API keys (comma-separated pool)
VITE_GEMINI_API_KEY=your-key-1,your-key-2
VITE_GOOGLE_API_KEY=alternative-key-format
```

### Browser LLM Model

The app uses **Llama 3.2 1B Instruct** (quantized Q4, ~1.3GB) via Transformers.js:
- Downloads automatically on first visit to Chrome/Edge with WebGPU
- Cached in browser (IndexedDB) — persists across visits
- Resumes download on any revisit (even 1-second visits)
- Skips download entirely on subsequent visits

### Local LLM Servers (Auto-detected)

| Server | Default Port | API Endpoint |
|--------|--------------|--------------|
| Ollama | 11434 | `http://localhost:11434/api/chat` |
| LM Studio | 1234 | `http://localhost:1234/v1/chat/completions` |
| KoboldCPP | 5001 | `http://localhost:5001/api/v1/chat` |
| Text-Gen-WebUI | 7860 | `http://localhost:7860/v1/chat/completions` |

Start any of these locally — Zevronat AI will auto-detect and use them.

## 🎯 Usage

### Chat Interface
- **Send**: `Enter` | **New line**: `Shift+Enter`
- **Voice Input**: Click 🎤 button for speech-to-text ("vibe coding")
- **Voice Mode**: Click 🎙️ for live duplex conversation (TTS disabled)
- **Modes**: General, Code, Research, Creative, Analysis
- **Effort**: Low / Medium / High (affects token budget)
- **Attachments**: Images, files via 📎 button

### Browser AI Tab (Settings)
- Real-time WebGPU/WebGL/WASM compatibility check
- Credit rate indicator (Normal / Reduced / Minimal)
- One-click model initialization
- Device and backend info display

### Authentication
- **OTP Signup**: Email → OTP → Name → Date of Birth
- **Login**: Email → OTP (verifies email confirmation status)
- **Guest Mode**: Full access, data stored locally
- **Email Verification**: Required for Supabase accounts

## 🚀 Deployment

### Build for Production

```bash
npm run build
# Output in dist/
```

### Deploy to Vercel/Netlify

1. Connect repository
2. Build command: `npm run build`
3. Output directory: `dist`
4. Add environment variables
5. Configure SPA redirect (Vercel: `vercel.json` included)

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 5173
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0", "--port", "5173"]
```

## 🔒 Security & Privacy

- **Local-First**: Browser LLM runs entirely on your device
- **No Telemetry**: Zero analytics, tracking, or data collection
- **API Keys**: Stored locally in browser, never sent to our servers
- **Supabase**: Only used for cloud sync (optional)
- **Guest Data**: Stored in localStorage, cleared on exit

## 🐛 Troubleshooting

### White Screen After Splash
- Ensure `checkBrowserCompatibility()` runs before splash
- Browser LLM download only triggers on WebGPU-supported browsers
- On unsupported browsers: splash skipped, fallback chain works immediately

### Model Download Stuck
- Check browser console for errors
- WebGPU requires Chrome 113+ / Edge 113+ / Firefox 120+
- Clear localStorage key `zevronat_browser_llm_downloaded` to retry

### Local LLM Not Detected
- Verify server is running on default port
- Check CORS headers (servers must allow localhost)
- See Settings → Browser AI for connection status

### Auth Issues
- Verify Supabase URL/key in `.env.local`
- Check Supabase Auth → Email Templates for OTP format
- Ensure Site URL and redirect URLs configured correctly

## 📝 Scripts

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run preview      # Preview production build
npm run lint         # ESLint check
npm run typecheck    # TypeScript check
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📄 License

MIT License — see LICENSE file for details.

## 🙏 Acknowledgments

- **Transformers.js** by Xenova — In-browser ML
- **Llama 3.2** by Meta — Open weights model
- **Supabase** — Backend platform
- **Radix UI** — Accessible primitives
- **Tailwind CSS** — Utility-first styling
- **Sonner** — Toast notifications

---

**Built with ❤️ by the Zevronat AI team**  
*Powered by Zevzenith 1.1, a browser-based assistant with deterministic tools and optional web research.*