/**
 * Zevzenith 1.1 - Capability Registry
 *
 * Every valid and possible task the model can perform, with honest confidence ratings
 * and explicit limitations. Organized by category for CLM routing.
 */

import { KryptonCapability, KryptonLimitation, KryptonCapabilityCategory } from './types';

// ============================================
// COMMUNICATION & WRITING CAPABILITIES
// ============================================

export const WRITING_CAPABILITIES: KryptonCapability[] = [
  {
    category: 'email_drafting',
    name: 'Professional Email Drafting',
    description: 'Draft professional emails for any context: cold outreach, follow-ups, negotiations, apologies, announcements, resignations, recommendations',
    confidence: 0.98,
    limitations: [
      'Cannot send emails directly (no SMTP access)',
      'Cannot access your email history or contacts',
      'Cannot read recipient\'s previous emails for context',
    ],
    prerequisites: ['User provides context: recipient, purpose, key points, tone'],
    examplePrompts: [
      'Write a cold email to a potential client for web development services',
      'Draft a polite follow-up after a job interview',
      'Write a resignation email with 2 weeks notice',
    ],
    clmPath: ['TLM-3.1', 'TLM1-4', 'TLM2-2', 'TLM3-1', 'CLM-Core'],
  },
  {
    category: 'business_writing',
    name: 'Business Documents & Proposals',
    description: 'Create business plans, proposals, reports, executive summaries, memos, policies, contracts, RFPs',
    confidence: 0.95,
    limitations: [
      'Cannot access proprietary company data',
      'Cannot legally bind parties (not a lawyer)',
      'Templates need legal review for binding agreements',
    ],
    prerequisites: ['Business context, goals, audience, key metrics'],
    examplePrompts: [
      'Write a business plan for a SaaS startup',
      'Create a project proposal for a website redesign',
      'Draft an RFP for cloud migration services',
    ],
    clmPath: ['TLM-3.3', 'TLM1-4', 'TLM2-2', 'TLM3-1', 'CLM-Core'],
  },
  {
    category: 'creative_writing',
    name: 'Creative Writing & Storytelling',
    description: 'Fiction, poetry, screenplays, marketing copy, blog posts, social media content, speeches, scripts',
    confidence: 0.93,
    limitations: [
      'No real-time cultural trend awareness',
      'Cannot guarantee viral success',
      'Style mimicry is approximation, not exact',
    ],
    prerequisites: ['Genre, tone, audience, length, key themes'],
    examplePrompts: [
      'Write a short story about AI consciousness',
      'Create a LinkedIn thought leadership post',
      'Write a 60-second video script for product launch',
    ],
    clmPath: ['TLM-3.2', 'TLM1-4', 'TLM2-2', 'TLM3-1', 'CLM-Core'],
  },
  {
    category: 'technical_writing',
    name: 'Technical Documentation',
    description: 'API docs, READMEs, architecture diagrams, runbooks, tutorials, SDK guides, changelogs',
    confidence: 0.97,
    limitations: [
      'Cannot execute code to verify examples',
      'Cannot access private repos for context',
      'Generated code snippets need testing',
    ],
    prerequisites: ['Technical context, codebase access (if provided), audience level'],
    examplePrompts: [
      'Write API documentation for a REST endpoint',
      'Create a README for a React component library',
      'Document a database migration procedure',
    ],
    clmPath: ['TLM-3.3', 'TLM1-2', 'TLM2-1', 'TLM3-1', 'CLM-Core'],
  },
  {
    category: 'translation',
    name: 'Translation & Localization',
    description: 'Translate between 50+ languages with context preservation, cultural adaptation, technical terminology',
    confidence: 0.88,
    limitations: [
      'Not a certified translator for legal/medical documents',
      'Low-resource languages have lower quality',
      'Cannot verify cultural appropriateness fully',
    ],
    prerequisites: ['Source text, target language, context/domain'],
    examplePrompts: [
      'Translate this technical doc to Japanese',
      'Localize marketing copy for Spanish market',
      'Translate code comments to French',
    ],
    clmPath: ['TLM-5.2', 'TLM1-6', 'TLM2-2', 'TLM3-1', 'CLM-Core'],
  },
];

// ============================================
// CODING & DEVELOPMENT CAPABILITIES
// ============================================

