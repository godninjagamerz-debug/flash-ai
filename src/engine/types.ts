/**
 * Zevronat Engine — shared types.
 *
 * Every model in this engine runs 100% inside the user's browser using
 * TypeScript, the DOM and public CORS-enabled APIs. No GPU, no server,
 * no downloaded weights and no paid API key are required.
 */

export type EngineModelId =
  | 'krypton-1.1'
  | 'zevzenith-1.0'
  | 'zevzenith-1.1'
  | 'zevzenith-1.2'
  | 'zevzenith-1.3'
  | 'zevzenith-1.4'
  | 'zevzenith-1.5'
  | 'zevzenus-1.0'
  | 'zevzenus-1.1'
  | 'zevzenus-1.2';

export type ModelFamily = 'zevzenith' | 'zevzenus';

export type ModelRole =
  | 'research'
  | 'verification'
  | 'synthesis'
  | 'frontend'
  | 'creativity'
  | 'backend'
  | 'conclusion'
  | 'core-languages'
  | 'systems-languages';

export interface EngineModel {
  id: EngineModelId;
  name: string;
  family: ModelFamily;
  role: ModelRole;
  icon: string;
  temperature: number;
  tagline: string;
  description: string;
  strengths: string[];
  /** Programming languages owned by coding agents. */
  languages?: string[];
  frameworks?: string[];
  /** Tailwind-ish accent used by the UI. */
  accent: string;
}

export interface Source {
  title: string;
  url: string;
  snippet: string;
  domain: string;
  provider: string;
  relevance: number;
}

export interface ResearchExtract {
  title: string;
  url: string;
  extract: string;
  provider: string;
}

export interface LiveFact {
  label: string;
  value: string;
  detail?: string;
  source?: string;
}

export interface ResearchBundle {
  query: string;
  normalizedQuery: string;
  summary: string;
  extracts: ResearchExtract[];
  sources: Source[];
  facts: string[];
  entities: string[];
  live: LiveFact[];
  fetchedAt: number;
  online: boolean;
  providers: string[];
}

export type VerificationSeverity = 'info' | 'warning' | 'error';

export interface VerificationIssue {
  severity: VerificationSeverity;
  type:
    | 'citation'
    | 'consistency'
    | 'coverage'
    | 'safety'
    | 'code'
    | 'structure';
  message: string;
  assignedTo: EngineModelId;
  autoFixed: boolean;
}

export interface VerificationReport {
  score: number;
  issues: VerificationIssue[];
  notes: string[];
  passed: boolean;
}

export interface PipelineStage {
  model: EngineModelId;
  label: string;
  status: 'pending' | 'running' | 'done' | 'skipped' | 'error';
  detail?: string;
  startedAt?: number;
  finishedAt?: number;
}

export type StageListener = (stage: PipelineStage) => void;

export interface ChatAnswer {
  markdown: string;
  sources: Source[];
  modelsUsed: EngineModelId[];
  verification: VerificationReport;
  intent: AnswerIntent;
  durationMs: number;
}

export type AnswerIntent =
  | 'greeting'
  | 'identity'
  | 'math'
  | 'conversion'
  | 'live-data'
  | 'code'
  | 'creative'
  | 'research'
  | 'howto'
  | 'comparison'
  | 'opinion'
  | 'web-build';

export interface GeneratedFile {
  path: string;
  language: string;
  content: string;
  agent: EngineModelId;
}

export interface SitePlan {
  prompt: string;
  siteType: string;
  brandName: string;
  tagline: string;
  audience: string;
  mood: string;
  palette: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    muted: string;
  };
  sections: Array<{ id: string; label: string; heading: string; body: string }>;
  features: Array<{ icon: string; title: string; body: string }>;
  keywords: string[];
  sources: Source[];
  researchSummary: string;
}

export interface BuiltSite {
  plan: SitePlan;
  files: GeneratedFile[];
  previewHtml: string;
  verification: VerificationReport;
  conclusion: string;
  modelsUsed: EngineModelId[];
  durationMs: number;
}
