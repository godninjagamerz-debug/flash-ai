import type {
  BuiltSite,
  EngineModelId,
  GeneratedFile,
  ResearchBundle,
  SitePlan,
  StageListener,
} from './types';
import { gatherResearch } from './research';
import { buildSitePlan, directCreatively } from './creative';
import { buildPreviewHtml, generateWebFiles } from './codeAgents';
import { verifyFiles } from './verify';
import { concludeBuild } from './conclude';
import { escapeHtml, keywords, titleCase } from './text';

export interface BuildOptions {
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

export function planToMarkdown(plan: SitePlan): string {
  return [
    `## ${plan.brandName}`,
    '',
    `**${plan.tagline}**`,
    '',
    `- **Type:** ${titleCase(plan.siteType)}`,
    `- **Mood:** ${plan.mood}`,
    `- **Audience:** ${plan.audience}`,
    `- **Palette:** ${plan.palette.primary} · ${plan.palette.secondary} · ${plan.palette.accent}`,
    `- **Keywords:** ${plan.keywords.join(', ') || '—'}`,
    '',
    '### Sections',
    ...plan.sections.map((section) => `- **${section.label}** — ${section.heading}`),
    '',
    '### Research basis',
    plan.researchSummary
      ? plan.researchSummary
      : 'No live sources were reachable; the brief was generated from the prompt.',
    '',
    plan.sources.length > 0
      ? `Sources: ${plan.sources.map((source) => `[${source.title}](${source.url})`).join(' · ')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function filesToHtmlDocument(files: GeneratedFile[], title: string): string {
  const rows = files
    .map(
      (file) =>
        `<tr><td>${escapeHtml(file.path)}</td><td>${escapeHtml(file.language)}</td><td>${escapeHtml(
          file.agent
        )}</td><td>${file.content.split('\n').length}</td></tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
body{font-family:ui-sans-serif,system-ui,sans-serif;margin:2rem;color:#111}
h1{font-size:1.4rem}
table{border-collapse:collapse;width:100%;font-size:.85rem}
th,td{text-align:left;padding:.5rem .75rem;border-bottom:1px solid #e5e7eb}
th{background:#f9fafb}
code{background:#f3f4f6;padding:.1rem .35rem;border-radius:4px}
</style></head>
<body><h1>${escapeHtml(title)}</h1>
<p>${files.length} files generated.</p>
<table><thead><tr><th>File</th><th>Language</th><th>Agent</th><th>Lines</th></tr></thead><tbody>${rows}</tbody></table>
</body></html>`;
}

/**
 * The full Web Builder pipeline, exactly as specified:
 * 1.0 → 1.2 → 1.4 → coding agents → 1.1 → Zevzenus 1.0.
 */
export async function buildWebsite(prompt: string, options: BuildOptions = {}): Promise<BuiltSite> {
  const startTime = Date.now();
  const emit: StageListener = (stage) => options.onStage?.(stage);
  const modelsUsed: EngineModelId[] = [];

  const markRunning = (model: EngineModelId, label: string) => {
    emit({ model, label, status: 'running' });
    if (!modelsUsed.includes(model)) modelsUsed.push(model);
  };
  const markDone = (model: EngineModelId, label: string, detail?: string) => {
    emit({ model, label, status: 'done', detail });
  };

  // 1. Zevzenith 1.0 — research
  markRunning('zevzenith-1.0', 'Researching the topic');
  let research: ResearchBundle;
  try {
    research = await gatherResearch(prompt, {
      signal: options.signal,
      allowNetwork: options.allowNetwork,
    });
  } catch {
    research = emptyBundle(prompt);
  }
  markDone(
    'zevzenith-1.0',
    'Researching the topic',
    research.sources.length > 0
      ? `${research.sources.length} sources collected`
      : 'No live sources — using local reasoning'
  );

  // 2. Zevzenith 1.1 — compile the brief
  markRunning('zevzenith-1.2', 'Compiling the brief');
  const brief = {
    topic: titleCase(keywords(prompt, 4).join(' ') || prompt),
    summary: research.summary,
    facts: research.facts.slice(0, 6),
  };
  await new Promise((resolve) => setTimeout(resolve, 120));
  markDone(
    'zevzenith-1.2',
    'Compiling the brief',
    brief.facts.length > 0 ? `${brief.facts.length} key facts extracted` : 'Brief compiled'
  );

  // 3. Zevzenith 1.4 — creative direction
  markRunning('zevzenith-1.4', 'Creative direction (temperature 2.0)');
  const direction = directCreatively(prompt, research);
  const plan = buildSitePlan(prompt, research, direction);
  await new Promise((resolve) => setTimeout(resolve, 120));
  markDone('zevzenith-1.4', 'Creative direction (temperature 2.0)', `${plan.brandName} · ${plan.sections.length} sections`);

  // 4-7. Coding agents
  markRunning('zevzenith-1.3', 'Writing frontend');
  markRunning('zevzenith-1.5', 'Writing backend');
  markRunning('zevzenus-1.1', 'Writing core utilities');
  markRunning('zevzenus-1.2', 'Writing platform config');

  const allFiles = generateWebFiles(plan);
  const frontend = allFiles.filter((file) => file.agent === 'zevzenith-1.3');
  const backend = allFiles.filter((file) => file.agent === 'zevzenith-1.5');
  const core = allFiles.filter((file) => file.agent === 'zevzenus-1.1');
  const systems = allFiles.filter((file) => file.agent === 'zevzenus-1.2');

  markDone('zevzenith-1.3', 'Writing frontend', `${frontend.length} files`);
  markDone('zevzenith-1.5', 'Writing backend', `${backend.length} files`);
  markDone('zevzenus-1.1', 'Writing core utilities', `${core.length} files`);
  markDone('zevzenus-1.2', 'Writing platform config', `${systems.length} files`);

  // 8. Zevzenith 1.1 — verification
  markRunning('zevzenith-1.1', 'Verifying the build');
  const verification = verifyFiles(allFiles);
  await new Promise((resolve) => setTimeout(resolve, 120));
  markDone(
    'zevzenith-1.1',
    'Verifying the build',
    `Score ${verification.score}/100 · ${verification.issues.length} issue(s)`
  );

  const previewHtml = buildPreviewHtml(allFiles);
  const durationMs = Date.now() - startTime;

  // 9. Zevzenus 1.0 — conclusion
  markRunning('zevzenus-1.0', 'Writing the conclusion');
  const conclusion = concludeBuild(plan, allFiles, verification, durationMs);
  markDone('zevzenus-1.0', 'Writing the conclusion', `${allFiles.length} files delivered`);

  return {
    plan,
    files: allFiles,
    previewHtml,
    verification,
    conclusion,
    modelsUsed,
    durationMs,
  };
}
