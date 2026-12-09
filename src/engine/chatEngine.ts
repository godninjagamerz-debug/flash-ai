import type {
  AnswerIntent,
  ChatAnswer,
  EngineModelId,
  ResearchBundle,
  StageListener,
  VerificationReport,
} from './types';
import { detectIntent, convertUnits, evaluateMath, formatNumber, keywords, titleCase } from './text';
import { gatherResearch } from './research';
import { findKnowledge, renderKnowledge } from './knowledge';
import { buildOfflineAnswer, composeResearchAnswer } from './compose';
import { verifyAnswer } from './verify';
import { composeCodeAnswer } from './codeAgents';
import { composeCreativeAnswer } from './creative';
import { concludeAnswer } from './conclude';
import { ENGINE_MODELS, getModel } from './models';

export interface EngineHistoryMessage {
  role: 'user' | 'model';
  content: string;
}

export interface EngineOptions {
  modelId?: EngineModelId;
  effort?: 'low' | 'medium' | 'high';
  history?: EngineHistoryMessage[];
  signal?: AbortSignal;
  onStage?: StageListener;
  allowNetwork?: boolean;
}

function emptyBundle(query: string): ResearchBundle {
  return {
    query,
    normalizedQuery: query.toLowerCase(),
    summary: '',
    extracts: [],
    sources: [],
    facts: [],
    entities: [],
    live: [],
    fetchedAt: Date.now(),
    online: false,
    providers: [],
  };
}

function greetingAnswer(): string {
  return [
    'Hello! I’m **Zevronat AI**, running entirely in your browser.',
    '',
    'Ask me anything — a question, a research topic, a coding task, or a creative brief. Zevzenith 1.1 combines browser-based tools and response workflows:',
    '',
    '- 🔎 Optional web research gathers sources and live data',
    '- 🧮 Deterministic tools handle supported calculations and conversions',
    '- 📝 Heuristics and templates compose the response',
    '',
    'You can also try the **Web Builder** to generate a complete website from one sentence.',
  ].join('\n');
}

function identityAnswer(): string {
  const rows = ENGINE_MODELS.map(
    (model) =>
      `| ${model.icon} **${model.name}** | ${model.tagline} | ${model.languages ? model.languages.slice(0, 4).join(', ') : model.strengths.slice(0, 3).join(', ')} |`
  );
  return [
    '## Zevzenith 1.1',
    '',
    'Zevzenith 1.1 is a browser-based response pipeline. It uses deterministic tools, heuristics, templates, and optional web research; it does not load trained language-model weights.',
    '',
    '| Model | Role | Specialities |',
    '| --- | --- | --- |',
    ...rows,
    '',
    'The response pipeline can use local deterministic calculations and optional live research. It is not directly comparable to GPT, Claude, or other foundation models.',
  ].join('\n');
}

function mathAnswer(query: string): string | null {
  const result = evaluateMath(query);
  if (!result) return null;
  return [
    `**${formatNumber(result.value)}**`,
    '',
    `Computed locally with exact arithmetic. Expression: \`${query.trim()}\``,
  ].join('\n');
}

function conversionAnswer(query: string): string | null {
  const result = convertUnits(query);
  if (!result) return null;
  return [
    `**${formatNumber(Number(result.inputValue.toPrecision(10)))} ${result.from} = ${result.formatted}**`,
    '',
    `Conversion handled by the local units engine (${result.from} → ${result.to}).`,
  ].join('\n');
}

function webBuildAnswer(query: string): string {
  const topic = titleCase(keywords(query, 3).join(' ') || 'your idea');
  const href = `/builder?prompt=${encodeURIComponent(query)}`;
  return [
    `## Ready to build ${topic}`,
    '',
    'The **Web Builder** uses a browser-based workflow to prepare a site brief, generate project files, and check the output:',
    '',
    '1. Optional web research collects sources when available.',
    '2. Zevzenith 1.1 structures the brief and runs the browser-based generation workflow.',
    '3. Local checks review the generated files.',
    '',
    `[Open the Web Builder with this prompt →](${href})`,
    '',
    '*Everything runs in your browser. Nothing is uploaded to a server.*',
  ].join('\n');
}

