/**
 * CLM (Compacted Language Models) - Main Entry Point
 *
 * Hierarchical Mixture of Experts Architecture:
 * CLM-Core → TLM3 → TLM2 → TLM1 → TLM (leaf)
 *
 * Total: ~20 representative models (simulating billions)
 * - 16 TLM (leaf): Ultra-specialized micro-models
 * - 6 TLM1 (branch): Domain coordinators
 * - 3 TLM2 (higher): Meta-controllers
 * - 1 TLM3 (root): Master orchestrator
 * - 1 CLM-Core: Final synthesizer
 */

export * from './types';
export * from './registry';
export * from './router';

import { clmRouter } from './router';
import { CLM_STATS, ALL_CLM_MODELS, getLeafModels, getRouterModels } from './registry';

/**
 * Quick function to process a prompt through CLM hierarchy
 */
export async function processWithCLM(prompt: string, signal?: AbortSignal) {
  return clmRouter.process(prompt, signal);
}

/**
 * Stream processing through CLM hierarchy
 */
export async function* streamWithCLM(prompt: string, signal?: AbortSignal) {
  yield* clmRouter.processStream(prompt, signal);
}

/**
 * Initialize CLM system
 */
export async function initializeCLM(): Promise<void> {
  await clmRouter.initialize();
}

/**
 * Get CLM system stats
 */
export function getCLMStats() {
  return {
    ...CLM_STATS,
    leafModels: getLeafModels().length,
    routerModels: getRouterModels().length,
    modelList: ALL_CLM_MODELS.map(m => ({
      id: m.id,
      name: m.name,
      level: m.level,
      params: m.params,
      specialization: m.specialization,
    })),
  };
}

/**
 * Get hierarchy info for UI
 */
export function getCLMHierarchyInfo() {
  return clmRouter.getHierarchyInfo();
}

// Re-export router for advanced usage
export { clmRouter };