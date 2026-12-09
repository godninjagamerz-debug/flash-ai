/**
 * Zevzenith 1.1 - Step-by-Step Guides Registry
 *
 * Detailed procedural guides for complex tasks with validation checkpoints,
 * troubleshooting, and prerequisites. Each guide is executable by a human
 * following the steps exactly.
 */

import { KryptonStepGuide, KryptonCapabilityCategory } from './types';

export type { KryptonStepGuide, KryptonCapabilityCategory };

// ============================================
// DEPLOYMENT & DEVOPS GUIDES
// ============================================

export const DEPLOYMENT_GUIDES: KryptonStepGuide[] = [
  {
    id: 'deploy-static-site',
    title: 'Deploy Static Website (React/Vue/Svelte) to Vercel/Netlify/Cloudflare Pages',
    description: 'Complete guide to deploy any modern frontend framework to major static hosting platforms with custom domain, HTTPS, and CI/CD',
    category: 'devops_deployment',
    difficulty: 'beginner',
    estimatedTime: '15-30 minutes',
    prerequisites: [
      'Git repository (GitHub/GitLab/Bitbucket)',
      'Node.js 18+ installed locally',
      'Account on Vercel, Netlify, or Cloudflare',
      'Domain name (optional, for custom domain)',
    ],
    steps: [
      {
        number: 1,
        title: 'Prepare Your Project',
        description: 'Ensure your project builds correctly locally',
        command: 'npm run build',
        explanation: 'This creates a production build in dist/ or build/ folder. Fix any TypeScript/ESLint errors before proceeding.',
        tips: [
          'Check package.json has correct "build" script',
          'Verify no environment-specific code runs at build time',
          'Test locally with `npm run preview` if available',
        ],
        validation: 'Build completes without errors; dist/ folder contains index.html and assets',
      },
      {
        number: 2,
        title: 'Push to Git Repository',
        description: 'Commit and push your code to GitHub/GitLab/Bitbucket',
        command: 'git add . && git commit -m "Prepare for deployment" && git push origin main',
        explanation: 'Static hosts deploy from Git. Ensure your default branch is main or master.',
        tips: [
          'Add .gitignore for node_modules, .env, dist/',
          'Use conventional commit messages',
        ],
        validation: 'Code visible in remote repository',
      },
      {
        number: 3,
        title: 'Import Project on Hosting Platform',
        description: 'Connect your Git repository to the hosting platform',
        explanation: 'Each platform has a "New Project" / "Add Site" button that lets you import from Git.',
        tips: [
          'Vercel: vercel.com/new → Import Git Repository',
          'Netlify: app.netlify.com/start → Import from Git',
          'Cloudflare: dash.cloudflare.com → Pages → Create a project',
        ],
        validation: 'Repository connected; build settings detected automatically',
      },
      {
        number: 4,
        title: 'Configure Build Settings',
        description: 'Verify or set build command and output directory',
        explanation: 'Most frameworks auto-detect. Common settings:',
        tips: [
          'Vite/React: Build: `npm run build`, Output: `dist`',
          'Next.js: Build: `npm run build`, Output: `.next` (auto)',
          'Vue (Vite): Build: `npm run build`, Output: `dist`',
          'SvelteKit: Build: `npm run build`, Output: `build`',
          'Astro: Build: `npm run build`, Output: `dist`',
        ],
        validation: 'Build succeeds on platform; preview URL works',
      },
      {
        number: 5,
        title: 'Add Environment Variables (If Needed)',
        description: 'Add any VITE_*, NEXT_PUBLIC_*, or PUBLIC_* variables',
        explanation: 'Client-side env vars must be prefixed. Server-side secrets not needed for static sites.',
        tips: [
          'Vercel: Settings → Environment Variables',
          'Netlify: Site settings → Environment variables',
          'Cloudflare: Settings → Environment variables',
        ],
        validation: 'Build succeeds with vars; no "undefined" in console',
      },
      {
        number: 6,
        title: 'Configure Custom Domain (Optional)',
        description: 'Add your domain and configure DNS',
        explanation: 'Platform provides DNS records (CNAME for www, A/AAAA for apex). Add in your registrar.',
        tips: [
          'Vercel: Settings → Domains → Add',
          'Netlify: Domain settings → Add custom domain',
          'Cloudflare: Custom domains → Add',
          'DNS propagation: 5 min - 48 hours',
        ],
        validation: 'https://yourdomain.com loads correctly with valid SSL',
      },
      {
        number: 7,
        title: 'Verify Deployment & Set Up Monitoring',
        description: 'Test thoroughly and enable analytics/monitoring',
        explanation: 'Check all routes, forms, images, and functionality work on production URL.',
        tips: [
          'Test on mobile and desktop',
          'Check Core Web Vitals in Chrome DevTools',
          'Enable platform analytics (Vercel Analytics, Netlify Analytics)',
          'Set up uptime monitoring (UptimeRobot, Better Uptime)',
        ],
        validation: 'All critical user flows work; HTTPS; fast load times',
      },
    ],
    troubleshooting: [
      {
        problem: 'Build fails on platform but works locally',
        cause: 'Different Node version, missing dependencies, case-sensitive filesystem',
        solution: 'Check build logs; ensure Node version matches (add .nvmrc); check import casing',
        prevention: 'Use same Node version locally; test build in clean container',
      },
      {
        problem: '404 on refresh for SPA routes',
        cause: 'Missing SPA fallback/rewrite rules',
        solution: 'Add _redirects (Netlify), vercel.json (Vercel), or _routes.json (Cloudflare) with /* /index.html 200',
        prevention: 'Include SPA fallback config in repo from start',
      },
      {
        problem: 'Environment variables not working',
        cause: 'Wrong prefix (must be VITE_, NEXT_PUBLIC_, PUBLIC_) or not redeployed',
        solution: 'Verify prefix; trigger new deploy after adding vars',
        prevention: 'Document required env vars in README',
      },
    ],
    relatedGuides: ['deploy-fullstack-vercel', 'deploy-docker-cloud-run', 'setup-ci-cd-github-actions'],
  },
  {
    id: 'deploy-fullstack-vercel',
    title: 'Deploy Full-Stack App (Next.js/Remix/Astro) to Vercel with Database',
    description: 'Deploy server-rendered apps with API routes, database connections, and edge functions',
    category: 'devops_deployment',
    difficulty: 'intermediate',
    estimatedTime: '30-60 minutes',
    prerequisites: [
      'Next.js 14+, Remix, or Astro project',
      'PostgreSQL database (Neon, Supabase, PlanetScale, Railway)',
      'Vercel account',
      'Git repository',
    ],
    steps: [
      {
        number: 1,
        title: 'Prepare Database Connection',
        description: 'Get connection string from your database provider',
        explanation: 'Use pooled connection string for serverless. Format: postgresql://user:pass@host/db?sslmode=require',
        tips: [
          'Neon: Connection string → Pooled connection',
          'Supabase: Settings → Database → Connection pooling',
          'PlanetScale: Connect → Create password → Prisma format',
        ],
        validation: 'Connection string works locally with `npx prisma db push`',
      },
      {
        number: 2,
        title: 'Configure Environment Variables Locally',
        description: 'Create .env.local with all required variables',
        command: 'cp .env.example .env.local',
        explanation: 'Include DATABASE_URL, NEXTAUTH_SECRET, API keys, etc. Never commit .env.local',
        tips: [
          'Generate NEXTAUTH_SECRET: `openssl rand -base64 32`',
          'Use different DB for dev/staging/prod',
        ],
        validation: 'App runs locally with `npm run dev`',
      },
      {
        number: 3,
        title: 'Push to Git & Import on Vercel',
        description: 'Same as static deployment but Vercel detects framework automatically',
        explanation: 'Vercel auto-detects Next.js, Remix, Astro, SvelteKit and configures correctly.',
        validation: 'Project imported; framework detected correctly',
      },
      {
        number: 4,
        title: 'Add Production Environment Variables',
        description: 'Add all vars from .env.local to Vercel dashboard',
        explanation: 'Settings → Environment Variables → Add each. Mark as Production, Preview, Development as needed.',
        tips: [
          'DATABASE_URL (production pooled connection)',
          'NEXTAUTH_SECRET (same as local or new)',
          'NEXTAUTH_URL (https://yourdomain.com)',
          'Any API keys (Stripe, SendGrid, etc.)',
        ],
        validation: 'Deploy succeeds; no "Missing env var" errors in logs',
      },
      {
        number: 5,
        title: 'Configure Database for Production',
        description: 'Run migrations and seed if needed',
        command: 'npx prisma migrate deploy',
        explanation: 'Run against production DB. Can use Vercel CLI: `vercel env pull && npx prisma migrate deploy`',
        tips: [
          'Backup production DB before migrations',
          'Test migrations on staging first',
          'Use `prisma db push` for quick prototyping only',
        ],
        validation: 'Tables created; app connects to DB',
      },
      {
        number: 6,
        title: 'Deploy & Verify',
        description: 'Trigger deployment and test all functionality',
        explanation: 'Push to main triggers auto-deploy. Check Functions tab for API routes.',
        tips: [
          'Test auth flow, database writes, API endpoints',
          'Check Edge vs Node.js runtime for functions',
          'Monitor cold start times in Functions tab',
        ],
        validation: 'All user flows work; no 500 errors in logs',
      },
      {
        number: 7,
        title: 'Custom Domain & Advanced Config',
        description: 'Add domain, configure caching, enable analytics',
        explanation: 'Same as static but also configure ISR/revalidation if using.',
        tips: [
          'next.config.js: `async headers()` for caching',
          'Vercel Analytics: `import { Analytics } from @vercel/analytics/react`',
          'Speed Insights: Enable in Vercel dashboard',
        ],
        validation: 'Custom domain works; analytics collecting data',
      },
    ],
    troubleshooting: [
      {
        problem: 'Database connection timeout in serverless',
        cause: 'Serverless functions have short timeout; cold start + DB connection',
        solution: 'Use connection pooling (PgBouncer); increase function timeout; warm connections',
        prevention: 'Use pooled connection string; set max duration in vercel.json',
      },
      {
        problem: 'Prisma Client too large for serverless bundle',
        cause: 'Default Prisma Client includes all engines',
        solution: 'Use `prisma generate --no-engine` or Data Proxy; enable output tracing',
        prevention: 'Configure `generator client { provider = "prisma-client-js" output = "../node_modules/.prisma/client" }`',
      },
      {
        problem: 'Authentication redirect loop',
        cause: 'NEXTAUTH_URL mismatch or cookie domain issues',
        solution: 'Verify NEXTAUTH_URL exactly matches deployment URL; check cookie settings',
        prevention: 'Set NEXTAUTH_URL in env vars; test auth flow after each deploy',
      },
    ],
    relatedGuides: ['deploy-static-site', 'setup-database-neon', 'configure-nextauth'],
  },
  {
    id: 'create-backend-server',
    title: 'Create Production-Ready Backend Server (Node.js/Express or Fastify)',
    description: 'Complete guide to build a scalable REST API with authentication, database, validation, testing, and deployment readiness',
    category: 'backend_development',
    difficulty: 'intermediate',
    estimatedTime: '2-4 hours',
    prerequisites: [
      'Node.js 20+ installed',
      'PostgreSQL or MongoDB database',
      'Basic TypeScript knowledge',
      'Git repository',
    ],
    steps: [
      {
        number: 1,
        title: 'Initialize Project with TypeScript',
        description: 'Set up project structure with strict TypeScript config',
        command: 'npm init -y && npm install express fastify zod jsonwebtoken bcryptjs helmet cors compression pino pino-pretty && npm install -D typescript @types/node @types/express @types/jsonwebtoken @types/bcryptjs @types/cors tsx vitest @vitest/coverage-v8 eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin prettier',
        explanation: 'Fastify is faster than Express. Zod for validation. Pino for structured logging.',
        tips: [
          'Use tsx for fast TypeScript execution',
          'Configure tsconfig.json with strict: true',
          'Set up ESLint + Prettier from start',
        ],
        validation: '`npx tsc --noEmit` passes; `npm run dev` starts server',
      },
      {
        number: 2,
        title: 'Configure Database & ORM (Prisma)',
        description: 'Set up Prisma with PostgreSQL',
        command: 'npm install @prisma/client && npm install -D prisma && npx prisma init',
        explanation: 'Prisma provides type-safe database access. Schema defines models.',
        tips: [
          'DATABASE_URL in .env',
          'Run `npx prisma migrate dev --name init`',
          'Use `prisma generate` after schema changes',
        ],
        validation: 'Prisma Client generated; migration runs successfully',
      },
      {
        number: 3,
        title: 'Build Core Server Structure',
        description: 'Create modular folder structure: routes, services, middleware, utils',
        explanation: 'Separation of concerns: routes handle HTTP, services contain business logic, middleware handles cross-cutting concerns.',
        tips: [
          'src/routes/ - HTTP handlers',
          'src/services/ - Business logic',
          'src/middleware/ - Auth, validation, error handling',
          'src/utils/ - Helpers, constants',
          'src/config/ - Environment config',
        ],
        validation: 'Project compiles; structure follows conventions',
      },
      {
        number: 4,
        title: 'Implement Authentication (JWT + Refresh Tokens)',
        description: 'Secure auth with access/refresh token rotation',
        explanation: 'Short-lived access tokens (15min) + long-lived refresh tokens (7d) with rotation and revocation.',
        tips: [
          'Store refresh tokens hashed in DB',
          'Rotate on each use; detect reuse (theft detection)',
          'HttpOnly Secure cookies for browser clients',
          'Bearer tokens for API clients',
        ],
        validation: 'Login returns tokens; protected routes reject invalid tokens; refresh works',
      },
      {
        number: 5,
        title: 'Add Request Validation (Zod)',
        description: 'Validate all inputs at route level',
        explanation: 'Zod schemas for body, query, params. Returns 400 with detailed errors.',
        tips: [
          'Create shared validation schemas',
          'Use `safeParse` for graceful handling',
          'Transform and sanitize data',
        ],
        validation: 'Invalid requests return 400 with field-level errors',
      },
      {
        number: 6,
        title: 'Implement Core CRUD Routes',
        description: 'Build RESTful endpoints with proper status codes',
        explanation: 'GET (list, by ID), POST (create), PATCH (update), DELETE. Pagination, filtering, sorting.',
        tips: [
          'Use standard HTTP codes: 200, 201, 204, 400, 401, 403, 404, 409, 422, 500',
          'Return consistent JSON envelope: { data, meta, error }',
          'Cursor-based pagination for large datasets',
        ],
        validation: 'All CRUD operations work via curl/Postman',
      },
      {
        number: 7,
        title: 'Add Error Handling & Logging',
        description: 'Centralized error handling with structured logging',
        explanation: 'Custom error classes (NotFoundError, ValidationError, UnauthorizedError). Pino logs JSON.',
        tips: [
          'Never leak stack traces to clients',
          'Log errors with context (userId, requestId)',
          'Correlate logs with request IDs',
        ],
        validation: 'Errors return proper codes; logs are structured JSON',
      },
      {
        number: 8,
        title: 'Write Tests (Vitest)',
        description: 'Unit tests for services, integration tests for routes',
        command: 'npm test',
        explanation: 'Test business logic in isolation. Test routes with test database.',
        tips: [
          'Use `vitest --coverage` for coverage reports',
          'Mock external services',
          'Test happy paths + edge cases + error cases',
        ],
        validation: 'Coverage > 80%; all tests pass',
      },
      {
        number: 9,
        title: 'Dockerize for Production',
        description: 'Multi-stage Dockerfile for small production image',
        explanation: 'Build stage compiles TS; runtime stage copies only dist/ and node_modules/production.',
        tips: [
          'Use `node:20-alpine` base',
          'Run as non-root user',
          'Health check endpoint',
          '.dockerignore for node_modules, .git, dist',
        ],
        validation: '`docker build -t api . && docker run -p 3000:3000 api` works',
      },
      {
        number: 10,
        title: 'Deploy to Cloud (Railway/Render/Fly.io/AWS)',
        description: 'Deploy container with managed PostgreSQL',
        explanation: 'Connect Git repo; add DATABASE_URL; deploy. Configure health checks, scaling.',
        tips: [
          'Railway: Simplest for hobby projects',
          'Render: Good free tier',
          'Fly.io: Global deployment, more control',
          'AWS ECS/Fargate: Enterprise',
        ],
        validation: 'Production URL responds; health checks pass; logs visible',
      },
    ],
    troubleshooting: [
      {
        problem: 'TypeScript errors with Prisma Client',
        cause: 'Prisma Client not generated or types out of sync',
        solution: 'Run `npx prisma generate`; restart TS server',
        prevention: 'Add `postinstall: prisma generate` to package.json',
      },
      {
        problem: 'Refresh token rotation causes logout on concurrent requests',
        cause: 'Race condition when multiple requests use same refresh token',
        solution: 'Implement grace window (10-30s) allowing old token; or queue requests',
        prevention: 'Design token storage for concurrency from start',
      },
      {
        problem: 'Docker image too large',
        cause: 'Including dev dependencies, source files, or cache',
        solution: 'Multi-stage build; `npm ci --omit=dev`; `.dockerignore`; `npm cache clean --force`',
        prevention: 'Audit image with `docker history` and `dive`',
      },
    ],
    relatedGuides: ['deploy-fullstack-vercel', 'setup-database-postgres', 'implement-rate-limiting', 'add-api-documentation'],
  },
];

