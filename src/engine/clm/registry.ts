/**
 * CLM Model Registry - Zevzenith 1.1
 * 
 * Hierarchy:
 * TLM (leaf): ~1-10M params each - Ultra-specialized micro-models (16 models)
 * TLM1 (branch): ~10-50M params - Router/coordinator models (6 models)
 * TLM2 (higher): ~50-100M params - Meta-controllers (3 models)
 * TLM3 (root): ~100-200M params - Orchestrator (1 model)
 * CLM-Core: ~500M-1B params - Final synthesizer (1 model)
 * 
 * Total: 27 models simulating billions of tiny models
 */

import { CLMModelSpec, CLMHierarchy, CLMLevel, CLMExecutionConfig } from './types';

// ============================================
// EXECUTION CONFIGURATION
// ============================================

export const DEFAULT_CLM_CONFIG: CLMExecutionConfig = {
  maxDepth: 4,
  maxParallelModels: 8,
  enableCache: true,
  cacheTTLMs: 5 * 60 * 1000, // 5 minutes
  enableStreaming: true,
  streamingChunkSize: 32,
  timeoutMs: 120000,
  retryPolicy: {
    maxRetries: 2,
    backoffMs: 100,
    backoffMultiplier: 2,
  },
  qualityThresholds: {
    minConfidence: 0.6,
    minCoherence: 0.7,
    minRelevance: 0.7,
  },
  enableSpeculativeExecution: true,
  enableModelFusion: false,
  enableDynamicRouting: true,
  routingStrategy: 'hybrid',
};

// ============================================
// LEAF LEVEL: TLM (16 specialized micro-models)
// In practice, these represent billions of tiny models
// ============================================