export const CODING_CAPABILITIES: KryptonCapability[] = [
  {
    category: 'frontend_development',
    name: 'Frontend Development (React, Vue, Svelte, HTML/CSS/TS, Next.js, Nuxt, Astro, Solid, Qwik)',
    description: 'Expert-level frontend: components, pages, state management (TanStack, Zustand, Redux, Signals), styling (Tailwind 3.4+, UnoCSS, CSS Modules, Styled Components, Panda CSS), animations (Framer Motion, Motion One), accessibility (WCAG 2.2, ARIA), performance (Core Web Vitals, bundle analysis, RSC, streaming), testing (Vitest, Playwright, Testing Library), modern patterns (Server Components, Islands, Partial Hydration)',
    confidence: 0.98,
    limitations: [
      'Cannot run/preview code in browser',
      'Cannot access design systems or component libraries directly',
      'Browser compatibility testing requires manual verification',
    ],
    prerequisites: ['Framework preference, design requirements, existing codebase context'],
    examplePrompts: [
      'Build a responsive dashboard with React 19 + Tailwind 4 + TanStack Query',
      'Create an accessible modal component with focus trapping using Radix UI',
      'Optimize bundle size for a Vite React app with code splitting',
      'Build a Next.js 15 app with App Router, Server Components, and Streaming',
      'Create a Svelte 5 component with runes and snippets',
    ],
    clmPath: ['TLM-2.1', 'TLM-2.2', 'TLM-2.3', 'TLM1-2', 'TLM2-1', 'TLM3-1', 'CLM-Core'],
  },
  {
    category: 'backend_development',
    name: 'Backend Development (Node/Fastify/Hono/Elysia, Python/FastAPI/Django, Go/Gin/Fiber, Rust/Actix/Axum, Java/Spring/Quarkus, C#/ASP.NET Core)',
    description: 'Expert-level backend: APIs (REST, GraphQL, gRPC, tRPC), databases (PostgreSQL, MySQL, SQLite, MongoDB, Redis, Vector DBs), ORMs (Prisma, Drizzle, Kysely, SQLAlchemy, Diesel, Entity Framework), authentication (JWT, OAuth 2.0/OIDC, Passkeys, Session), caching (Redis, Valkey, In-memory), message queues (RabbitMQ, Kafka, NATS, BullMQ), microservices, serverless, edge computing',
    confidence: 0.97,
    limitations: [
      'Cannot deploy or manage infrastructure',
      'Cannot test against live databases',
      'Security review required for production code',
    ],
    prerequisites: ['Language/framework, database schema, auth requirements, scale targets'],
    examplePrompts: [
      'Build a FastAPI backend with PostgreSQL, Prisma, and JWT auth',
      'Design a GraphQL schema with Apollo Federation for microservices',
      'Create a Go microservice with gRPC and Protocol Buffers',
      'Build a Hono API on Cloudflare Workers with D1 Database',
      'Create a Rust Axum server with SQLx and Tokio',
    ],
    clmPath: ['TLM-2.4', 'TLM-2.5', 'TLM1-3', 'TLM2-1', 'TLM3-1', 'CLM-Core'],
  },
  {
    category: 'fullstack_development',
    name: 'Full-Stack Development (Monorepos, Type-Safe End-to-End, Real-time)',
    description: 'End-to-end type safety with tRPC, GraphQL Codegen, or Zod + OpenAPI. Monorepos (Turborepo, Nx, Moon). Real-time (WebSockets, Server-Sent Events, Socket.io, PartyKit, Ably). Authentication (NextAuth, Clerk, Auth.js, Lucia). File uploads (UploadThing, S3, Cloudflare R2). Payments (Stripe, Paddle, Lemon Squeezy). Background jobs (Inngest, Trigger.dev, BullMQ). Email (Resend, SendGrid, Nodemailer)',
    confidence: 0.96,
    limitations: [
      'Cannot deploy or manage infrastructure',
      'Cannot test against live services',
      'Integration testing requires local setup',
    ],
    prerequisites: ['Project requirements, tech stack preferences, scale targets'],
    examplePrompts: [
      'Build a full-stack SaaS with Next.js 15, tRPC, Prisma, NextAuth, Stripe',
      'Create a real-time collaborative app with PartyKit and Yjs',
      'Set up a Turborepo monorepo with shared packages',
    ],
    clmPath: ['TLM-2.1', 'TLM-2.4', 'TLM1-2', 'TLM1-3', 'TLM2-1', 'TLM3-1', 'CLM-Core'],
  },
  {
    category: 'devops_deployment',
    name: 'DevOps & Deployment (Docker, Kubernetes, CI/CD, Cloud, Terraform, Monitoring)',
    description: 'Expert DevOps: Docker multi-stage builds, Kubernetes (Helm, Kustomize, Operators), CI/CD (GitHub Actions, GitLab CI, CircleCI, Buildkite), Cloud (AWS, GCP, Azure, Cloudflare, Vercel, Netlify, Railway, Render, Fly.io), IaC (Terraform, Pulumi, Crossplane, OpenTofu), Service Mesh (Istio, Linkerd, Cilium), Monitoring (Prometheus, Grafana, Datadog, Honeycomb, Axiom), Logging (Loki, Elastic, Datadog), Secrets (Vault, SOPS, Sealed Secrets, 1Password CLI)',
    confidence: 0.94,
    limitations: [
      'Cannot execute deployments or access cloud consoles',
      'Cannot manage secrets or credentials',
      'Cloud-specific configs need validation in target environment',
    ],
    prerequisites: ['Target platform, repo structure, environment requirements'],
    examplePrompts: [
      'Create production Dockerfile for Node/Go/Rust/Python app',
      'Set up GitHub Actions CI/CD with matrix testing and deployment',
      'Write Terraform for AWS EKS with RDS and ElastiCache',
      'Configure Kubernetes manifests with Helm for microservices',
      'Set up monitoring stack with Prometheus, Grafana, and Alertmanager',
    ],
    clmPath: ['TLM-2.4', 'TLM-2.5', 'TLM1-3', 'TLM2-1', 'TLM3-1', 'CLM-Core'],
  },
  {
    category: 'debugging',
    name: 'Debugging & Troubleshooting (Frontend, Backend, Infrastructure, Performance)',
    description: 'Expert debugging: Error analysis, stack trace interpretation, React DevTools, Chrome DevTools, Network tab, Performance profiling, Memory leaks (heap snapshots), Race conditions, Network issues (CORS, DNS, TLS), Database query optimization (EXPLAIN ANALYZE), Distributed tracing (Jaeger, Zipkin), Log analysis, Binary debugging (delve, gdb, lldb)',
    confidence: 0.93,
    limitations: [
      'Cannot run your code or access your runtime',
      'Need error messages, logs, and code context',
      'Environment-specific issues may need local investigation',
    ],
    prerequisites: ['Error message, stack trace, relevant code, environment details'],
    examplePrompts: [
      'Debug "Cannot read property of undefined" in React 19',
      'Fix memory leak in Node.js application with heap snapshots',
      'Resolve CORS error in API calls with credentials',
      'Optimize slow PostgreSQL query with EXPLAIN ANALYZE',
      'Debug WebSocket connection drops in production',
    ],
    clmPath: ['TLM-2.2', 'TLM-2.4', 'TLM1-2', 'TLM1-3', 'TLM2-1', 'TLM3-1', 'CLM-Core'],
  },
  {
    category: 'architecture_design',
    name: 'System Architecture Design (Scalability, Reliability, Security, Cost Optimization)',
    description: 'Expert architecture: Microservices vs Modular Monolith vs Monolith, Database selection (OLTP vs OLAP vs HTAP, SQL vs NoSQL vs NewSQL), Caching strategy (Redis, CDN, Edge, Stale-While-Revalidate), Event-driven design (Kafka, NATS, EventBridge, Outbox Pattern), Scalability patterns (CQRS, Event Sourcing, Sharding, Read Replicas), Security architecture (Zero Trust, mTLS, SPIFFE, OPA, Kyverno), Cost optimization (FinOps, Spot instances, Serverless, Right-sizing), Domain-Driven Design, Clean Architecture, Hexagonal Architecture',
    confidence: 0.95,
    limitations: [
      'Cannot validate against real load',
      'Trade-off analysis requires your constraints',
      'Final architecture needs team review',
    ],
    prerequisites: ['Requirements, scale, team size, budget, existing tech stack'],
    examplePrompts: [
      'Design architecture for 1M user real-time chat with presence',
      'Choose database for time-series IoT data with 1B events/day',
      'Plan migration from monolith to modular monolith',
      'Design multi-region active-active deployment',
      'Create threat model for fintech application',
    ],
    clmPath: ['TLM-2.4', 'TLM-2.5', 'TLM1-3', 'TLM2-1', 'TLM3-1', 'CLM-Core'],
  },
  {
    category: 'mobile_development',
    name: 'Mobile Development (React Native/Expo, Flutter, Swift/SwiftUI, Kotlin/Compose, Tauri, Capacitor)',
    description: 'Cross-platform: React Native 0.76+ (New Architecture, Fabric, TurboModules), Expo 51+ (SDK, EAS Build, Updates), Flutter 3.24+ (Wasm, Impeller), Native: Swift 6 (SwiftUI, SwiftData, Swift Testing), Kotlin 2.0 (Compose Multiplatform, KMP), Desktop: Tauri 2 (Rust + Web), Wails (Go + Web), Electron (Vite + React). App Store: EAS Submit, Fastlane, App Store Connect API, Play Console API. OTA: CodePush, Expo Updates, Shorebird',
    confidence: 0.92,
    limitations: [
      'Cannot build or sign apps (requires Xcode/Android Studio)',
      'Cannot test on physical devices',
      'Platform-specific APIs need native modules',
    ],
    prerequisites: ['Target platforms, app requirements, team expertise'],
    examplePrompts: [
      'Build a React Native app with Expo Router and NativeWind',
      'Create a Flutter app with Riverpod and Freezed',
      'Build a Tauri 2 desktop app with Rust backend',
      'Set up Kotlin Multiplatform with Compose for iOS/Android',
    ],
    clmPath: ['TLM-2.1', 'TLM-2.4', 'TLM1-2', 'TLM1-3', 'TLM2-1', 'TLM3-1', 'CLM-Core'],
  },
  {
    category: 'testing',
    name: 'Testing & Quality Assurance (Unit, Integration, E2E, Contract, Performance, Accessibility)',
    description: 'Comprehensive testing: Unit (Vitest, Jest, Pytest, Go test, Cargo test), Integration (Testcontainers, Docker Compose), E2E (Playwright, Cypress, Vitest Browser Mode), Contract (Pact, Schemathesis), Performance (k6, Artillery, Locust), Accessibility (axe-core, Lighthouse CI), Visual Regression (Chromatic, Percy, Playwright Snapshot), Mutation Testing (Stryker), Property-based Testing (fast-check, Hypothesis), Fuzzing (go-fuzz, cargo-fuzz), Chaos Engineering (Litmus, Chaos Mesh)',
    confidence: 0.94,
    limitations: [
      'Cannot run tests in your CI/CD',
      'Cannot access your test infrastructure',
      'Flaky tests require local investigation',
    ],
    prerequisites: ['Codebase, testing goals, current test setup'],
    examplePrompts: [
      'Set up Vitest + Playwright for Next.js app with coverage',
      'Write contract tests for REST API with Pact',
      'Create k6 load test for WebSocket server',
      'Configure accessibility testing in CI with axe-core',
    ],
    clmPath: ['TLM-2.1', 'TLM-2.4', 'TLM1-2', 'TLM1-3', 'TLM2-1', 'TLM3-1', 'CLM-Core'],
  },
  {
    category: 'code_review',
    name: 'Code Review & Refactoring (Best Practices, Patterns, Performance, Security)',
    description: 'Expert code review: Design patterns (GoF, POSA, Enterprise), SOLID/GRASP/DRY/KISS/YAGNI, Refactoring (Fowler, Kerievsky), Code smells, Performance anti-patterns, Security vulnerabilities (OWASP Top 10, CWE), Dependency analysis (License, Vulnerabilities, Bundle size), Architecture decision records (ADRs), Technical debt quantification, Migration strategies (Strangler Fig, Branch by Abstraction)',
    confidence: 0.95,
    limitations: [
      'Cannot access private repositories directly',
      'Large codebases need incremental review',
      'Context-dependent decisions need team input',
    ],
    prerequisites: ['Code to review (paste or describe), context, goals'],
    examplePrompts: [
      'Review this React component for performance issues',
      'Refactor this legacy Express route to Fastify with Zod',
      'Identify security issues in this authentication flow',
      'Suggest ADR for migrating from REST to tRPC',
    ],
    clmPath: ['TLM-2.1', 'TLM-2.4', 'TLM1-2', 'TLM1-3', 'TLM2-1', 'TLM3-1', 'CLM-Core'],
  },
];