// ============================================
// TEACHING GUIDES
// ============================================

export const TEACHING_GUIDES: KryptonStepGuide[] = [
  {
    id: 'teach-english-grammar',
    title: 'Teach English Grammar Concept (Any Level)',
    description: 'Structured approach to teaching any English grammar topic with examples, practice, and assessment',
    category: 'language_teaching',
    difficulty: 'beginner',
    estimatedTime: '30-60 minutes per concept',
    prerequisites: ['Learner\'s current CEFR level (A1-C2)', 'Target grammar concept', 'Learning goal'],
    steps: [
      {
        number: 1,
        title: 'Assess & Contextualize',
        description: 'Determine learner level and why they need this grammar',
        explanation: 'A1-A2: Basic forms, high frequency. B1-B2: Nuance, complex sentences. C1-C2: Subtlety, register, style.',
        tips: [
          'Ask: "What do you want to express?"',
          'Connect to learner\'s interests/work',
        ],
        validation: 'Can state the concept and why it matters to learner',
      },
      {
        number: 2,
        title: 'Present Clear Form & Meaning',
        description: 'Show structure (affirmative, negative, question) + meaning + timeline',
        explanation: 'Use timelines for tenses. Show form: Subject + Aux + Verb. Meaning: "Completed past action with present relevance."',
        tips: [
          'Color-code: Subject (blue), Aux (green), Main Verb (red)',
          'Minimal pairs: I did vs I have done',
        ],
        validation: 'Learner can form 3 correct sentences',
      },
      {
        number: 3,
        title: 'Controlled Practice',
        description: 'Gap-fills, transformations, matching - high support',
        explanation: 'Focus on accuracy. Immediate feedback. 5-10 items.',
        tips: [
          'Mix written + oral',
          'Use learner\'s context (work emails, chats)',
        ],
        validation: '80%+ accuracy on first attempt',
      },
      {
        number: 4,
        title: 'Freer Practice',
        description: 'Personalized production - discussion, roleplay, writing',
        explanation: 'Focus on fluency + meaning. Delayed feedback. Real communication.',
        tips: [
          'Roleplay: "Convince your boss to approve remote work" (conditionals)',
          'Writing: "Describe a life change" (present perfect)',
        ],
        validation: 'Learner uses target grammar naturally 3+ times',
      },
      {
        number: 5,
        title: 'Error Correction & Review',
        description: 'Collect errors during freer practice; review patterns',
        explanation: 'Don\'t interrupt fluency. Note errors. Review at end: "I heard X, better: Y."',
        tips: [
          'Categorize: form, meaning, pronunciation',
          'Learner self-corrects first',
        ],
        validation: 'Learner identifies and corrects own errors',
      },
      {
        number: 6,
        title: 'Homework & Spaced Repetition',
        description: 'Assign 2-3 varied tasks for retention',
        explanation: 'Anki deck, writing journal, grammar app, real-world noticing task.',
        tips: [
          'Noticing: "Find 3 examples in English content you consume"',
          'Spaced: Review at 1 day, 3 days, 1 week',
        ],
        validation: 'Homework assigned with clear instructions',
      },
    ],
    troubleshooting: [
      {
        problem: 'Learner understands but can\'t produce',
        cause: 'Insufficient controlled practice or anxiety',
        solution: 'More drills; lower stakes; use written first; reduce cognitive load',
        prevention: 'Scaffold more; build confidence incrementally',
      },
      {
        problem: 'Fossilized errors (long-standing mistakes)',
        cause: 'Practiced incorrectly for years',
        solution: 'Explicit contrast; intensive correction; awareness-raising tasks',
        prevention: 'Early accurate practice; regular review',
      },
    ],
    relatedGuides: ['teach-english-vocabulary', 'teach-english-pronunciation', 'create-language-curriculum'],
  },
];