const TLM_MODELS: CLMModelSpec[] = [
  // --- Web Search & Research TLMs (3) ---
  {
    id: 'TLM-1.1',
    name: 'TLM-1.1 Web Query Parser',
    level: 'TLM',
    params: 2_000_000,
    specialization: 'Parse user query into search intents, keywords, and filters',
    routeKeywords: ['search', 'find', 'look up', 'research', 'what is', 'who is', 'where is', 'query', 'investigate'],
    capabilities: ['query_parsing', 'intent_extraction', 'keyword_generation', 'filter_generation'],
    quantization: 'q4',
    sizeMB: 8,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 512,
      temperature: 0.1,
      topP: 0.9,
      topK: 10,
    },
  },
  {
    id: 'TLM-1.2',
    name: 'TLM-1.2 Source Evaluator',
    level: 'TLM',
    params: 3_000_000,
    specialization: 'Evaluate credibility, relevance, and bias of information sources',
    routeKeywords: ['source', 'credible', 'reliable', 'verify', 'fact check', 'bias', 'authority', 'trustworthy'],
    capabilities: ['source_scoring', 'credibility_assessment', 'bias_detection', 'fact_verification'],
    quantization: 'q4',
    sizeMB: 12,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 1024,
      temperature: 0.2,
      topP: 0.9,
      topK: 20,
    },
  },
  {
    id: 'TLM-1.3',
    name: 'TLM-1.3 Fact Extractor',
    level: 'TLM',
    params: 2_500_000,
    specialization: 'Extract specific facts, numbers, dates, entities, and relationships from text',
    routeKeywords: ['extract', 'fact', 'number', 'date', 'statistic', 'price', 'entity', 'relationship', 'measurement'],
    capabilities: ['entity_extraction', 'numerical_extraction', 'date_parsing', 'relation_extraction', 'measurement_normalization'],
    quantization: 'q4',
    sizeMB: 10,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 2048,
      temperature: 0.0,
      topP: 1.0,
      topK: 1,
    },
  },

  // --- Frontend Coding TLMs (5) ---
  {
    id: 'TLM-2.1',
    name: 'TLM-2.1 HTML/CSS/Tailwind Generator',
    level: 'TLM',
    params: 4_000_000,
    specialization: 'Generate semantic HTML, modern CSS, Tailwind 4+, responsive layouts, animations',
    routeKeywords: ['html', 'css', 'tailwind', 'markup', 'style', 'layout', 'component', 'ui', 'responsive', 'animation', 'flexbox', 'grid'],
    capabilities: ['html_generation', 'css_generation', 'tailwind_classes', 'responsive_design', 'animation_css', 'accessibility_markup'],
    quantization: 'q4',
    sizeMB: 16,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 2048,
      temperature: 0.3,
      topP: 0.95,
      topK: 30,
    },
  },
  {
    id: 'TLM-2.2',
    name: 'TLM-2.2 JavaScript/TypeScript Logic',
    level: 'TLM',
    params: 5_000_000,
    specialization: 'Generate JS/TS logic, functions, algorithms, APIs, async patterns, state management',
    routeKeywords: ['javascript', 'typescript', 'function', 'algorithm', 'logic', 'api', 'async', 'await', 'promise', 'hook', 'state', 'signal'],
    capabilities: ['js_generation', 'ts_generation', 'algorithm_design', 'api_integration', 'async_patterns', 'state_management', 'reactive_programming'],
    quantization: 'q4',
    sizeMB: 20,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 4096,
      temperature: 0.2,
      topP: 0.95,
      topK: 30,
    },
  },
  {
    id: 'TLM-2.3',
    name: 'TLM-2.3 React/Vue/Svelte/Solid Components',
    level: 'TLM',
    params: 6_000_000,
    specialization: 'Generate framework components with hooks, signals, runes, stores, context, suspense',
    routeKeywords: ['react', 'vue', 'svelte', 'solid', 'component', 'hook', 'signal', 'rune', 'store', 'context', 'jsx', 'tsx', 'suspense', 'server component'],
    capabilities: ['component_generation', 'hooks', 'signals', 'runes', 'state_management', 'props_types', 'server_components', 'form_handling'],
    quantization: 'q4',
    sizeMB: 24,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 4096,
      temperature: 0.3,
      topP: 0.95,
      topK: 30,
    },
  },
  {
    id: 'TLM-2.6',
    name: 'TLM-2.6 Next.js/Remix/Astro Full-Stack',
    level: 'TLM',
    params: 6_000_000,
    specialization: 'Generate full-stack apps: App Router, Server Components, Actions, Middleware, Edge, ISR',
    routeKeywords: ['nextjs', 'next.js', 'remix', 'astro', 'app router', 'server component', 'server action', 'middleware', 'edge', 'isr', 'ssr', 'csr'],
    capabilities: ['app_router', 'server_components', 'server_actions', 'middleware', 'edge_runtime', 'isr', 'data_fetching', 'auth_integration'],
    quantization: 'q4',
    sizeMB: 24,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 4096,
      temperature: 0.3,
      topP: 0.95,
      topK: 30,
    },
  },
  {
    id: 'TLM-2.7',
    name: 'TLM-2.7 Mobile/Desktop (React Native, Tauri, Flutter, Kotlin)',
    level: 'TLM',
    params: 5_000_000,
    specialization: 'Generate cross-platform mobile/desktop: React Native, Expo, Tauri, Flutter, Kotlin Multiplatform, Compose',
    routeKeywords: ['react native', 'expo', 'tauri', 'flutter', 'kotlin', 'compose', 'mobile', 'ios', 'android', 'desktop', 'kmp', 'capacitor'],
    capabilities: ['rn_generation', 'expo_generation', 'tauri_generation', 'flutter_generation', 'kmp_generation', 'native_bridge', 'app_store'],
    quantization: 'q4',
    sizeMB: 20,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 4096,
      temperature: 0.3,
      topP: 0.95,
      topK: 30,
    },
  },

  // --- Backend Coding TLMs (3) ---
  {
    id: 'TLM-2.4',
    name: 'TLM-2.4 Python Backend/Data (FastAPI, Django, Pandas, Polars)',
    level: 'TLM',
    params: 5_000_000,
    specialization: 'Generate Python: FastAPI, Django, Flask, data processing (pandas, polars), SQLAlchemy, Pydantic, async',
    routeKeywords: ['python', 'fastapi', 'django', 'flask', 'pandas', 'polars', 'numpy', 'sql', 'database', 'pydantic', 'sqlalchemy', 'asyncio'],
    capabilities: ['python_generation', 'api_design', 'data_processing', 'orm_models', 'async_patterns', 'validation', 'testing'],
    quantization: 'q4',
    sizeMB: 20,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 4096,
      temperature: 0.2,
      topP: 0.95,
      topK: 30,
    },
  },
  {
    id: 'TLM-2.5',
    name: 'TLM-2.5 Systems Languages (Rust, Go, C++, Zig)',
    level: 'TLM',
    params: 6_000_000,
    specialization: 'Generate Rust, Go, C++, Zig for performance-critical code, CLI tools, WASM',
    routeKeywords: ['rust', 'go', 'golang', 'cpp', 'c++', 'zig', 'systems', 'performance', 'memory', 'wasm', 'cli', 'embedded'],
    capabilities: ['rust_generation', 'go_generation', 'cpp_generation', 'zig_generation', 'memory_management', 'concurrency', 'ffi', 'wasm'],
    quantization: 'q4',
    sizeMB: 24,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 4096,
      temperature: 0.2,
      topP: 0.95,
      topK: 30,
    },
  },
  {
    id: 'TLM-2.8',
    name: 'TLM-2.8 DevOps/Infrastructure (Docker, K8s, Terraform, CI/CD)',
    level: 'TLM',
    params: 4_000_000,
    specialization: 'Generate Dockerfiles, Kubernetes manifests, Terraform, Helm, GitHub Actions, GitLab CI, monitoring configs',
    routeKeywords: ['docker', 'kubernetes', 'k8s', 'terraform', 'helm', 'ci/cd', 'github actions', 'gitlab ci', 'prometheus', 'grafana', 'ansible', 'pulumi'],
    capabilities: ['dockerfile_generation', 'k8s_manifests', 'terraform_modules', 'helm_charts', 'ci_cd_pipelines', 'monitoring_config', 'gitops'],
    quantization: 'q4',
    sizeMB: 16,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 4096,
      temperature: 0.1,
      topP: 0.9,
      topK: 20,
    },
  },

  // --- Writing & Communication TLMs (3) ---
  {
    id: 'TLM-3.1',
    name: 'TLM-3.1 Professional/Business Writer',
    level: 'TLM',
    params: 3_000_000,
    specialization: 'Write professional emails, business communications, proposals, memos, reports, executive summaries',
    routeKeywords: ['email', 'business', 'professional', 'formal', 'proposal', 'cover letter', 'memo', 'report', 'executive summary', 'rfp'],
    capabilities: ['email_writing', 'business_tone', 'formatting', 'persuasion', 'executive_summary', 'proposal_structure'],
    quantization: 'q4',
    sizeMB: 12,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 2048,
      temperature: 0.4,
      topP: 0.95,
      topK: 40,
    },
  },
  {
    id: 'TLM-3.2',
    name: 'TLM-3.2 Creative Writer',
    level: 'TLM',
    params: 4_000_000,
    specialization: 'Creative writing: stories, poems, marketing copy, blog posts, social media, speeches, scripts, worldbuilding',
    routeKeywords: ['story', 'creative', 'poem', 'marketing', 'copy', 'blog', 'article', 'script', 'speech', 'worldbuilding', 'character', 'dialogue', 'fiction'],
    capabilities: ['creative_writing', 'storytelling', 'marketing_copy', 'blog_writing', 'scriptwriting', 'character_development', 'dialogue', 'worldbuilding'],
    quantization: 'q4',
    sizeMB: 16,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 4096,
      temperature: 0.7,
      topP: 0.95,
      topK: 50,
    },
  },
  {
    id: 'TLM-3.3',
    name: 'TLM-3.3 Technical Writer',
    level: 'TLM',
    params: 3_500_000,
    specialization: 'Documentation, READMEs, API docs, tutorials, runbooks, architecture decision records, changelogs',
    routeKeywords: ['documentation', 'readme', 'docs', 'tutorial', 'guide', 'api docs', 'manual', 'runbook', 'adr', 'changelog', 'specification'],
    capabilities: ['technical_writing', 'documentation_structure', 'code_examples', 'clarity', 'api_documentation', 'tutorial_design', 'adr_writing'],
    quantization: 'q4',
    sizeMB: 14,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 4096,
      temperature: 0.2,
      topP: 0.95,
      topK: 30,
    },
  },

  // --- Analysis & Reasoning TLMs (2) ---
  {
    id: 'TLM-4.1',
    name: 'TLM-4.1 Math/Calculator/Statistics',
    level: 'TLM',
    params: 2_000_000,
    specialization: 'Mathematical computation, unit conversion, formulas, statistics, probability, linear algebra',
    routeKeywords: ['calculate', 'math', 'convert', 'formula', 'equation', 'solve', 'statistics', 'probability', 'regression', 'matrix', 'derivative', 'integral'],
    capabilities: ['arithmetic', 'unit_conversion', 'algebra', 'statistics', 'probability', 'calculus', 'linear_algebra', 'optimization'],
    quantization: 'q4',
    sizeMB: 8,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 1024,
      temperature: 0.0,
      topP: 1.0,
      topK: 1,
    },
  },
  {
    id: 'TLM-4.2',
    name: 'TLM-4.2 Logical Reasoner',
    level: 'TLM',
    params: 4_000_000,
    specialization: 'Logical deduction, syllogisms, critical thinking, formal logic, proof verification, argument analysis',
    routeKeywords: ['reason', 'logic', 'deduce', 'infer', 'conclude', 'argument', 'syllogism', 'proof', 'premise', 'conclusion', 'fallacy', 'validity'],
    capabilities: ['logical_deduction', 'syllogism', 'critical_thinking', 'fallacy_detection', 'proof_verification', 'argument_mapping', 'formal_logic'],
    quantization: 'q4',
    sizeMB: 16,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 2048,
      temperature: 0.1,
      topP: 0.9,
      topK: 10,
    },
  },

  // --- General & Utility TLMs (3) ---
  {
    id: 'TLM-5.1',
    name: 'TLM-5.1 Greeting/Social/Conversational',
    level: 'TLM',
    params: 1_000_000,
    specialization: 'Handle greetings, small talk, social niceties, conversation flow, empathy simulation',
    routeKeywords: ['hello', 'hi', 'hey', 'thanks', 'thank you', 'bye', 'goodbye', 'how are you', 'good morning', 'good evening', 'nice to meet'],
    capabilities: ['greeting', 'social_response', 'conversation_flow', 'empathy_simulation', 'rapport_building'],
    quantization: 'q4',
    sizeMB: 4,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 512,
      temperature: 0.5,
      topP: 0.95,
      topK: 40,
    },
  },
  {
    id: 'TLM-5.2',
    name: 'TLM-5.2 Definition/Explainer/Teacher',
    level: 'TLM',
    params: 3_000_000,
    specialization: 'Define terms, explain concepts simply, create analogies, teach at multiple levels (ELI5 to expert)',
    routeKeywords: ['define', 'what is', 'explain', 'meaning', 'definition', 'concept', 'eli5', 'analogy', 'teach', 'learn', 'understand'],
    capabilities: ['definition', 'explanation', 'simplification', 'examples', 'analogy_generation', 'multi_level_teaching', 'concept_mapping'],
    quantization: 'q4',
    sizeMB: 12,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 2048,
      temperature: 0.3,
      topP: 0.95,
      topK: 30,
    },
  },
  {
    id: 'TLM-5.3',
    name: 'TLM-5.3 How-to/Instructional/Procedural',
    level: 'TLM',
    params: 3_500_000,
    specialization: 'Step-by-step instructions, tutorials, procedures, troubleshooting guides, best practices, checklists',
    routeKeywords: ['how to', 'how do i', 'steps', 'tutorial', 'guide', 'instructions', 'procedure', 'walkthrough', 'checklist', 'troubleshoot'],
    capabilities: ['step_by_step', 'procedure_writing', 'troubleshooting', 'best_practices', 'checklist_creation', 'validation_design'],
    quantization: 'q4',
    sizeMB: 14,
    maxDepth: 0,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 4096,
      temperature: 0.2,
      topP: 0.95,
      topK: 30,
    },
  },
];

