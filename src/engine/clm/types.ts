/**
 * CLM Type Definitions - Zevzenith 1.1
 * Core types for the hierarchical model architecture
 */

export type CLMLevel = 'TLM' | 'TLM1' | 'TLM2' | 'TLM3' | 'CLM-Core';

export interface CLMModelSpec {
  id: string;
  name: string;
  level: CLMLevel;
  params: number;
  specialization: string;
  routeKeywords: string[];
  capabilities: string[];
  quantization: 'q4' | 'q8' | 'fp16' | 'fp32' | 'bf16';
  sizeMB: number;
  maxDepth: number;
  children?: string[];
  parent?: string;
  // New: runtime configuration
  runtime?: {
    backend: 'webgpu' | 'wasm' | 'onnx' | 'native';
    devicePreference: 'gpu' | 'cpu' | 'auto';
    batchSize: number;
    maxSequenceLength: number;
    temperature: number;
    topP: number;
    topK: number;
  };
  // New: performance metrics
  performance?: {
    avgLatencyMs: number;
    tokensPerSecond: number;
    memoryUsageMB: number;
    accuracyScore: number;
  };
}

export interface CLMTask {
  id: string;
  prompt: string;
  assignedModels: string[];
  status: 'pending' | 'routing' | 'executing' | 'synthesizing' | 'complete' | 'error';
  results: Map<string, CLMResult>;
  depth: number;
  parentTaskId?: string;
  metadata?: Record<string, any>;
  // New: execution control
  priority?: 'low' | 'normal' | 'high' | 'critical';
  timeoutMs?: number;
  retryCount?: number;
  maxRetries?: number;
}

export interface CLMResult {
  modelId: string;
  output: string;
  confidence: number;
  tokensUsed: number;
  latencyMs: number;
  delegatedTo?: string[];
  // New: detailed metrics
  metrics?: {
    inputTokens: number;
    outputTokens: number;
    cacheHit: boolean;
    modelLoadTimeMs: number;
    inferenceTimeMs: number;
    memoryPeakMB: number;
  };
  // New: quality signals
  quality?: {
    coherenceScore: number;
    relevanceScore: number;
    factualityScore: number;
    safetyScore: number;
  };
  // New: execution trace
  trace?: CLMTraceEvent[];
}

export interface CLMTraceEvent {
  timestamp: number;
  event: 'model_load' | 'inference_start' | 'inference_end' | 'delegate' | 'synthesize' | 'cache_hit' | 'cache_miss' | 'error';
  modelId?: string;
  data?: Record<string, any>;
  durationMs?: number;
}

export interface CLMRouteDecision {
  modelId: string;
  decision: 'delegate' | 'execute' | 'synthesize' | 'fallback';
  reason: string;
  subTasks?: Array<{
    prompt: string;
    targetModelId: string;
    priority: number;
    dependencies?: string[];
  }>;
  fallbackModelId?: string;
  confidence: number;
}

export interface CLMHierarchy {
  root: string;
  models: Map<string, CLMModelSpec>;
  routes: Map<string, string[]>;
  keywords: Map<string, string[]>;
  // New: routing optimization
  routingCache?: Map<string, CLMRouteDecision>;
  performanceIndex?: Map<string, number>; // modelId -> performance score
}

export interface CLMExecutionConfig {
  maxDepth: number;
  maxParallelModels: number;
  enableCache: boolean;
  cacheTTLMs: number;
  enableStreaming: boolean;
  streamingChunkSize: number;
  timeoutMs: number;
  retryPolicy: {
    maxRetries: number;
    backoffMs: number;
    backoffMultiplier: number;
  };
  qualityThresholds: {
    minConfidence: number;
    minCoherence: number;
    minRelevance: number;
  };
  // New: advanced features
  enableSpeculativeExecution: boolean;
  enableModelFusion: boolean;
  enableDynamicRouting: boolean;
  routingStrategy: 'keyword' | 'embedding' | 'hybrid' | 'learned';
}

export interface CLMState {
  initialized: boolean;
  loadedModels: Set<string>;
  modelCache: Map<string, any>; // Actual model instances
  executionHistory: CLMTask[];
  cache: Map<string, { result: CLMResult; timestamp: number }>;
  stats: {
    totalExecutions: number;
    totalLatencyMs: number;
    totalTokens: number;
    cacheHitRate: number;
    errorRate: number;
    avgConfidence: number;
  };
}

// New: Model loading interfaces
export interface ModelLoader {
  load(model: CLMModelSpec): Promise<LoadedModel>;
  unload(modelId: string): Promise<void>;
  isLoaded(modelId: string): boolean;
  getLoadedModels(): string[];
}

export interface LoadedModel {
  spec: CLMModelSpec;
  instance: any; // Actual model (ONNX session, WebGPU buffer, etc.)
  memoryUsage: number;
  lastUsed: number;
  warm: boolean;
}

export interface InferenceEngine {
  infer(model: LoadedModel, prompt: string, config: InferenceConfig): Promise<InferenceResult>;
  inferStream(model: LoadedModel, prompt: string, config: InferenceConfig): AsyncGenerator<InferenceChunk>;
}

export interface InferenceConfig {
  temperature: number;
  topP: number;
  topK: number;
  maxTokens: number;
  stopSequences?: string[];
  seed?: number;
  // New: advanced sampling
  repetitionPenalty?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
  minP?: number;
  topA?: number;
}

export interface InferenceResult {
  text: string;
  tokensUsed: number;
  latencyMs: number;
  finishReason: 'stop' | 'length' | 'error' | 'cancelled';
  logprobs?: number[];
}

export interface InferenceChunk {
  text: string;
  done: boolean;
  tokensUsed?: number;
}

export default CLMModelSpec;