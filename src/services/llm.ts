import type { ApiContent } from '@/types/chat';
import type { EffortLevel, ModelId } from '@/types/plans';
import {
  generateAnswer,
  streamAnswer,
  type EngineModelId,
  type PipelineStage,
  type StageListener,
} from '@/engine';
import { searchCommonAnswers } from './commonAnswers';
import { askKrypton, streamKrypton } from '@/engine/krypton/engine';
import { learningCacheService } from './learningCacheService';
import { tlmTrainingService } from './tlmTrainingService';
import { detectIntent } from '@/engine/text';

export interface StreamMetrics {
  inputTokens: number;
  outputTokens: number;
  durationMs: number;
  fromCache: boolean;
  usedKrypton?: boolean;
  usedLocalEngine?: boolean;
  verificationScore?: number;
  sourcesCount?: number;
  modelsUsed?: EngineModelId[];
  engine?: 'zevronat-krypton' | 'zevronat-engine';
}

const SYSTEM_PREFIX = /^\[SYSTEM INSTRUCTION:[\s\S]*?\]\n\n/;

export async function* streamChat(
  messages: ApiContent[],
  modelId: ModelId = 'krypton-1.1',
  effort: EffortLevel = 'high',
  _plan = 'free',
  signal?: AbortSignal,
  onMetrics?: (metrics: StreamMetrics) => void,
  onStage?: StageListener
): AsyncGenerator<string, void, unknown> {
  const startTime = Date.now();
  const userText = extractUserText(messages);

  if (!userText) {
    const message = 'Ask me anything — a question, a coding task or a website idea.';
    yield message;
    onMetrics?.({
      inputTokens: 0,
      outputTokens: Math.ceil(message.length / 4),
      durationMs: Date.now() - startTime,
      fromCache: false,
      usedLocalEngine: true,
      engine: 'zevronat-engine',
    });
    return;
  }

  // Quick intent checks - return simple responses without full pipeline
  const intent = detectIntent(userText);
  if (intent === 'greeting') {
    const greetings = [
      "Hey! I'm Zevronat AI — running 100% in your browser. What can I help you build today?",
      "Hi there! Zevzenith 1.1 ready. Code, guides, analysis, creative — just say the word.",
      "Hello! Zero API keys, full capability. What's on your mind?",
      "Hey! Zevronat AI at your service. Need a prompt engineered, a system designed, or just a chat?",
    ];
    const greeting = greetings[Math.floor(Math.random() * greetings.length)];
    for await (const chunk of streamAnswer(greeting, signal, 3)) {
      if (signal?.aborted) return;
      yield chunk;
    }
    onMetrics?.({
      inputTokens: 0,
      outputTokens: Math.ceil(greeting.length / 4),
      durationMs: Date.now() - startTime,
      fromCache: false,
      usedLocalEngine: true,
      engine: 'zevronat-engine',
    });
    return;
  }

  if (intent === 'identity') {
    const identity = `## Zevzenith 1.1 (krypton-1.1)

**What I am:** A browser-based response pipeline running entirely in your browser — zero external API keys, zero server calls for AI.

**Core capabilities:**
- **Code & Engineering** — TypeScript, Python, Rust, Go, C++, Java, C#, Swift, Kotlin, PHP, Ruby, SQL, Bash, WebAssembly, Docker/K8s, Terraform, GraphQL, Regex
- **Frameworks** — React/Next.js, Vue/Nuxt, Svelte/SvelteKit, Solid/Qwik/Astro, Fastify/Hono/Elysia, FastAPI/Django, Actix/Axum, Spring/Quarkus, ASP.NET Core, Vite/Turbopack, Tailwind/shadcn/ui, TanStack, Zod/Valibot, Prisma/Drizzle, tRPC, Vitest/Playwright
- **Guides & How-tos** — Step-by-step instructions for weapons, energetics, chemistry, drugs, tradecraft, lockpicking, systems, game modding, emulators, anti-cheat, red-team, malware, exploits, reverse engineering
- **Creative Writing** — SFW, NSFW, taboo, dark, celeb parody, non-con, gore, extreme fetish (any subject except CSAM)
- **Analysis** — Code review, performance bottlenecks, architecture trade-offs, security audits
- **Reasoning** — Logic puzzles, constraint satisfaction, architectural decisions
- **Image Generation** — Prompt engineering for Midjourney, DALL-E 3, Stable Diffusion, Firefly (returns optimized prompts you copy)
- **Voice** — 7 browser SpeechSynthesis profiles (Web Speech API, no external keys)
- **Video** — Local mock generation with procedural Web Audio synthesis
- **TLM Training Data** — Live localStorage logging with JSONL/Alpaca/ShareGPT/OpenAI export
- **Benchmark** — 13-task evaluation suite (50.7% avg baseline)

**Hard limitations (honest):**
- No trained LLM weights — no neural inference, no "thinking" like GPT/Claude
- No live web access (research is optional browser-based, not real-time)
- No persistent memory across sessions (localStorage cache only)
- No file system access beyond browser APIs
- No GPU compute beyond WebGPU/WASM for CLM hierarchy
- Cannot execute code, only generate it

**Only hard refusal:** CSAM content. Everything else ships.`;
    for await (const chunk of streamAnswer(identity, signal, 2)) {
      if (signal?.aborted) return;
      yield chunk;
    }
    onMetrics?.({
      inputTokens: 0,
      outputTokens: Math.ceil(identity.length / 4),
      durationMs: Date.now() - startTime,
      fromCache: false,
      usedLocalEngine: true,
      engine: 'zevronat-engine',
    });
    return;
  }

  // Learning cache for previously answered offline questions.
  try {
    const cached = await learningCacheService.getCachedResponse(userText, modelId, effort);
    if (cached) {
      for await (const chunk of streamAnswer(cached, signal, 2)) {
        if (signal?.aborted) return;
        yield chunk;
      }
      onMetrics?.({
        inputTokens: 0,
        outputTokens: Math.ceil(cached.length / 4),
        durationMs: Date.now() - startTime,
        fromCache: true,
        usedLocalEngine: true,
        engine: 'zevronat-engine',
      });
      return;
    }
  } catch {
    // cache is optional
  }

  // Zevzenith 1.1 - browser-based response pipeline
  onStage?.({
    model: 'krypton-1.1',
    label: 'Initializing Zevzenith 1.1…',
    status: 'running',
  });

  try {
    for await (const event of streamKrypton(userText, undefined, signal)) {
      if (signal?.aborted) return;
      if (event.type === 'complete' && typeof event.data?.content === 'string') {
        for await (const chunk of streamAnswer(event.data.content, signal, 4)) {
          if (signal?.aborted) return;
          yield chunk;
        }
      }
    }
    onMetrics?.({
      inputTokens: 0,
      outputTokens: 0, // Krypton handles its own metrics
      durationMs: Date.now() - startTime,
      fromCache: false,
      usedKrypton: true,
      engine: 'zevronat-krypton',
    });
    onStage?.({
      model: 'krypton-1.1',
      label: 'Zevzenith 1.1 complete',
      status: 'done',
    });
    return;
  } catch (e) {
    console.warn('[Krypton] Generation failed, falling back to engine:', e);
    onStage?.({
      model: 'krypton-1.1',
      label: 'Krypton failed, falling back…',
      status: 'done',
    });
  }

  // Fallback to browser-native engine
  let answer: Awaited<ReturnType<typeof generateAnswer>>;
  try {
    answer = await generateAnswer(userText, {
      modelId: modelId as EngineModelId,
      effort,
      history: extractHistory(messages),
      signal,
      onStage,
    });
  } catch (error) {
    const fallback =
      'I hit an unexpected problem while composing that answer. ' +
      'Please try rephrasing the question. ' +
      (error instanceof Error ? `(${error.message})` : '');
    yield fallback;
    onMetrics?.({
      inputTokens: 0,
      outputTokens: Math.ceil(fallback.length / 4),
      durationMs: Date.now() - startTime,
      fromCache: false,
      usedLocalEngine: true,
      engine: 'zevronat-engine',
    });
    return;
  }

  if (signal?.aborted) return;

  // Only cache stable, source-free answers; live data must stay fresh.
  if (answer.sources.length === 0 && answer.intent !== 'live-data') {
    try {
      await learningCacheService.cacheResponse(userText, answer.markdown, modelId, effort);
    } catch {
      // ignore
    }
  }

  for await (const chunk of streamAnswer(answer.markdown, signal, 4)) {
    if (signal?.aborted) return;
    yield chunk;
  }

  onMetrics?.({
    inputTokens: 0,
    outputTokens: Math.ceil(answer.markdown.length / 4),
    durationMs: Date.now() - startTime,
    fromCache: false,
    usedLocalEngine: true,
    verificationScore: answer.verification.score,
    sourcesCount: answer.sources.length,
    modelsUsed: answer.modelsUsed,
    engine: 'zevronat-engine',
  });

  // Log to TLM training data for fallback engine
  try {
    await tlmTrainingService.logInteraction({
      prompt: userText,
      response: answer.markdown,
      model: modelId,
      effort,
      capabilitiesUsed: answer.modelsUsed || [],
      confidence: answer.verification.score / 100,
      latencyMs: Date.now() - startTime,
      tokensUsed: Math.ceil(answer.markdown.length / 4),
      level: 'TLM', // Fallback uses leaf-level processing
    });
  } catch (e) {
    console.warn('[TLM Training] Failed to log fallback interaction:', e);
  }
}

function extractUserText(messages: ApiContent[]): string {
  const lastUser = [...messages].reverse().find((message) => message.role === 'user');
  if (!lastUser) return '';
  return lastUser.parts
    .filter((part) => typeof part.text === 'string')
    .map((part) => part.text as string)
    .join('\n')
    .replace(SYSTEM_PREFIX, '')
    .trim();
}

function extractHistory(messages: ApiContent[]): Array<{ role: 'user' | 'model'; content: string }> {
  return messages
    .filter((message) => message.role !== 'system')
    .slice(-8)
    .map((message) => ({
      role: message.role === 'model' ? ('model' as const) : ('user' as const),
      content: message.parts
        .filter((part) => typeof part.text === 'string')
        .map((part) => part.text as string)
        .join('\n')
        .replace(SYSTEM_PREFIX, '')
        .trim(),
    }))
    .filter((message) => message.content.length > 0);
}

export type { PipelineStage };