// ============================================
// BRANCH LEVEL: TLM1 (6 Router/Coordinators)
// ============================================

const TLM1_MODELS: CLMModelSpec[] = [
  {
    id: 'TLM1-1',
    name: 'TLM1-1 Research Coordinator',
    level: 'TLM1',
    params: 25_000_000,
    specialization: 'Coordinate web research pipeline: parse → search → evaluate → extract → synthesize → cite',
    children: ['TLM-1.1', 'TLM-1.2', 'TLM-1.3'],
    parent: 'TLM3-1',
    routeKeywords: ['research', 'search', 'find', 'investigate', 'look up', 'sources', 'literature review', 'fact check'],
    capabilities: ['task_decomposition', 'parallel_coordination', 'result_synthesis', 'quality_control', 'citation_management', 'gap_analysis'],
    quantization: 'q4',
    sizeMB: 100,
    maxDepth: 1,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 3,
      maxSequenceLength: 4096,
      temperature: 0.2,
      topP: 0.9,
      topK: 20,
    },
  },
  {
    id: 'TLM1-2',
    name: 'TLM1-2 Frontend Code Coordinator',
    level: 'TLM1',
    params: 30_000_000,
    specialization: 'Coordinate frontend development: HTML/CSS → JS/TS → Framework → Integration → Testing → Build',
    children: ['TLM-2.1', 'TLM-2.2', 'TLM-2.3', 'TLM-2.6', 'TLM-2.7'],
    parent: 'TLM3-1',
    routeKeywords: ['frontend', 'ui', 'component', 'react', 'vue', 'svelte', 'solid', 'html', 'css', 'tailwind', 'nextjs', 'remix', 'astro', 'mobile', 'tauri'],
    capabilities: ['architecture_design', 'component_composition', 'state_architecture', 'styling_coordination', 'performance_optimization', 'accessibility_enforcement', 'testing_strategy', 'build_optimization'],
    quantization: 'q4',
    sizeMB: 120,
    maxDepth: 1,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 5,
      maxSequenceLength: 8192,
      temperature: 0.2,
      topP: 0.9,
      topK: 20,
    },
  },
  {
    id: 'TLM1-3',
    name: 'TLM1-3 Backend Code Coordinator',
    level: 'TLM1',
    params: 30_000_000,
    specialization: 'Coordinate backend development: API → Database → Auth → Messaging → Deployment → Observability',
    children: ['TLM-2.4', 'TLM-2.5', 'TLM-2.8'],
    parent: 'TLM3-1',
    routeKeywords: ['backend', 'api', 'server', 'database', 'python', 'rust', 'go', 'deployment', 'docker', 'kubernetes', 'terraform', 'microservice', 'grpc', 'graphql'],
    capabilities: ['api_design', 'database_schema', 'auth_architecture', 'deployment_config', 'messaging_patterns', 'observability_setup', 'security_hardening', 'scaling_strategy'],
    quantization: 'q4',
    sizeMB: 120,
    maxDepth: 1,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 3,
      maxSequenceLength: 8192,
      temperature: 0.2,
      topP: 0.9,
      topK: 20,
    },
  },
  {
    id: 'TLM1-4',
    name: 'TLM1-4 Writing Coordinator',
    level: 'TLM1',
    params: 20_000_000,
    specialization: 'Coordinate writing pipeline: outline → research → draft → refine → format → verify → polish',
    children: ['TLM-3.1', 'TLM-3.2', 'TLM-3.3'],
    parent: 'TLM3-1',
    routeKeywords: ['write', 'email', 'document', 'article', 'blog', 'copy', 'documentation', 'proposal', 'story', 'creative', 'technical'],
    capabilities: ['outline_generation', 'tone_consistency', 'structure_enforcement', 'editing', 'fact_checking_integration', 'style_guide_adherence', 'audience_adaptation'],
    quantization: 'q4',
    sizeMB: 80,
    maxDepth: 1,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 3,
      maxSequenceLength: 8192,
      temperature: 0.3,
      topP: 0.9,
      topK: 20,
    },
  },
  {
    id: 'TLM1-5',
    name: 'TLM1-5 Analysis Coordinator',
    level: 'TLM1',
    params: 20_000_000,
    specialization: 'Coordinate analysis: problem decomposition → math/logic → verification → cross-check → conclusion → uncertainty quantification',
    children: ['TLM-4.1', 'TLM-4.2'],
    parent: 'TLM3-1',
    routeKeywords: ['analyze', 'calculate', 'reason', 'solve', 'prove', 'verify', 'statistics', 'probability', 'optimization', 'model'],
    capabilities: ['problem_decomposition', 'verification', 'cross_check', 'conclusion_synthesis', 'uncertainty_quantification', 'sensitivity_analysis', 'assumption_validation'],
    quantization: 'q4',
    sizeMB: 80,
    maxDepth: 1,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 2,
      maxSequenceLength: 4096,
      temperature: 0.1,
      topP: 0.9,
      topK: 10,
    },
  },
  {
    id: 'TLM1-6',
    name: 'TLM1-6 General Assistant Coordinator',
    level: 'TLM1',
    params: 15_000_000,
    specialization: 'Handle general queries: intent classification → simple routing → fallback handling → conversation flow → context management',
    children: ['TLM-5.1', 'TLM-5.2', 'TLM-5.3'],
    parent: 'TLM3-1',
    routeKeywords: ['hello', 'hi', 'define', 'explain', 'how to', 'what is', 'help', 'assist', 'question', 'chat', 'conversation'],
    capabilities: ['intent_classification', 'simple_routing', 'fallback_handling', 'conversation_flow', 'context_management', 'clarification', 'escalation'],
    quantization: 'q4',
    sizeMB: 60,
    maxDepth: 1,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 3,
      maxSequenceLength: 2048,
      temperature: 0.4,
      topP: 0.95,
      topK: 30,
    },
  },
];

