import type { EngineModel, EngineModelId } from './types';

/**
 * Zevzenith 1.1 - The Sole Zevronat Model
 *
 * Browser-based assistant pipeline; this is not a trained language model.
 */
export const ENGINE_MODELS: EngineModel[] = [
  {
    id: 'krypton-1.1',
    name: 'Zevzenith 1.1',
    family: 'zevzenith',
    role: 'synthesis',
    icon: '🏛️',
    temperature: 0.3,
    tagline: 'Browser-based assistant with deterministic tools and optional web research',
    description:
      'A browser-based response pipeline with deterministic math and unit-conversion tools, ' +
      'heuristic routing, templates, and optional web research. It does not load trained language-model ' +
      'weights or perform neural language-model inference, so it has no comparable foundation-model benchmark score.',
    strengths: [
      'Deterministic math and unit conversions',
      'Heuristic routing and template-based responses',
      'Optional browser-based web research',
    ],
    languages: [
      'TypeScript 5.x',
      'JavaScript ES2024',
      'Python 3.12+',
      'Rust 2024',
      'Go 1.23+',
      'Java 21+',
      'C++23',
      'C# 12+',
      'HTML5 / CSS3 (modern)',
      'SQL (PostgreSQL, MySQL, SQLite)',
      'Bash / Shell',
      'Swift 6+',
      'Kotlin 2.x',
      'PHP 8.3+',
      'Ruby 3.3+',
      'WebAssembly (WAT/WASM)',
      'GraphQL',
      'Docker / Kubernetes YAML',
      'Terraform / HCL',
      'Regex / AWK / Sed',
    ],
    frameworks: [
      'React 18/19, Next.js 14/15',
      'Vue 3, Nuxt 3',
      'Svelte 5, SvelteKit 2',
      'Solid, Qwik, Astro',
      'Fastify, Express, Hono, Elysia',
      'FastAPI, Django, Starlette',
      'Actix, Axum, Rocket (Rust)',
      'Gin, Echo, Fiber (Go)',
      'Spring Boot 3, Quarkus (Java)',
      'ASP.NET Core 8+ (C#)',
      'Vite, Turbopack, Rsbuild',
      'Tailwind CSS 3.4+, UnoCSS',
      'shadcn/ui, Radix, Headless UI',
      'TanStack Query, Router, Form',
      'Zod, Valibot, Arktype',
      'Prisma, Drizzle, Kysely',
      'tRPC, GraphQL Yoga, Pothos',
      'Vitest, Playwright, Pytest',
      'Biome, ESLint, Prettier',
    ],
    accent: 'amber',
  },
];

export const MODEL_BY_ID: Record<EngineModelId, EngineModel> = ENGINE_MODELS.reduce(
  (acc, model) => {
    acc[model.id] = model;
    return acc;
  },
  {} as Record<EngineModelId, EngineModel>
);

export function getModel(id: EngineModelId): EngineModel {
  return MODEL_BY_ID[id] ?? MODEL_BY_ID['krypton-1.1'];
}

/** The single canonical model for everything. */
export const CHAT_PIPELINE: EngineModelId[] = ['krypton-1.1'];

/** Web Builder uses Zevzenith 1.1 for all stages. */
export const WEB_BUILDER_PIPELINE: EngineModelId[] = ['krypton-1.1'];

export const DEFAULT_CHAT_MODEL: EngineModelId = 'krypton-1.1';

/** Zevzenith 1.1 handles the language-related pipeline stages. */
export const LANGUAGE_OWNERSHIP = [
  {
    agent: 'krypton-1.1' as EngineModelId,
    languages: [
      'TypeScript', 'JavaScript', 'Python', 'Rust', 'Go', 'Java', 'C++', 'C#',
      'HTML/CSS', 'SQL', 'Bash', 'Swift', 'Kotlin', 'PHP', 'Ruby', 'WASM',
      'GraphQL', 'Docker', 'Terraform', 'YAML', 'Regex',
    ],
    emphasis: 'Universal — expert-level knowledge across all major languages and frameworks',
  },
];

/** Coding capabilities for UI display. */
export const KRYPTON_CODING_CAPABILITIES = [
  { category: 'Frontend', items: ['React/Next.js', 'Vue/Nuxt', 'Svelte/SvelteKit', 'Solid/Qwik/Astro', 'Tailwind/UnoCSS', 'shadcn/ui', 'TypeScript', 'Vite/Turbopack', 'TanStack', 'Testing (Vitest/Playwright)'] },
  { category: 'Backend', items: ['Node/Fastify/Hono/Elysia', 'Python/FastAPI/Django', 'Rust/Actix/Axum', 'Go/Gin/Fiber', 'Java/Spring/Quarkus', 'C#/ASP.NET Core', 'PHP/Laravel', 'GraphQL/tRPC', 'REST/OpenAPI', 'WebSockets/gRPC'] },
  { category: 'Data & ORM', items: ['PostgreSQL/MySQL/SQLite', 'Prisma/Drizzle/Kysely', 'Redis/Valkey', 'ClickHouse/DuckDB', 'MongoDB', 'Vector DBs (pgvector)', 'Migrations', 'Connection Pooling', 'Query Optimization', 'Transactions'] },
  { category: 'Infrastructure', items: ['Docker/Kubernetes', 'Terraform/HCL', 'AWS/GCP/Azure', 'Vercel/Netlify/Cloudflare', 'CI/CD (GitHub Actions)', 'Monitoring/Logging', 'Service Mesh', 'Serverless', 'Edge Computing', 'CDN Configuration'] },
  { category: 'Systems', items: ['Rust (async, tokio)', 'Go (goroutines)', 'C/C++ (memory)', 'WebAssembly', 'Bash/Shell Scripting', 'Nix/NixOS', 'eBPF', 'Linux Kernel', 'Performance Profiling', 'Memory Management'] },
  { category: 'Mobile', items: ['React Native / Expo', 'Flutter/Dart', 'Swift/SwiftUI', 'Kotlin/Jetpack Compose', 'Tauri/Wails', 'Capacitor/Ionic', 'PWA', 'App Store Deployment', 'OTA Updates', 'Native Modules'] },
  { category: 'Developer Experience', items: ['Monorepos (Turborepo/Nx)', 'Biome/ESLint/Prettier', 'TypeScript Config', 'Git Hooks (Husky)', 'Changesets/Release', 'Documentation (TypeDoc)', 'Storybook', 'Component Libraries', 'Design Systems', 'DX Tooling'] },
];