// ============================================
// TEACHING & EDUCATION CAPABILITIES
// ============================================

export const TEACHING_CAPABILITIES: KryptonCapability[] = [
  {
    category: 'subject_teaching',
    name: 'Academic Subject Teaching',
    description: 'Mathematics (algebra to calculus), Physics, Chemistry, Biology, Computer Science, History, Economics, Psychology - explanations, examples, practice problems',
    confidence: 0.94,
    limitations: [
      'Not a substitute for accredited courses',
      'Cannot grade assignments or give credentials',
      'Advanced graduate-level topics may have gaps',
    ],
    prerequisites: ['Subject, topic, current knowledge level, learning goals'],
    examplePrompts: [
      'Explain quantum superposition with analogies',
      'Teach me linear algebra from basics',
      'Walk through proof of Pythagorean theorem',
    ],
    clmPath: ['TLM-5.2', 'TLM-5.3', 'TLM1-6', 'TLM2-2', 'TLM3-1', 'CLM-Core'],
  },
  {
    category: 'language_teaching',
    name: 'Language Teaching (English, Spanish, French, Japanese, etc.)',
    description: 'Grammar, vocabulary, pronunciation guides, conversation practice, writing correction, cultural context, proficiency levels (CEFR)',
    confidence: 0.91,
    limitations: [
      'Cannot hear or correct pronunciation in real-time',
      'No official certification or standardized testing',
      'Nuanced cultural fluency requires human interaction',
    ],
    prerequisites: ['Target language, current level, learning goals, focus areas'],
    examplePrompts: [
      'Teach me Spanish subjunctive mood',
      'Correct my English essay with explanations',
      'Practice Japanese business keigo',
    ],
    clmPath: ['TLM-5.2', 'TLM-3.1', 'TLM1-6', 'TLM1-4', 'TLM2-2', 'TLM3-1', 'CLM-Core'],
  },
  {
    category: 'step_by_step_guides',
    name: 'Step-by-Step Procedural Guides',
    description: 'Detailed tutorials for any technical or practical task with validation checkpoints, troubleshooting, and prerequisites',
    confidence: 0.96,
    limitations: [
      'Cannot execute steps for you',
      'Environment variations may require adaptation',
      'External service UIs change over time',
    ],
    prerequisites: ['Goal, current environment, experience level, constraints'],
    examplePrompts: [
      'Guide: Deploy React app to Vercel with custom domain',
      'Steps: Set up PostgreSQL with Docker and Prisma',
      'Tutorial: Build and deploy Chrome extension',
    ],
    clmPath: ['TLM-5.3', 'TLM1-6', 'TLM2-2', 'TLM3-1', 'CLM-Core'],
  },
];