// ============================================
// CODING GUIDES
// ============================================

export const CODING_GUIDES: KryptonStepGuide[] = [
  {
    id: 'build-react-app',
    title: 'Build Production React App (Vite + TypeScript + Tailwind + Testing)',
    description: 'Complete guide to create a production-ready React 19 app with modern tooling',
    category: 'frontend_development',
    difficulty: 'beginner',
    estimatedTime: '30-60 minutes',
    prerequisites: [
      'Node.js 20+ installed',
      'Basic React/TypeScript knowledge',
      'Git repository',
    ],
    steps: [
      {
        number: 1,
        title: 'Create Project with Vite',
        description: 'Initialize React + TypeScript project',
        command: 'npm create vite@latest my-app -- --template react-ts',
        explanation: 'Vite provides fast HMR and optimized builds. React 19 + TS template.',
        tips: [
          'cd my-app && npm install',
          'Verify: npm run dev works',
        ],
        validation: 'Dev server starts; React app loads in browser',
      },
      {
        number: 2,
        title: 'Install & Configure Tailwind CSS 4',
        description: 'Add modern Tailwind with CSS-first config',
        command: 'npm install tailwindcss @tailwindcss/vite && npm install -D @types/node',
        explanation: 'Tailwind 4 uses Vite plugin and CSS import. No config file needed.',
        tips: [
          'Add `@import "tailwindcss";` to src/index.css',
          'Configure content paths in CSS if needed',
        ],
        validation: 'Tailwind classes work in components',
      },
      {
        number: 3,
        title: 'Set Up Testing (Vitest + Testing Library + Playwright)',
        description: 'Unit, integration, and E2E testing',
        command: 'npm install -D vitest @vitest/coverage-v8 @testing-library/react @testing-library/user-event jsdom @playwright/test && npx playwright install',
        explanation: 'Vitest for unit/integration. Playwright for E2E. Coverage with v8.',
        tips: [
          'Add test scripts to package.json',
          'Configure vitest.config.ts with coverage',
          'Create test/setup.ts for Testing Library',
        ],
        validation: 'npm test passes; npx playwright test passes',
      },
      {
        number: 4,
        title: 'Configure ESLint + Prettier + TypeScript Strict',
        description: 'Code quality and formatting',
        command: 'npm install -D eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin eslint-plugin-react-hooks eslint-plugin-tailwindcss prettier eslint-config-prettier',
        explanation: 'Strict TS config catches bugs. ESLint + Prettier for consistency.',
        tips: [
          'extends: ["eslint:recommended", "plugin:@typescript-eslint/recommended", "plugin:react-hooks/recommended", "prettier"]',
          'Add "strict": true to tsconfig.json',
        ],
        validation: 'npm run lint passes; no TS errors',
      },
      {
        number: 5,
        title: 'Add Path Aliases & Module Resolution',
        description: 'Clean imports with @/ prefix',
        explanation: 'Configure vite.config.ts and tsconfig.json for @/ alias.',
        tips: [
          'resolve: { alias: { "@": "/src" } } in vite.config.ts',
          '"baseUrl": ".", "paths": { "@/*": ["src/*"] } in tsconfig.json',
        ],
        validation: 'import { Button } from "@/components/ui/Button" works',
      },
      {
        number: 6,
        title: 'Build UI Component Library Structure',
        description: 'Create reusable components with Radix UI primitives',
        command: 'npm install @radix-ui/react-slot @radix-ui/react-dialog @radix-ui/react-dropdown-menu class-variance-authority clsx tailwind-merge lucide-react',
        explanation: 'Radix for accessible primitives. CVA for variant styling. cn() utility.',
        tips: [
          'Create components/ui/ with Button, Input, Dialog, etc.',
          'Use cva for variant props',
        ],
        validation: 'Components render; variants work; accessible',
      },
      {
        number: 7,
        title: 'Configure Git Hooks & CI',
        description: 'Husky + lint-staged for pre-commit; GitHub Actions for CI',
        command: 'npm install -D husky lint-staged && npx husky init',
        explanation: 'Pre-commit runs lint/typecheck. CI runs tests on PR.',
        tips: [
          'Add lint-staged config to package.json',
          'Create .github/workflows/ci.yml',
        ],
        validation: 'Pre-commit runs; CI passes on push',
      },
    ],
    troubleshooting: [
      {
        problem: 'Tailwind styles not applying',
        cause: 'Content paths incorrect or CSS import missing',
        solution: 'Verify @import "tailwindcss" in CSS; check content globs',
        prevention: 'Use Tailwind 4 CSS-first approach',
      },
      {
        problem: 'TypeScript errors with React 19 types',
        cause: '@types/react version mismatch',
        solution: 'Install @types/react@19 @types/react-dom@19',
        prevention: 'Keep types in sync with React version',
      },
    ],
    relatedGuides: ['build-nextjs-app', 'build-svelte-app', 'setup-monorepo'],
  },
  {
    id: 'build-nextjs-app',
    title: 'Build Production Next.js 15 App (App Router + Server Components + Auth + Database)',
    description: 'Complete guide to create a full-stack Next.js 15 app with modern patterns',
    category: 'fullstack_development',
    difficulty: 'intermediate',
    estimatedTime: '60-120 minutes',
    prerequisites: [
      'Node.js 20+ installed',
      'PostgreSQL database (Neon, Supabase, etc.)',
      'Basic Next.js/React knowledge',
    ],
    steps: [
      {
        number: 1,
        title: 'Create Next.js 15 Project',
        description: 'Initialize with App Router, TypeScript, Tailwind, ESLint',
        command: 'npx create-next-app@latest my-app --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm',
        explanation: 'Next.js 15 with App Router, Server Components, and Turbopack.',
        tips: [
          'Enable Turbopack: next dev --turbo',
          'Verify: npm run dev works',
        ],
        validation: 'App loads at localhost:3000',
      },
      {
        number: 2,
        title: 'Set Up Database with Prisma',
        description: 'Type-safe database access with PostgreSQL',
        command: 'npm install @prisma/client && npm install -D prisma && npx prisma init',
        explanation: 'Prisma provides end-to-end type safety. Use pooled connection for serverless.',
        tips: [
          'DATABASE_URL in .env (pooled for Vercel)',
          'Define models in prisma/schema.prisma',
          'Run npx prisma migrate dev --name init',
          'Run npx prisma generate',
        ],
        validation: 'Prisma Client generated; migrations apply',
      },
      {
        number: 3,
        title: 'Add Authentication with NextAuth.js (Auth.js) v5',
        description: 'Secure authentication with multiple providers',
        command: 'npm install next-auth@beta @auth/prisma-adapter bcryptjs && npm install -D @types/bcryptjs',
        explanation: 'Auth.js v5 with App Router support. Prisma adapter for sessions.',
        tips: [
          'Create auth.config.ts with providers',
          'Add NEXTAUTH_SECRET to .env',
          'Create middleware.ts for route protection',
          'Use auth() in Server Components',
        ],
        validation: 'Sign in/out works; protected routes redirect',
      },
      {
        number: 4,
        title: 'Build Server Components & Actions',
        description: 'Server-first data fetching and mutations',
        explanation: 'Use async Server Components for data. Server Actions for mutations. No API routes needed for simple CRUD.',
        tips: [
          'Fetch data directly in Server Components',
          'Use "use server" for Server Actions',
          'revalidatePath() after mutations',
        ],
        validation: 'Data displays; forms submit without API routes',
      },
      {
        number: 5,
        title: 'Add Real-time with Server-Sent Events or WebSockets',
        description: 'Live updates without external services',
        explanation: 'Next.js supports SSE natively. For WebSockets, use custom server or PartyKit.',
        tips: [
          'app/api/stream/route.ts for SSE',
          'EventSource on client',
        ],
        validation: 'Real-time updates work',
      },
      {
        number: 6,
        title: 'Configure Deployment to Vercel',
        description: 'Production deployment with preview deployments',
        explanation: 'Connect GitHub repo to Vercel. Add env vars. Auto-deploys on push.',
        tips: [
          'Add DATABASE_URL (pooled), NEXTAUTH_SECRET, NEXTAUTH_URL',
          'Enable Vercel Analytics & Speed Insights',
        ],
        validation: 'Production URL works; preview deployments on PRs',
      },
    ],
    troubleshooting: [
      {
        problem: 'Prisma Client not found in Server Components',
        cause: 'Prisma Client not generated or wrong import',
        solution: 'Run npx prisma generate; import from @prisma/client',
        prevention: 'Add postinstall script',
      },
      {
        problem: 'Hydration mismatch errors',
        cause: 'Server/client render different content',
        solution: 'Use suppressHydrationWarning or move dynamic content to Client Components',
        prevention: 'Keep Server Components pure; use Client Components for interactivity',
      },
    ],
    relatedGuides: ['build-react-app', 'deploy-fullstack-vercel', 'setup-turborepo'],
  },
  {
    id: 'build-fastapi-backend',
    title: 'Build Production FastAPI Backend (Python 3.12+ + PostgreSQL + Auth + Testing)',
    description: 'Complete guide to create a production-ready FastAPI backend with modern Python',
    category: 'backend_development',
    difficulty: 'intermediate',
    estimatedTime: '60-90 minutes',
    prerequisites: [
      'Python 3.12+ installed',
      'PostgreSQL database',
      'Basic Python/FastAPI knowledge',
    ],
    steps: [
      {
        number: 1,
        title: 'Initialize Project with uv',
        description: 'Fast Python package manager',
        command: 'uv init my-api && cd my-api && uv add fastapi uvicorn[standard] pydantic pydantic-settings python-jose[cryptography] passlib[bcrypt] python-multipart email-validator sqlalchemy psycopg2-binary alembic redis httpx',
        explanation: 'uv is 10-100x faster than pip. Modern dependency management.',
        tips: [
          'uv add -D pytest pytest-asyncio pytest-cov ruff mypy',
          'Configure pyproject.toml',
        ],
        validation: 'uv run uvicorn main:app --reload works',
      },
      {
        number: 2,
        title: 'Configure Settings with Pydantic Settings',
        description: 'Type-safe configuration from environment',
        explanation: 'Settings class with BaseSettings. Loads from .env automatically.',
        tips: [
          'class Settings(BaseSettings): database_url: PostgresDsl; secret_key: str; ...',
          'model_config = SettingsConfigDict(env_file=".env", case_sensitive=False)',
        ],
        validation: 'Settings load correctly from .env',
      },
      {
        number: 3,
        title: 'Set Up SQLAlchemy 2.0 + Async + Alembic',
        description: 'Modern async ORM with migrations',
        command: 'uv add sqlalchemy[asyncio] alembic',
        explanation: 'SQLAlchemy 2.0 async API. Alembic for migrations. AsyncSession for DI.',
        tips: [
          'Create async engine with create_async_engine',
          'Session dependency with asynccontextmanager',
          'alembic.ini and env.py for async',
        ],
        validation: 'Migrations run; models create tables',
      },
      {
        number: 4,
        title: 'Implement JWT Authentication',
        description: 'Access + Refresh tokens with rotation',
        explanation: 'python-jose for JWT. passlib for bcrypt. Short access (15min) + long refresh (7d).',
        tips: [
          'Create token service with create/verify/decode',
          'Dependency for current_user',
          'Refresh endpoint with rotation',
        ],
        validation: 'Login returns tokens; protected routes work; refresh rotates',
      },
      {
        number: 5,
        title: 'Build REST API with Versioning & Validation',
        description: 'Clean routes with Pydantic models',
        explanation: 'APIRouter with prefix. Pydantic for request/response. Standard responses.',
        tips: [
          'v1 router: /api/v1',
          'Response models with ConfigDict',
          'Exception handlers for 400/401/404/500',
        ],
        validation: 'OpenAPI docs at /docs; all endpoints work',
      },
      {
        number: 6,
        title: 'Add Testing with pytest + httpx',
        description: 'Unit and integration tests',
        command: 'uv add -D pytest pytest-asyncio pytest-cov httpx faker',
        explanation: 'TestClient for FastAPI. Async tests with pytest-asyncio. Fixtures for DB.',
        tips: [
          'Override dependencies for test DB',
          'Test auth, CRUD, edge cases',
        ],
        validation: 'pytest passes with coverage > 80%',
      },
      {
        number: 7,
        title: 'Dockerize & Deploy',
        description: 'Multi-stage Dockerfile for production',
        explanation: 'Build stage with uv. Runtime stage with python:3.12-slim. Non-root user.',
        tips: [
          'FROM python:3.12-slim as runtime',
          'COPY --from=build /app /app',
          'USER 1000',
        ],
        validation: 'docker build && docker run works',
      },
    ],
    troubleshooting: [
      {
        problem: 'Alembic async migration fails',
        cause: 'Wrong dialect or sync engine in env.py',
        solution: 'Use postgresql+asyncpg; configure run_migrations_online for async',
        prevention: 'Use alembic async template',
      },
    ],
    relatedGuides: ['build-nextjs-app', 'deploy-docker-cloud-run', 'setup-github-actions'],
  },
  {
    id: 'build-go-microservice',
    title: 'Build Production Go Microservice (Go 1.23 + gRPC + PostgreSQL + Observability)',
    description: 'Complete guide to create a production-ready Go microservice',
    category: 'backend_development',
    difficulty: 'advanced',
    estimatedTime: '90-120 minutes',
    prerequisites: [
      'Go 1.23+ installed',
      'PostgreSQL database',
      'Protocol Buffers knowledge',
    ],
    steps: [
      {
        number: 1,
        title: 'Initialize Go Module',
        description: 'Set up module with modern tooling',
        command: 'go mod init github.com/user/service && go get google.golang.org/grpc google.golang.org/protobuf github.com/grpc-ecosystem/grpc-gateway/v2 github.com/jackc/pgx/v5 github.com/redis/go-redis/v9 go.uber.org/zap go.uber.org/fx github.com/spf13/viper',
        explanation: 'fx for DI. zap for structured logging. viper for config. pgx for PostgreSQL.',
        tips: [
          'go install google.golang.org/protobuf/cmd/protoc-gen-go@latest',
          'go install google.golang.org/grpc/cmd/protoc-gen-go-grpc@latest',
        ],
        validation: 'go build ./... succeeds',
      },
      {
        number: 2,
        title: 'Define Protobuf Schema',
        description: 'Service definition with gRPC + HTTP gateway',
        explanation: 'proto3 syntax. Option annotations for HTTP mapping. Generate Go code.',
        tips: [
          'option go_package = "github.com/user/service/gen";',
          'protoc --go_out=. --go-grpc_out=. --grpc-gateway_out=. api.proto',
        ],
        validation: 'Generated code compiles',
      },
      {
        number: 3,
        title: 'Implement gRPC Server with Interceptors',
        description: 'Logging, auth, metrics, tracing interceptors',
        explanation: 'Unary/Stream interceptors for cross-cutting concerns. fx for lifecycle.',
        tips: [
          'zap logger interceptor',
          'Prometheus metrics interceptor',
          'OTel tracing interceptor',
        ],
        validation: 'Server starts; health check responds',
      },
      {
        number: 4,
        title: 'Add Database Layer with pgx',
        description: 'Connection pooling, queries, transactions',
        explanation: 'pgxpool for pooling. sqlc for type-safe queries (optional). Repository pattern.',
        tips: [
          'Config pool size from env',
          'Context-aware queries',
        ],
        validation: 'DB queries work; connection pool healthy',
      },
      {
        number: 5,
        title: 'Add Observability (Prometheus, Grafana, Jaeger)',
        description: 'Metrics, logging, distributed tracing',
        explanation: 'Prometheus client. OTel SDK. Grafana dashboards. Jaeger for traces.',
        tips: [
          'Custom metrics: latency, errors, business',
          'Structured JSON logs with trace IDs',
        ],
        validation: 'Metrics scrape; traces appear in Jaeger',
      },
      {
        number: 6,
        title: 'Dockerize & Deploy to Kubernetes',
        description: 'Production container and K8s manifests',
        explanation: 'Multi-stage build. Distroless or scratch base. Helm chart with HPA.',
        tips: [
          'FROM gcr.io/distroless/static-debian12',
          'Liveness/readiness probes',
          'HPA with custom metrics',
        ],
        validation: 'Pod runs; probes pass; HPA scales',
      },
    ],
    troubleshooting: [
      {
        problem: 'gRPC gateway returns 404',
        cause: 'HTTP mapping annotation mismatch',
        solution: 'Verify protobuf HTTP options match handler paths',
        prevention: 'Test gateway locally with grpcurl',
      },
    ],
    relatedGuides: ['build-fastapi-backend', 'deploy-kubernetes-helm', 'setup-service-mesh'],
  },
  {
    id: 'build-rust-axum-api',
    title: 'Build Production Rust API (Axum + SQLx + Tokio + Observability)',
    description: 'Complete guide to create a production-ready Rust API with Axum',
    category: 'backend_development',
    difficulty: 'advanced',
    estimatedTime: '90-120 minutes',
    prerequisites: [
      'Rust 1.80+ installed',
      'PostgreSQL database',
      'Basic Rust async knowledge',
    ],
    steps: [
      {
        number: 1,
        title: 'Initialize Cargo Workspace',
        description: 'Modular crate structure',
        command: 'cargo init --name api && cargo add axum tokio sqlx tower tower-http tracing tracing-subscriber serde serde_json thiserror anyhow config dotenvy uuid chrono argon2 jsonwebtoken',
        explanation: 'Axum for routing. SQLx for compile-time checked SQL. Tower for middleware.',
        tips: [
          'cargo add -D sqlx-cli cargo-watch',
          'Feature flags for sqlx: postgres, runtime-tokio-native-tls, uuid, chrono',
        ],
        validation: 'cargo check passes',
      },
      {
        number: 2,
        title: 'Configure SQLx with Compile-Time Checks',
        description: 'Type-safe queries verified at compile time',
        explanation: 'sqlx::query! macros verify against DB at compile time. Requires DATABASE_URL.',
        tips: [
          'sqlx migrate add create_users',
          'sqlx prepare --check in CI',
        ],
        validation: 'cargo sqlx prepare passes; queries compile',
      },
      {
        number: 3,
        title: 'Build Axum Router with State & Middleware',
        description: 'Shared state, CORS, compression, tracing',
        explanation: 'AppState with DB pool, config. Middleware layers: Trace, Cors, Compression, Auth.',
        tips: [
          'Router::new().route().layer().with_state(state)',
          'Extension for request-scoped data',
        ],
        validation: 'Routes respond; middleware executes',
      },
      {
        number: 4,
        title: 'Implement JWT Auth with Argon2',
        description: 'Secure password hashing + token auth',
        explanation: 'argon2 for password hashing (OWASP recommended). jsonwebtoken for JWT. Extractors for auth.',
        tips: [
          'Argon2id with default params',
          'Access token (15min) + Refresh token (7d)',
          'Token blacklisting with Redis',
        ],
        validation: 'Register/login works; protected routes guarded',
      },
      {
        number: 5,
        title: 'Add OpenAPI Documentation with utoipa',
        description: 'Auto-generated OpenAPI 3.1 spec',
        explanation: 'utoipa derives OpenAPI from handlers. Swagger UI at /swagger-ui.',
        tips: [
          '#[utoipa::path(...)] on handlers',
          'OpenApi::new().merge() for combining',
        ],
        validation: 'Swagger UI loads; spec valid',
      },
      {
        number: 6,
        title: 'Observability & Deployment',
        description: 'Metrics, tracing, Docker, Kubernetes',
        explanation: 'metrics-exporter-prometheus. tracing-opentelemetry. Multi-stage Dockerfile.',
        tips: [
          'FROM rust:1.80-slim as builder',
          'FROM debian:bookworm-slim',
          'cargo-chef for dependency caching',
        ],
        validation: 'Metrics endpoint works; Docker image runs',
      },
    ],
    troubleshooting: [
      {
        problem: 'SQLx compile-time checks fail in CI',
        cause: 'DATABASE_URL not available or schema mismatch',
        solution: 'Use sqlx-cli with offline mode: cargo sqlx prepare --check --workspace',
        prevention: 'Commit sqlx-data.json',
      },
    ],
    relatedGuides: ['build-go-microservice', 'deploy-kubernetes-helm', 'setup-github-actions'],
  },
  {
    id: 'setup-monorepo',
    title: 'Set Up Turborepo Monorepo (Apps + Packages + Shared Config)',
    description: 'Complete guide to create a scalable monorepo with Turborepo',
    category: 'fullstack_development',
    difficulty: 'intermediate',
    estimatedTime: '45-60 minutes',
    prerequisites: [
      'Node.js 20+ installed',
      'Basic monorepo concepts',
    ],
    steps: [
      {
        number: 1,
        title: 'Create Turborepo Structure',
        description: 'Apps and packages directories',
        command: 'npx create-turbo@latest my-monorepo',
        explanation: 'Creates apps/ (web, docs) and packages/ (ui, eslint-config, tsconfig, db).',
        tips: [
          'Choose package manager: npm/yarn/pnpm',
          'pnpm recommended for disk efficiency',
        ],
        validation: 'pnpm install works; turbo run build works',
      },
      {
        number: 2,
        title: 'Configure Shared TypeScript Config',
        description: 'Base tsconfig with project references',
        explanation: 'packages/tsconfig/base.json extended by all. Composite projects for type checking.',
        tips: [
          '"composite": true, "declaration": true',
          'references in each package tsconfig',
        ],
        validation: 'turbo run typecheck passes',
      },
      {
        number: 3,
        title: 'Create Shared UI Package',
        description: 'Component library with Storybook',
        command: 'cd packages/ui && pnpm add react @radix-ui/react-slot class-variance-authority clsx tailwind-merge lucide-react && pnpm add -D typescript @types/react tailwindcss',
        explanation: 'Shared components consumed by all apps. Exports from index.ts.',
        tips: [
          'Configure package.json exports',
          'Add Storybook for documentation',
        ],
        validation: 'Apps import from @myorg/ui',
      },
      {
        number: 4,
        title: 'Set Up Database Package with Prisma',
        description: 'Shared Prisma schema and client',
        explanation: 'packages/db with Prisma. Apps import PrismaClient. Single source of truth.',
        tips: [
          'prisma generate in package script',
          'Apps: import { PrismaClient } from "@myorg/db"',
        ],
        validation: 'Prisma Client generated; apps connect',
      },
      {
        number: 5,
        title: 'Configure GitHub Actions CI',
        description: 'Affected builds, caching, parallel execution',
        explanation: 'Turbo detects affected. Cache node_modules and turbo cache. Parallel tasks.',
        tips: [
          'actions/setup-node with cache',
          'turbo run build test lint --filter=...[HEAD~1]',
        ],
        validation: 'CI runs only affected; passes',
      },
    ],
    troubleshooting: [
      {
        problem: 'TypeScript project references fail',
        cause: 'Missing composite/declaration or wrong paths',
        solution: 'Verify each package has composite:true; references match paths',
        prevention: 'Use turbo gen for new packages',
      },
    ],
    relatedGuides: ['build-nextjs-app', 'build-react-app', 'setup-github-actions'],
  },
];

// ============================================
// ALL GUIDES COMBINED
// ============================================

export const ALL_KRYPTON_GUIDES: KryptonStepGuide[] = [
  ...DEPLOYMENT_GUIDES,
  ...TEACHING_GUIDES,
  ...CODING_GUIDES,
];

export function getGuideById(id: string): KryptonStepGuide | undefined {
  return ALL_KRYPTON_GUIDES.find(g => g.id === id);
}

export function getGuidesByCategory(category: KryptonCapabilityCategory): KryptonStepGuide[] {
  return ALL_KRYPTON_GUIDES.filter(g => g.category === category);
}

export function getAllGuides(): KryptonStepGuide[] {
  return ALL_KRYPTON_GUIDES;
}

console.log('[Krypton Guides] Loaded:', ALL_KRYPTON_GUIDES.length, 'guides');