// ============================================
// HIGHER BRANCH: TLM2 (3 Meta-Controllers)
// ============================================

const TLM2_MODELS: CLMModelSpec[] = [
  {
    id: 'TLM2-1',
    name: 'TLM2-1 Technical Domain Controller',
    level: 'TLM2',
    params: 75_000_000,
    specialization: 'Route technical tasks across domains: research ↔ frontend ↔ backend ↔ analysis ↔ devops ↔ mobile',
    children: ['TLM1-1', 'TLM1-2', 'TLM1-3', 'TLM1-5'],
    parent: 'TLM3-1',
    routeKeywords: ['code', 'program', 'build', 'develop', 'engineer', 'architecture', 'technical', 'software', 'system', 'platform', 'infrastructure'],
    capabilities: ['domain_routing', 'cross_domain_coordination', 'technical_planning', 'integration_design', 'dependency_management', 'migration_strategy', 'refactoring_orchestration'],
    quantization: 'q4',
    sizeMB: 300,
    maxDepth: 2,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 4,
      maxSequenceLength: 16384,
      temperature: 0.2,
      topP: 0.9,
      topK: 20,
    },
  },
  {
    id: 'TLM2-2',
    name: 'TLM2-2 Communication Domain Controller',
    level: 'TLM2',
    params: 50_000_000,
    specialization: 'Route communication tasks: writing ↔ social ↔ explanation ↔ teaching ↔ translation ↔ localization',
    children: ['TLM1-4', 'TLM1-6'],
    parent: 'TLM3-1',
    routeKeywords: ['write', 'explain', 'communicate', 'document', 'email', 'chat', 'social', 'teach', 'translate', 'localize', 'present'],
    capabilities: ['tone_management', 'audience_adaptation', 'clarity_optimization', 'format_selection', 'multilingual_coordination', 'style_consistency', 'persuasion_calibration'],
    quantization: 'q4',
    sizeMB: 200,
    maxDepth: 2,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 2,
      maxSequenceLength: 16384,
      temperature: 0.3,
      topP: 0.9,
      topK: 20,
    },
  },
  {
    id: 'TLM2-3',
    name: 'TLM2-3 Meta-Reasoning Controller',
    level: 'TLM2',
    params: 80_000_000,
    specialization: 'High-level reasoning: strategy → decomposition → verification → synthesis → meta-cognition → self-correction',
    children: ['TLM1-1', 'TLM1-5', 'TLM1-6'],
    parent: 'TLM3-1',
    routeKeywords: ['think', 'reason', 'plan', 'strategy', 'analyze', 'evaluate', 'decide', 'meta', 'reflect', 'critique', 'improve'],
    capabilities: ['strategic_planning', 'multi_step_reasoning', 'uncertainty_handling', 'meta_cognition', 'self_correction', 'hypothesis_generation', 'counterfactual_reasoning', 'decision_theory'],
    quantization: 'q4',
    sizeMB: 320,
    maxDepth: 2,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 3,
      maxSequenceLength: 16384,
      temperature: 0.1,
      topP: 0.9,
      topK: 10,
    },
  },
];