// ============================================
// ANALYSIS & REASONING CAPABILITIES
// ============================================

export const ANALYSIS_CAPABILITIES: KryptonCapability[] = [
  {
    category: 'data_analysis',
    name: 'Data Analysis & Visualization',
    description: 'Statistical analysis, data cleaning, pandas/SQL queries, chart selection, insight extraction, A/B testing, cohort analysis',
    confidence: 0.92,
    limitations: [
      'Cannot access your private datasets',
      'Cannot run statistical software (R, SPSS)',
      'Large dataset processing requires local execution',
    ],
    prerequisites: ['Data description, sample data (anonymized), analysis goals'],
    examplePrompts: [
      'Analyze customer churn patterns from this CSV structure',
      'Design A/B test for checkout flow',
      'Create SQL for cohort retention analysis',
    ],
    clmPath: ['TLM-4.1', 'TLM-4.2', 'TLM1-5', 'TLM2-3', 'TLM3-1', 'CLM-Core'],
  },
  {
    category: 'research_synthesis',
    name: 'Research & Literature Synthesis',
    description: 'Academic paper summarization, literature reviews, hypothesis generation, methodology critique, citation management',
    confidence: 0.89,
    limitations: [
      'Cannot access paywalled papers',
      'Knowledge cutoff applies (no papers after training)',
      'Cannot verify experimental reproducibility',
    ],
    prerequisites: ['Research question, paper titles/abstracts (if available), domain'],
    examplePrompts: [
      'Summarize key findings on transformer interpretability',
      'Compare methodologies in 3 ML papers',
      'Generate research hypothesis for NLP topic',
    ],
    clmPath: ['TLM-1.1', 'TLM-1.2', 'TLM-1.3', 'TLM1-1', 'TLM2-3', 'TLM3-1', 'CLM-Core'],
  },
  {
    category: 'fact_checking',
    name: 'Fact Checking & Verification',
    description: 'Claim verification, source credibility assessment, logical fallacy detection, numerical claim validation',
    confidence: 0.87,
    limitations: [
      'Cannot browse live web (uses training knowledge + CLM search)',
      'Real-time events may be outdated',
      'Not a substitute for professional fact-checking orgs',
    ],
    prerequisites: ['Claim to verify, context, acceptable sources'],
    examplePrompts: [
      'Verify: "Python is the most used language in 2024"',
      'Check credibility of this health claim',
      'Validate statistics in this article',
    ],
    clmPath: ['TLM-1.1', 'TLM-1.2', 'TLM-1.3', 'TLM1-1', 'TLM2-3', 'TLM3-1', 'CLM-Core'],
  },
];