function selectedModelAnswer(
  modelId: EngineModelId,
  query: string,
  answer: ChatAnswer
): string | null {
  switch (modelId) {
    case 'zevzenith-1.0':
      return [
        '## Research bundle — Zevzenith 1.0',
        '',
        `**Topic:** ${query}`,
        '',
        answer.sources.length > 0
          ? answer.sources
              .map(
                (source, index) =>
                  `${index + 1}. **[${source.title}](${source.url})** — ${source.snippet}`
              )
              .join('\n\n')
          : 'No live sources were reachable. The answer below was produced from the local knowledge core.',
        '',
        '---',
        '',
        answer.markdown,
      ].join('\n');
    case 'zevzenith-1.1': {
      const lines = [
        '## Verification report — Zevzenith 1.1',
        '',
        `**Score:** ${answer.verification.score}/100`,
        `**Status:** ${answer.verification.passed ? 'PASSED' : 'NEEDS ATTENTION'}`,
        '',
        '### Issues',
        answer.verification.issues.length === 0
          ? 'No issues found.'
          : answer.verification.issues
              .map(
                (issue) =>
                  `- **${issue.severity.toUpperCase()}** (${issue.type}): ${issue.message} → fix assigned to **${getModel(issue.assignedTo).name}**`
              )
              .join('\n'),
        '',
        '### Notes',
        ...answer.verification.notes.map((note) => `- ${note}`),
        '',
        '---',
        '',
        '### The answer that was verified',
        '',
        answer.markdown,
      ];
      return lines.join('\n');
    }
    case 'zevzenus-1.0':
      return [
        '## Conclusion — Zevzenus 1.0',
        '',
        concludeAnswer(query, answer.modelsUsed, answer.verification, emptyBundle(query)),
        '',
        '---',
        '',
        answer.markdown,
      ].join('\n');
    default:
      return null;
  }
}

function appendConclusion(markdown: string, conclusion: string): string {
  return `${markdown}\n\n---\n\n> 🏁 **Zevzenus 1.0 — conclusion.** ${conclusion}`;
}

/**
 * Produces a complete answer for any question. Always resolves.
 */