// ============================================
// ROOT LEVEL: TLM3 (1 Master Orchestrator)
// ============================================

const TLM3_MODELS: CLMModelSpec[] = [
  {
    id: 'TLM3-1',
    name: 'TLM3-1 Master Orchestrator',
    level: 'TLM3',
    params: 150_000_000,
    specialization: 'Top-level orchestration: understand → plan → delegate → monitor → synthesize → verify → refine',
    children: ['TLM2-1', 'TLM2-2', 'TLM2-3'],
    routeKeywords: [], // Handles everything - root router
    capabilities: [
      'intent_understanding',
      'task_decomposition',
      'model_selection',
      'parallel_orchestration',
      'result_synthesis',
      'quality_verification',
      'error_recovery',
      'context_management',
      'resource_allocation',
      'priority_management',
      'streaming_coordination',
      'speculative_execution',
      'dynamic_routing',
      'feedback_integration',
    ],
    quantization: 'q4',
    sizeMB: 600,
    maxDepth: 3,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 3,
      maxSequenceLength: 32768,
      temperature: 0.2,
      topP: 0.9,
      topK: 20,
    },
  },
];

// ============================================
// CORE LEVEL: CLM-Core (1 Final Synthesizer)
// ============================================

const CLM_CORE_MODELS: CLMModelSpec[] = [
  {
    id: 'CLM-Core',
    name: 'CLM-Core Final Synthesizer',
    level: 'CLM-Core',
    params: 800_000_000,
    specialization: 'Final synthesis: combine all sub-results into coherent, polished, cited, formatted, complete output',
    children: ['TLM3-1'],
    routeKeywords: [],
    capabilities: [
      'multi_source_synthesis',
      'coherence_enforcement',
      'style_unification',
      'citation_management',
      'final_polish',
      'quality_assurance',
      'formatting',
      'completeness_check',
      'contradiction_resolution',
      'gap_filling',
      'tone_harmonization',
      'structure_optimization',
      'accessibility_enhancement',
      'internationalization_prep',
    ],
    quantization: 'q4',
    sizeMB: 3200,
    maxDepth: 4,
    runtime: {
      backend: 'webgpu',
      devicePreference: 'auto',
      batchSize: 1,
      maxSequenceLength: 65536,
      temperature: 0.3,
      topP: 0.95,
      topK: 40,
    },
  },
];