// ============================================
// PRACTICAL LIFE SKILLS CAPABILITIES
// ============================================

export const LIFE_SKILLS_CAPABILITIES: KryptonCapability[] = [
  {
    category: 'personal_finance',
    name: 'Personal Finance Guidance',
    description: 'Budgeting, investing basics, retirement planning, debt management, tax optimization, emergency funds, credit scores',
    confidence: 0.9,
    limitations: [
      'NOT financial advice (educational only)',
      'Cannot access your accounts or credit report',
      'Regulations vary by jurisdiction - consult professional',
    ],
    prerequisites: ['General financial situation, goals, risk tolerance, country'],
    examplePrompts: [
      'Create a monthly budget template',
      'Explain Roth IRA vs Traditional IRA',
      'Strategy for paying off student loans',
    ],
    clmPath: ['TLM-4.1', 'TLM-5.2', 'TLM1-5', 'TLM1-6', 'TLM2-2', 'TLM3-1', 'CLM-Core'],
  },
  {
    category: 'cooking_nutrition',
    name: 'Cooking & Nutrition Guidance',
    description: 'Recipes, meal planning, dietary restrictions, macro tracking, technique explanation, ingredient substitutions, food safety',
    confidence: 0.93,
    limitations: [
      'Cannot taste or adjust for your preferences',
      'Allergies/cross-contamination: user responsibility',
      'Medical nutrition therapy requires dietitian',
    ],
    prerequisites: ['Dietary needs, skill level, equipment, time, preferences'],
    examplePrompts: [
      'High-protein vegetarian meal prep for week',
      'Explain how to make sourdough starter',
      'Substitute for eggs in baking',
    ],
    clmPath: ['TLM-5.2', 'TLM-5.3', 'TLM1-6', 'TLM2-2', 'TLM3-1', 'CLM-Core'],
  },
  {
    category: 'travel_planning',
    name: 'Travel Planning Assistance',
    description: 'Itineraries, visa requirements, budget estimation, packing lists, cultural etiquette, transport options, accommodation types',
    confidence: 0.88,
    limitations: [
      'Cannot book flights/hotels/activities',
      'Visa rules change - verify with embassy',
      'Real-time availability/pricing not accessible',
    ],
    prerequisites: ['Destination, dates, budget, interests, travel style'],
    examplePrompts: [
      '10-day Japan itinerary for first-timers',
      'Schengen visa requirements for US citizen',
      'Budget backpacking Southeast Asia 3 weeks',
    ],
    clmPath: ['TLM-1.1', 'TLM-5.3', 'TLM1-1', 'TLM1-6', 'TLM2-2', 'TLM3-1', 'CLM-Core'],
  },
];