export async function generateAnswer(query: string, options: EngineOptions = {}): Promise<ChatAnswer> {
  const startTime = Date.now();
  const trimmed = query.trim();
  const history = options.history ?? [];

  // Resolve short follow-ups against the previous question.
  let effectiveQuery = trimmed;
  if (trimmed.length < 18 && /^(why|how|and|what about|tell me more|more|explain|continue|really)/i.test(trimmed)) {
    const lastUser = [...history].reverse().find((message) => message.role === 'user');
    if (lastUser) effectiveQuery = `${lastUser.content} ${trimmed}`;
  }

  const intent = detectIntent(effectiveQuery);
  const modelsUsed: EngineModelId[] = [];
  const emit: StageListener = (stage) => options.onStage?.(stage);

  const finish = (
    markdown: string,
    sources: ResearchBundle['sources'],
    verification: VerificationReport,
    used: EngineModelId[],
    resolvedIntent: AnswerIntent = intent
  ): ChatAnswer => {
    const conclusion = concludeAnswer(
      effectiveQuery,
      used,
      verification,
      {
        ...emptyBundle(effectiveQuery),
        sources,
        live: [],
        online: sources.length > 0,
      }
    );
    return {
      markdown: appendConclusion(markdown, conclusion),
      sources,
      modelsUsed: used,
      verification,
      intent: resolvedIntent,
      durationMs: Date.now() - startTime,
    };
  };

  if (!trimmed) {
    const markdown = 'Ask me anything — a question, a coding task or a website idea.';
    return finish(markdown, [], verifyAnswer(markdown, { hasSources: false }), ['zevzenith-1.2']);
  }

  if (intent === 'greeting') {
    const markdown = greetingAnswer();
    return finish(markdown, [], verifyAnswer(markdown, { hasSources: false }), ['zevzenith-1.2'], 'greeting');
  }

  if (intent === 'identity') {
    const markdown = identityAnswer();
    return finish(markdown, [], verifyAnswer(markdown, { hasSources: false }), ['zevzenith-1.2'], 'identity');
  }

  if (intent === 'math') {
    const markdown = mathAnswer(effectiveQuery);
    if (markdown) {
      return finish(markdown, [], verifyAnswer(markdown, { hasSources: false }), ['zevzenith-1.2'], 'math');
    }
  }

  if (intent === 'conversion') {
    const markdown = conversionAnswer(effectiveQuery);
    if (markdown) {
      return finish(markdown, [], verifyAnswer(markdown, { hasSources: false }), ['zevzenith-1.2'], 'conversion');
    }
  }

  if (intent === 'web-build') {
    const markdown = webBuildAnswer(effectiveQuery);
    return finish(markdown, [], verifyAnswer(markdown, { hasSources: false }), ['zevzenith-1.4', 'zevzenith-1.2'], 'web-build');
  }

  // A strong offline match beats broad intent heuristics such as "what is an API".
  const knowledge = findKnowledge(effectiveQuery);
  if (knowledge && knowledge.score >= 0.9) {
    emit({ model: 'zevzenith-1.2', label: 'Compiling answer', status: 'running' });
    const markdown = renderKnowledge(knowledge.entry);
    const verification = verifyAnswer(markdown, { hasSources: false });
    emit({ model: 'zevzenith-1.2', label: 'Compiling answer', status: 'done' });
    const used: EngineModelId[] = ['zevzenith-1.2', 'zevzenus-1.0'];
    const answer = finish(markdown, [], verification, used);
    const override = options.modelId ? selectedModelAnswer(options.modelId, effectiveQuery, answer) : null;
    return override ? { ...answer, markdown: override } : answer;
  }

  if (intent === 'code') {
    emit({ model: 'zevzenus-1.1', label: 'Writing code', status: 'running' });
    const markdown = composeCodeAnswer(effectiveQuery);
    const verification = verifyAnswer(markdown, { hasSources: false, expectsCode: true });
    emit({ model: 'zevzenus-1.1', label: 'Writing code', status: 'done' });
    emit({ model: 'zevzenith-1.1', label: 'Verifying code', status: 'done', detail: `Score ${verification.score}/100` });
    const used: EngineModelId[] = ['zevzenus-1.1', 'zevzenith-1.1', 'zevzenus-1.0'];
    const answer = finish(markdown, [], verification, used, 'code');
    const override = options.modelId ? selectedModelAnswer(options.modelId, effectiveQuery, answer) : null;
    return override ? { ...answer, markdown: override } : answer;
  }

  if (intent === 'creative') {
    emit({ model: 'zevzenith-1.4', label: 'Creative direction', status: 'running' });
    const markdown = composeCreativeAnswer(effectiveQuery);
    const verification = verifyAnswer(markdown, { hasSources: false });
    emit({ model: 'zevzenith-1.4', label: 'Creative direction', status: 'done' });
    const used: EngineModelId[] = ['zevzenith-1.4', 'zevzenith-1.2', 'zevzenus-1.0'];
    const answer = finish(markdown, [], verification, used, 'creative');
    const override = options.modelId ? selectedModelAnswer(options.modelId, effectiveQuery, answer) : null;
    return override ? { ...answer, markdown: override } : answer;
  }

  // Full research pipeline.
  emit({ model: 'zevzenith-1.0', label: 'Searching sources', status: 'running' });
  let bundle: ResearchBundle;
  try {
    bundle = await gatherResearch(effectiveQuery, {
      signal: options.signal,
      allowNetwork: options.allowNetwork,
    });
  } catch {
    bundle = emptyBundle(effectiveQuery);
  }
  emit({
    model: 'zevzenith-1.0',
    label: 'Searching sources',
    status: 'done',
    detail:
      bundle.sources.length > 0
        ? `${bundle.sources.length} sources · ${bundle.live.length} live data points`
        : 'No live sources available',
  });

  emit({ model: 'zevzenith-1.2', label: 'Compiling answer', status: 'running' });
  let markdown = '';
  if (bundle.online) {
    const composed = composeResearchAnswer(effectiveQuery, bundle, intent);
    markdown = composed.markdown;
  }
  if (!markdown.trim()) {
    if (knowledge) {
      markdown = renderKnowledge(knowledge.entry);
    } else {
      markdown = buildOfflineAnswer(effectiveQuery, intent);
    }
  }
  emit({ model: 'zevzenith-1.2', label: 'Compiling answer', status: 'done' });

  emit({ model: 'zevzenith-1.1', label: 'Verifying answer', status: 'running' });
  const verification = verifyAnswer(markdown, { hasSources: bundle.sources.length > 0 });
  emit({
    model: 'zevzenith-1.1',
    label: 'Verifying answer',
    status: 'done',
    detail: `Score ${verification.score}/100`,
  });

  const used: EngineModelId[] = bundle.online
    ? ['zevzenith-1.0', 'zevzenith-1.2', 'zevzenith-1.1', 'zevzenus-1.0']
    : ['zevzenith-1.2', 'zevzenith-1.1', 'zevzenus-1.0'];

  const answer = finish(markdown, bundle.sources, verification, used);
  const override = options.modelId ? selectedModelAnswer(options.modelId, effectiveQuery, answer) : null;
  return override ? { ...answer, markdown: override } : answer;
}

/** Streams a prepared answer with a light typing effect. */
export async function* streamAnswer(
  markdown: string,
  signal?: AbortSignal,
  delayMs = 4
): AsyncGenerator<string, void, unknown> {
  const tokens = markdown.split(/(\s+)/);
  let buffer = '';
  let count = 0;

  for (const token of tokens) {
    if (signal?.aborted) return;
    buffer += token;
    count++;
    if (count >= 6) {
      yield buffer;
      buffer = '';
      count = 0;
      if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  if (buffer) yield buffer;
}

export function engineStatus(): {
  ready: boolean;
  models: number;
  codingAgents: number;
  languages: number;
} {
  const languages = new Set(
    ENGINE_MODELS.flatMap((model) => model.languages ?? [])
  );
  return {
    ready: true,
    models: ENGINE_MODELS.length,
    codingAgents: ENGINE_MODELS.filter((model) => model.languages).length,
    languages: languages.size,
  };
}