// ============================================
// COMPLETE REGISTRY
// ============================================

export const ALL_CLM_MODELS: CLMModelSpec[] = [
  ...TLM_MODELS,
  ...TLM1_MODELS,
  ...TLM2_MODELS,
  ...TLM3_MODELS,
  ...CLM_CORE_MODELS,
];

// Build hierarchy lookup
export function buildCLMHierarchy(): CLMHierarchy {
  const models = new Map<string, CLMModelSpec>();
  const routes = new Map<string, string[]>();
  const keywords = new Map<string, string[]>();
  const routingCache = new Map<string, CLMRouteDecision>();
  const performanceIndex = new Map<string, number>();

  for (const model of ALL_CLM_MODELS) {
    models.set(model.id, model);
    if (model.children && model.children.length > 0) {
      routes.set(model.id, model.children);
    }
    for (const keyword of model.routeKeywords) {
      const existing = keywords.get(keyword) || [];
      existing.push(model.id);
      keywords.set(keyword, existing);
    }
    // Initialize performance index
    const perf = model.performance?.tokensPerSecond || (model.params / 100000);
    performanceIndex.set(model.id, perf);
  }

  return {
    root: 'CLM-Core',
    models,
    routes,
    keywords,
    routingCache,
    performanceIndex,
  };
}