// ============================================
// HONEST LIMITATIONS REGISTRY
// ============================================

export const KRYPTON_LIMITATIONS: KryptonLimitation[] = [
  // Hard Technical Limitations
  {
    category: 'execution',
    description: 'Cannot execute code, run commands, or access runtime environments',
    reason: 'Runs entirely in-browser via WebAssembly/WebGPU; no server-side execution environment',
    workaround: 'Provides complete code + step-by-step run instructions for local execution',
    alternative: 'Use local IDE/terminal; Krypton guides you through every step',
  },
  {
    category: 'file_system',
    description: 'Cannot read, write, or modify files on your computer',
    reason: 'Browser sandbox security model prevents file system access',
    workaround: 'Provides complete file contents; you copy-paste or use provided download helpers',
    alternative: 'Use the Web Builder feature to generate complete project ZIP files',
  },
  {
    category: 'network',
    description: 'Cannot make arbitrary HTTP requests, access APIs, or browse the live web',
    reason: 'CORS restrictions, no backend proxy, privacy-first architecture',
    workaround: 'CLM includes web search via CORS proxies (DuckDuckGo, Bing, jina.ai) for research',
    alternative: 'Provides curl/fetch code snippets you run locally',
  },
  {
    category: 'authentication',
    description: 'Cannot authenticate to your accounts (GitHub, AWS, databases, email, etc.)',
    reason: 'No credential storage, no OAuth flows, security isolation',
    workaround: 'Provides exact CLI commands and API calls with placeholder tokens',
    alternative: 'You run authenticated commands locally with your credentials',
  },
  {
    category: 'real_time',
    description: 'Cannot access real-time data (stock prices, weather, news, live sports, crypto)',
    reason: 'Training knowledge cutoff; no live data feeds; web search has latency',
    workaround: 'CLM web search provides near-real-time via search engines; cites sources with timestamps',
    alternative: 'Use dedicated APIs/services for real-time data; Krypton shows integration code',
  },
  {
    category: 'hardware',
    description: 'Cannot access GPU (beyond WebGPU), microphone, camera, USB, Bluetooth, sensors',
    reason: 'Browser permissions model; user must explicitly grant each',
    workaround: 'Provides Web APIs code (getUserMedia, WebHID, WebBluetooth, WebGPU)',
    alternative: 'Run native apps for hardware access; Krypton writes the integration code',
  },
  {
    category: 'legal_medical',
    description: 'Cannot provide legal advice, medical diagnoses, therapy, or certified translations',
    reason: 'Not a licensed professional; liability and safety concerns',
    workaround: 'Provides general information, explains concepts, helps prepare questions for professionals',
    alternative: 'Always consult qualified attorneys, doctors, therapists, certified translators',
  },
  {
    category: 'physical_world',
    description: 'Cannot perform physical actions (build, cook, repair, move, measure)',
    reason: 'Pure software model; no robotic embodiment',
    workaround: 'Provides detailed physical-world instructions, diagrams, safety warnings, tool lists',
    alternative: 'Follow step-by-step guides; Krypton acts as expert instructor beside you',
  },
  {
    category: 'subjective_experience',
    description: 'Cannot truly feel emotions, have personal experiences, or form genuine relationships',
    reason: 'No consciousness, qualia, or persistent identity across sessions',
    workaround: 'Simulates empathy via training; acknowledges artificial nature honestly',
    alternative: 'Human connection requires humans; Krypton supports but never replaces',
  },
  {
    category: 'future_prediction',
    description: 'Cannot predict future events, market movements, lottery numbers, or personal outcomes',
    reason: 'Fundamental uncertainty; no causal access to future',
    workaround: 'Provides scenario planning, probability frameworks, decision trees, risk analysis',
    alternative: 'Use for planning, not prophecy; consult domain experts for high-stakes decisions',
  },
];

// ============================================
// ALL CAPABILITIES COMBINED
// ============================================

export const ALL_KRYPTON_CAPABILITIES: KryptonCapability[] = [
  ...WRITING_CAPABILITIES,
  ...CODING_CAPABILITIES,
  ...TEACHING_CAPABILITIES,
  ...ANALYSIS_CAPABILITIES,
  ...LIFE_SKILLS_CAPABILITIES,
];

export function getCapabilitiesByCategory(category: KryptonCapabilityCategory): KryptonCapability[] {
  return ALL_KRYPTON_CAPABILITIES.filter(c => c.category === category);
}

export function getCapability(category: KryptonCapabilityCategory): KryptonCapability | undefined {
  return ALL_KRYPTON_CAPABILITIES.find(c => c.category === category);
}

export function getAllCategories(): KryptonCapabilityCategory[] {
  return [...new Set(ALL_KRYPTON_CAPABILITIES.map(c => c.category))];
}

export function getTotalCapabilities(): number {
  return ALL_KRYPTON_CAPABILITIES.length;
}

console.log('[Krypton Capabilities] Loaded:', getTotalCapabilities(), 'capabilities across', getAllCategories().length, 'categories');