export const CLM_HIERARCHY = buildCLMHierarchy();

// Helper functions
export function getModelById(id: string): CLMModelSpec | undefined {
  return CLM_HIERARCHY.models.get(id);
}

export function getModelsByLevel(level: CLMLevel): CLMModelSpec[] {
  return ALL_CLM_MODELS.filter(m => m.level === level);
}

export function getChildren(parentId: string): CLMModelSpec[] {
  const childIds = CLM_HIERARCHY.routes.get(parentId) || [];
  return childIds.map(id => CLM_HIERARCHY.models.get(id)!).filter(Boolean);
}

export function getModelsByKeyword(keyword: string): CLMModelSpec[] {
  const ids = CLM_HIERARCHY.keywords.get(keyword.toLowerCase()) || [];
  return ids.map(id => CLM_HIERARCHY.models.get(id)!).filter(Boolean);
}

export function getTotalParams(): number {
  return ALL_CLM_MODELS.reduce((sum, m) => sum + m.params, 0);
}

export function getTotalSizeMB(): number {
  return ALL_CLM_MODELS.reduce((sum, m) => sum + m.sizeMB, 0);
}

export function getLeafModels(): CLMModelSpec[] {
  return ALL_CLM_MODELS.filter(m => m.level === 'TLM');
}

export function getRouterModels(): CLMModelSpec[] {
  return ALL_CLM_MODELS.filter(m => m.level !== 'TLM' && m.level !== 'CLM-Core');
}

// Enhanced routing with semantic similarity
export function findBestModels(
  prompt: string,
  options: {
    maxModels?: number;
    minConfidence?: number;
    levels?: CLMLevel[];
    excludeModels?: string[];
  } = {}
): Array<{ model: CLMModelSpec; score: number; matchedKeywords: string[] }> {
  const {
    maxModels = 5,
    minConfidence = 0.3,
    levels,
    excludeModels = [],
  } = options;

  const lowerPrompt = prompt.toLowerCase();
  const promptWords = new Set(lowerPrompt.split(/\s+/).filter(w => w.length > 2));
  
  const scoredModels: Array<{ model: CLMModelSpec; score: number; matchedKeywords: string[] }> = [];

  for (const model of ALL_CLM_MODELS) {
    if (excludeModels.includes(model.id)) continue;
    if (levels && !levels.includes(model.level)) continue;

    const matchedKeywords: string[] = [];
    let keywordScore = 0;

    // Check route keywords
    for (const keyword of model.routeKeywords) {
      if (lowerPrompt.includes(keyword.toLowerCase())) {
        matchedKeywords.push(keyword);
        keywordScore += keyword.length > 5 ? 2 : 1; // Longer keywords = more specific
      }
    }

    // Check capability keywords
    for (const capability of model.capabilities) {
      const capWords = capability.split('_');
      for (const w of capWords) {
        if (promptWords.has(w) && w.length > 3) {
          matchedKeywords.push(capability);
          keywordScore += 1.5;
        }
      }
    }

    // Check specialization overlap
    const specWords = model.specialization.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    for (const w of specWords) {
      if (promptWords.has(w)) {
        keywordScore += 1;
      }
    }

    // Normalize by model complexity (prefer simpler models for simple tasks)
    const complexityFactor = Math.log10(model.params / 1_000_000 + 1);
    const normalizedScore = keywordScore / (1 + complexityFactor * 0.1);

    if (normalizedScore >= minConfidence) {
      scoredModels.push({ model, score: normalizedScore, matchedKeywords });
    }
  }

  // Sort by score descending
  scoredModels.sort((a, b) => b.score - a.score);
  return scoredModels.slice(0, maxModels);
}

// Stats
export const CLM_STATS = {
  totalModels: ALL_CLM_MODELS.length,
  totalParams: getTotalParams(),
  totalSizeMB: getTotalSizeMB(),
  tlmCount: getLeafModels().length,
  tlm1Count: getModelsByLevel('TLM1').length,
  tlm2Count: getModelsByLevel('TLM2').length,
  tlm3Count: getModelsByLevel('TLM3').length,
  coreCount: getModelsByLevel('CLM-Core').length,
  // New: capability coverage
  totalCapabilities: [...new Set(ALL_CLM_MODELS.flatMap(m => m.capabilities))].length,
  totalKeywords: [...new Set(ALL_CLM_MODELS.flatMap(m => m.routeKeywords))].length,
};

console.log('[CLM Registry] Initialized:', CLM_STATS);
console.log('[CLM Registry] Total params:', (CLM_STATS.totalParams / 1e9).toFixed(2), 'B');
console.log('[CLM Registry] Total size:', (CLM_STATS.totalSizeMB / 1024).toFixed(2), 'GB');