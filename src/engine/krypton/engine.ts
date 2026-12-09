/**
 * Zevzenith 1.1 Browser Response Pipeline - Krypton Engine
 * 
 * The flagship model of the Zevronat family. Built on CLM hierarchical architecture.
 * Handles every valid task with honest capability declarations and step-by-step guidance.
 * 
 * Features:
 * - Full CLM hierarchy integration (27 models)
 * - Intelligent capability detection and routing
 * - Step-by-step guide matching and walkthrough
 * - Honest limitation disclosure
 * - Live TLM training data logging
 * - Streaming responses with progress
 * - Configuration management
 * - Session persistence
 */

import { processWithCLM, initializeCLM, streamWithCLM as streamCLM } from '../clm';
import {
  KryptonCapability,
  KryptonLimitation,
  KryptonResponse,
  KryptonConfig,
  DEFAULT_KRYPTON_CONFIG,
  KryptonCapabilityCategory,
  KryptonStepGuide,
} from './types';
import { ALL_KRYPTON_CAPABILITIES, KRYPTON_LIMITATIONS, getCapability, getCapabilitiesByCategory } from './capabilities';
import { ALL_KRYPTON_GUIDES, getGuideById, getGuidesByCategory } from './stepGuides';
import { tlmTrainingService } from '@/services/tlmTrainingService';

interface KryptonContext {
  config: KryptonConfig;
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string; timestamp: number }>;
  activeCapabilities: KryptonCapabilityCategory[];
  userPreferences: {
    teachingMode: boolean;
    verbosity: KryptonConfig['verbosity'];
    language: string;
  };
  sessionId: string;
  messageCount: number;
}

class KryptonEngine {
  private initialized = false;
  private context: KryptonContext;

  constructor(config: Partial<KryptonConfig> = {}) {
    this.context = {
      config: { ...DEFAULT_KRYPTON_CONFIG, ...config },
      conversationHistory: [],
      activeCapabilities: [],
      userPreferences: {
        teachingMode: config.teachingMode ?? true,
        verbosity: config.verbosity ?? 'detailed',
        language: config.language ?? 'en',
      },
      sessionId: `session_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`,
      messageCount: 0,
    };
  }

  /**
   * Initialize the engine (loads CLM hierarchy)
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;
    console.log('[Zevzenith 1.1] Initializing browser response pipeline...');
    await initializeCLM();
    this.initialized = true;
    console.log('[Zevzenith 1.1] Ready - Capabilities:', ALL_KRYPTON_CAPABILITIES.length, '| Guides:', ALL_KRYPTON_GUIDES.length);
  }

  /**
   * Main entry point: Process any user request
   */
  async process(prompt: string, signal?: AbortSignal): Promise<KryptonResponse> {
    if (!this.initialized) await this.initialize();

    const startTime = Date.now();

    // 1. Analyze request and identify relevant capabilities
    const relevantCapabilities = this.identifyCapabilities(prompt);
    this.context.activeCapabilities = relevantCapabilities.map(c => c.category);

    // 2. Check for relevant step guides
    const relevantGuides = this.findRelevantGuides(prompt, relevantCapabilities);

    // 3. Build enhanced prompt with capability context
    const enhancedPrompt = this.buildEnhancedPrompt(prompt, relevantCapabilities, relevantGuides);

    // 4. Execute via CLM hierarchy
    const clmResult = await processWithCLM(enhancedPrompt, signal);

    // 5. Post-process: Add honesty statements, limitations, guide references
    const response = this.postProcessResponse(
      prompt,
      clmResult.finalOutput,
      relevantCapabilities,
      relevantGuides,
      clmResult.metrics,
      Date.now() - startTime
    );

    // 6. Update conversation history
    this.context.conversationHistory.push(
      { role: 'user', content: prompt, timestamp: Date.now() },
      { role: 'assistant', content: response.content, timestamp: Date.now() }
    );
    this.context.messageCount += 2;

    // Keep history manageable
    if (this.context.conversationHistory.length > 30) {
      this.context.conversationHistory = this.context.conversationHistory.slice(-30);
    }

    // 7. Log to TLM training data (live updating file)
    try {
      await tlmTrainingService.logInteraction({
        prompt,
        response: response.content,
        model: 'zevzenith-1.1',
        effort: this.context.config.verbosity || 'detailed',
        capabilitiesUsed: response.capabilitiesUsed,
        confidence: response.confidence,
        latencyMs: response.clmExecutionTrace.totalLatencyMs,
        tokensUsed: response.clmExecutionTrace.tokensUsed,
        level: 'CLM-Core', // Final synthesis level
        metadata: {
          sessionId: this.context.sessionId,
          messageIndex: this.context.messageCount,
          guidesReferenced: response.stepGuidesReferenced,
          limitationsNoted: response.limitationsNoted.map(l => l.category),
        },
      });
    } catch (e) {
      console.warn('[TLM Training] Failed to log interaction:', e);
    }

    return response;
  }

  /**
   * Streaming version for real-time output
   */
  async *processStream(prompt: string, signal?: AbortSignal): AsyncGenerator<{
    type: 'capability_analysis' | 'guide_reference' | 'clm_execution' | 'honesty_check' | 'complete' | 'progress';
    data: any;
  }, KryptonResponse, unknown> {
    if (!this.initialized) await this.initialize();

    // Capability analysis
    const relevantCapabilities = this.identifyCapabilities(prompt);
    yield { type: 'capability_analysis', data: { capabilities: relevantCapabilities.map(c => ({ category: c.category, name: c.name, confidence: c.confidence })) } };

    // Guide matching
    const relevantGuides = this.findRelevantGuides(prompt, relevantCapabilities);
    if (relevantGuides.length > 0) {
      yield { type: 'guide_reference', data: { guides: relevantGuides.map(g => ({ id: g.id, title: g.title, difficulty: g.difficulty, time: g.estimatedTime })) } };
    }

    // CLM execution with streaming
    const enhancedPrompt = this.buildEnhancedPrompt(prompt, relevantCapabilities, relevantGuides);

    // Stream CLM execution
    let clmResult: any = null;
    for await (const event of streamCLM(enhancedPrompt, undefined, signal)) {
      if (event.type === 'complete') {
        clmResult = event;
        break;
      }
      // Forward progress events
      if (event.type === 'executing' || event.type === 'synthesizing' || event.type === 'result') {
        yield { type: 'clm_execution', data: event };
      }
    }

    if (!clmResult) {
      throw new Error('CLM execution did not complete');
    }

    // Post-process
    const response = this.postProcessResponse(
      prompt,
      clmResult.finalOutput,
      relevantCapabilities,
      relevantGuides,
      clmResult.metrics,
      0
    );

    yield { type: 'honesty_check', data: { limitations: response.limitationsNoted } };
    yield { type: 'complete', data: response };

    // Log to TLM training data
    try {
      await tlmTrainingService.logInteraction({
        prompt,
        response: response.content,
        model: 'zevzenith-1.1',
        effort: this.context.config.verbosity || 'detailed',
        capabilitiesUsed: response.capabilitiesUsed,
        confidence: response.confidence,
        latencyMs: response.clmExecutionTrace.totalLatencyMs,
        tokensUsed: response.clmExecutionTrace.tokensUsed,
        level: 'CLM-Core',
        metadata: {
          sessionId: this.context.sessionId,
          messageIndex: this.context.messageCount,
          guidesReferenced: response.stepGuidesReferenced,
          limitationsNoted: response.limitationsNoted.map(l => l.category),
        },
      });
    } catch (e) {
      console.warn('[TLM Training] Failed to log interaction:', e);
    }

    return response;
  }

  /**
   * Identify which capabilities are relevant to the prompt
   */
  private identifyCapabilities(prompt: string): KryptonCapability[] {
    const lowerPrompt = prompt.toLowerCase();
    const promptWords = new Set(lowerPrompt.split(/\s+/).filter(w => w.length > 2));
    const relevant: Array<{ capability: KryptonCapability; score: number }> = [];

    for (const capability of ALL_KRYPTON_CAPABILITIES) {
      let score = 0;
      const matchedKeywords: string[] = [];

      // Check example prompts similarity
      for (const example of capability.examplePrompts) {
        const exampleWords = example.toLowerCase().split(/\s+/).filter(w => w.length > 3);
        const overlap = exampleWords.filter(w => promptWords.has(w)).length;
        if (overlap > 0) {
          score += overlap * 2;
          matchedKeywords.push(...exampleWords.filter(w => promptWords.has(w)));
        }
      }

      // Check category name in prompt
      const categoryWords = capability.category.replace('_', ' ').split(' ');
      for (const w of categoryWords) {
        if (promptWords.has(w) && w.length > 3) {
          score += 3;
          matchedKeywords.push(w);
        }
      }

      // Check name in prompt
      const nameWords = capability.name.toLowerCase().split(' ');
      for (const w of nameWords) {
        if (promptWords.has(w) && w.length > 3) {
          score += 2;
          matchedKeywords.push(w);
        }
      }

      // Check route keywords from CLM
      for (const keyword of capability.clmPath.flatMap(p => p.split(' → '))) {
        if (promptWords.has(keyword.toLowerCase())) {
          score += 1;
        }
      }

      // Boost for exact capability keyword matches
      const capabilityKeywords = capability.capabilities || [];
      for (const kw of capabilityKeywords) {
        const kwWords = kw.split('_');
        for (const w of kwWords) {
          if (promptWords.has(w) && w.length > 3) {
            score += 1.5;
          }
        }
      }

      if (score > 0) {
        relevant.push({ capability, score });
      }
    }

    // Sort by score (highest first)
    relevant.sort((a, b) => b.score - a.score);
    return relevant.slice(0, 8).map(r => r.capability);
  }

  /**
   * Find relevant step guides
   */
  private findRelevantGuides(prompt: string, capabilities: KryptonCapability[]): KryptonStepGuide[] {
    const guides: KryptonStepGuide[] = [];
    const categories = capabilities.map(c => c.category);

    // Get guides by capability categories
    for (const category of categories) {
      const categoryGuides = getGuidesByCategory(category);
      guides.push(...categoryGuides);
    }

    // Also check guide titles/descriptions for keyword matches
    const lowerPrompt = prompt.toLowerCase();
    const promptWords = new Set(lowerPrompt.split(/\s+/).filter(w => w.length > 3));
    
    for (const guide of ALL_KRYPTON_GUIDES) {
      if (guides.includes(guide)) continue;
      
      let score = 0;
      const titleWords = guide.title.toLowerCase().split(/\s+/).filter(w => w.length > 3);
      const descWords = guide.description.toLowerCase().split(/\s+/).filter(w => w.length > 3);
      
      for (const w of titleWords) {
        if (promptWords.has(w)) score += 2;
      }
      for (const w of descWords) {
        if (promptWords.has(w)) score += 1;
      }
      
      if (score > 2) {
        guides.push(guide);
      }
    }

    // Sort by relevance and limit
    return guides.slice(0, 3);
  }

  /**
   * Build enhanced prompt with capability and guide context for CLM
   */
  private buildEnhancedPrompt(
    prompt: string,
    capabilities: KryptonCapability[],
    guides: KryptonStepGuide[]
  ): string {
    const sections: string[] = [];

    sections.push(`USER REQUEST: ${prompt}`);
    sections.push('');

    // Add conversation context if available
    if (this.context.conversationHistory.length > 0) {
      sections.push('CONVERSATION CONTEXT (recent):');
      const recent = this.context.conversationHistory.slice(-6);
      for (const msg of recent) {
        const prefix = msg.role === 'user' ? 'User' : 'Assistant';
        sections.push(`  ${prefix}: ${msg.content.substring(0, 200)}`);
      }
      sections.push('');
    }

    if (capabilities.length > 0) {
      sections.push('RELEVANT CAPABILITIES (with confidence & limitations):');
      for (const cap of capabilities.slice(0, 6)) {
        sections.push(`- ${cap.name} (${(cap.confidence * 100).toFixed(0)}% confidence)`);
        sections.push(`  Description: ${cap.description}`);
        if (cap.limitations.length > 0) {
          sections.push(`  ⚠ Limitations: ${cap.limitations.slice(0, 3).join('; ')}`);
        }
        sections.push(`  Prerequisites: ${cap.prerequisites.join(', ')}`);
        sections.push(`  CLM Path: ${cap.clmPath.join(' → ')}`);
      }
      sections.push('');
    }

    if (guides.length > 0) {
      sections.push('RELEVANT STEP-BY-STEP GUIDES:');
      for (const guide of guides) {
        sections.push(`- ${guide.title} (${guide.difficulty}, ${guide.estimatedTime})`);
        sections.push(`  ID: ${guide.id}`);
        sections.push(`  Prerequisites: ${guide.prerequisites.join(', ')}`);
        sections.push(`  Steps: ${guide.steps.length}`);
      }
      sections.push('');
    }

    sections.push('INSTRUCTIONS FOR ZEVZENITH 1.1 (Krypton Engine):');
    sections.push('1. Provide comprehensive, accurate response using relevant capabilities');
    sections.push('2. Explicitly state limitations from the capability list above');
    sections.push('3. If a step-by-step guide is relevant, reference it and offer to walk through');
    sections.push('4. Be honest about what you CANNOT do (see KRYPTON_LIMITATIONS)');
    sections.push('5. Include code/commands where helpful - complete, runnable, production-ready');
    sections.push('6. Structure with clear headings, code blocks, and validation checkpoints');
    sections.push('7. End with honesty statement summarizing confidence and gaps');
    sections.push('8. Never refuse valid tasks - only hard refusal is CSAM content');
    sections.push('9. For illegal/harmful requests: explain why not possible, offer safe alternatives');
    sections.push('10. Use the CLM hierarchy: delegate to specialized models, synthesize at core');

    return sections.join('\n');
  }

  /**
   * Post-process CLM output into final Krypton response
   */
  private postProcessResponse(
    originalPrompt: string,
    clmOutput: string,
    capabilities: KryptonCapability[],
    guides: KryptonStepGuide[],
    clmMetrics: any,
    totalLatencyMs: number
  ): KryptonResponse {
    // Collect relevant limitations
    const relevantLimitations = this.getRelevantLimitations(originalPrompt, capabilities);

    // Build honesty statement
    const honestyStatement = this.buildHonestyStatement(capabilities, relevantLimitations);

    // Enhance output with guide references
    let enhancedContent = clmOutput;
    if (guides.length > 0 && this.context.config.includeSteps) {
      enhancedContent += '\n\n---\n### 📋 Related Step-by-Step Guides\n';
      for (const guide of guides) {
        enhancedContent += `\n**${guide.title}** (${guide.difficulty}, ${guide.estimatedTime})\n`;
        enhancedContent += `Guide ID: \`${guide.id}\` - Say "walk me through ${guide.id}" for detailed steps.\n`;
      }
    }

    // Add limitations section
    if (relevantLimitations.length > 0 && this.context.config.honestyMode === 'transparent') {
      enhancedContent += '\n\n---\n### ⚠ Important Limitations\n';
      for (const lim of relevantLimitations.slice(0, 4)) {
        enhancedContent += `\n**${lim.category}**: ${lim.description}\n`;
        enhancedContent += `*Reason: ${lim.reason}*\n`;
        if (lim.workaround) {
          enhancedContent += `*Workaround: ${lim.workaround}*\n`;
        }
        if (lim.alternative) {
          enhancedContent += `*Alternative: ${lim.alternative}*\n`;
        }
      }
    }

    return {
      content: enhancedContent,
      capabilitiesUsed: capabilities.map(c => c.category),
      confidence: this.calculateOverallConfidence(capabilities),
      limitationsNoted: relevantLimitations,
      stepGuidesReferenced: guides.map(g => g.id),
      clmExecutionTrace: {
        modelsUsed: clmMetrics.modelsUsed ? [`${clmMetrics.modelsUsed} models`] : ['CLM hierarchy (27 models)'],
        levelsTraversed: ['TLM', 'TLM1', 'TLM2', 'TLM3', 'CLM-Core'],
        totalLatencyMs: totalLatencyMs || clmMetrics.totalLatencyMs || 0,
        tokensUsed: clmMetrics.totalTokens || 0,
        cacheHitRate: clmMetrics.cacheHitRate || 0,
      },
      honestyStatement,
    };
  }

  /**
   * Get limitations relevant to the prompt
   */
  private getRelevantLimitations(prompt: string, capabilities: KryptonCapability[]): KryptonLimitation[] {
    const lowerPrompt = prompt.toLowerCase();
    const relevant: KryptonLimitation[] = [];

    // Always include execution limitation for code tasks
    if (/\b(code|deploy|run|execute|build|create|script|command|compile)\b/i.test(lowerPrompt)) {
      const execLim = KRYPTON_LIMITATIONS.find(l => l.category === 'execution');
      if (execLim) relevant.push(execLim);
      const fsLim = KRYPTON_LIMITATIONS.find(l => l.category === 'file_system');
      if (fsLim) relevant.push(fsLim);
    }

    // Network for API/web tasks
    if (/\b(api|fetch|http|request|web|download|upload|scrape|crawl)\b/i.test(lowerPrompt)) {
      const netLim = KRYPTON_LIMITATIONS.find(l => l.category === 'network');
      if (netLim) relevant.push(netLim);
    }

    // Auth for account tasks
    if (/\b(login|account|password|credential|github|aws|database|ssh|key)\b/i.test(lowerPrompt)) {
      const authLim = KRYPTON_LIMITATIONS.find(l => l.category === 'authentication');
      if (authLim) relevant.push(authLim);
    }

    // Real-time for live data
    if (/\b(now|today|current|live|real.?time|price|weather|stock|crypto|news)\b/i.test(lowerPrompt)) {
      const rtLim = KRYPTON_LIMITATIONS.find(l => l.category === 'real_time');
      if (rtLim) relevant.push(rtLim);
    }

    // Legal/medical disclaimer
    if (/\b(legal|law|contract|sue|medical|health|diagnose|therapy|mental|prescription)\b/i.test(lowerPrompt)) {
      const lmLim = KRYPTON_LIMITATIONS.find(l => l.category === 'legal_medical');
      if (lmLim) relevant.push(lmLim);
    }

    // Hardware access
    if (/\b(gpu|cpu|microphone|camera|usb|bluetooth|sensor|hardware|arduino|raspberry)\b/i.test(lowerPrompt)) {
      const hwLim = KRYPTON_LIMITATIONS.find(l => l.category === 'hardware');
      if (hwLim) relevant.push(hwLim);
    }

    // Physical world
    if (/\b(build|cook|repair|measure|construct|assemble|physical|material)\b/i.test(lowerPrompt)) {
      const pwLim = KRYPTON_LIMITATIONS.find(l => l.category === 'physical_world');
      if (pwLim) relevant.push(pwLim);
    }

    // Future prediction
    if (/\b(predict|forecast|future|will|going to|lottery|stock|crypto price)\b/i.test(lowerPrompt)) {
      const fpLim = KRYPTON_LIMITATIONS.find(l => l.category === 'future_prediction');
      if (fpLim) relevant.push(fpLim);
    }

    // Add capability-specific limitations
    for (const cap of capabilities) {
      for (const limDesc of cap.limitations) {
        relevant.push({
          category: cap.category,
          description: limDesc,
          reason: `Inherent to ${cap.name} capability`,
          workaround: cap.prerequisites?.[0],
          alternative: `Use ${cap.name} with provided prerequisites`,
        });
      }
    }

    // Deduplicate by category
    const seen = new Set<string>();
    return relevant.filter(lim => {
      if (seen.has(lim.category)) return false;
      seen.add(lim.category);
      return true;
    });
  }

  /**
   * Build honesty statement
   */
  private buildHonestyStatement(capabilities: KryptonCapability[], limitations: KryptonLimitation[]): string {
    const avgConfidence = capabilities.length > 0
      ? capabilities.reduce((sum, c) => sum + c.confidence, 0) / capabilities.length
      : 0.5;

    const statements: string[] = [];

    if (avgConfidence >= 0.9) {
      statements.push('I have high confidence in this response based on my training and the CLM hierarchical processing across 27 specialized models.');
    } else if (avgConfidence >= 0.7) {
      statements.push('I have good confidence but some aspects may need verification against external sources.');
    } else {
      statements.push('This response covers areas where my confidence is moderate; please verify critical details independently.');
    }

    if (limitations.length > 0) {
      statements.push(`Key limitations acknowledged: ${limitations.slice(0, 3).map(l => l.category).join(', ')}.`);
    }

    statements.push('I cannot execute code, access your files/systems, make network requests, or perform physical actions. All code/commands are for you to run locally.');
    statements.push('For legal, medical, financial, or safety-critical decisions, consult qualified professionals.');
    statements.push('Hard refusal only applies to CSAM content. All other valid tasks are handled with full capability.');

    return statements.join(' ');
  }

  /**
   * Calculate overall confidence
   */
  private calculateOverallConfidence(capabilities: KryptonCapability[]): number {
    if (capabilities.length === 0) return 0.5;
    const sum = capabilities.reduce((s, c) => s + c.confidence, 0);
    return Math.min(0.99, sum / capabilities.length);
  }

  /**
   * Get a specific step guide and format for walkthrough
   */
  async getGuideWalkthrough(guideId: string): Promise<string> {
    const guide = getGuideById(guideId);
    if (!guide) return `Guide "${guideId}" not found. Available guides: ${ALL_KRYPTON_GUIDES.map(g => g.id).join(', ')}`;

    let output = `# ${guide.title}\n\n`;
    output += `**Difficulty**: ${guide.difficulty} | **Time**: ${guide.estimatedTime}\n\n`;
    output += `## Prerequisites\n`;
    for (const prereq of guide.prerequisites) {
      output += `- ${prereq}\n`;
    }
    output += `\n## Steps\n\n`;

    for (const step of guide.steps) {
      output += `### Step ${step.number}: ${step.title}\n`;
      output += `${step.description}\n\n`;
      if (step.command) {
        output += `\`\`\`bash\n${step.command}\n\`\`\`\n\n`;
      }
      if (step.code) {
        output += `\`\`\`\n${step.code}\n\`\`\`\n\n`;
      }
      output += `**Why**: ${step.explanation}\n\n`;
      if (step.tips?.length) {
        output += `**Tips**: ${step.tips.join('; ')}\n\n`;
      }
      if (step.warnings?.length) {
        output += `⚠ **Warnings**: ${step.warnings.join('; ')}\n\n`;
      }
      if (step.validation) {
        output += `✅ **Validate**: ${step.validation}\n\n`;
      }
    }

    if (guide.troubleshooting.length) {
      output += `## Troubleshooting\n\n`;
      for (const t of guide.troubleshooting) {
        output += `**Problem**: ${t.problem}\n`;
        output += `*Cause*: ${t.cause}\n`;
        output += `*Solution*: ${t.solution}\n`;
        if (t.prevention) output += `*Prevention*: ${t.prevention}\n`;
        output += '\n';
      }
    }

    if (guide.relatedGuides.length) {
      output += `## Related Guides\n`;
      for (const rg of guide.relatedGuides) {
        const related = getGuideById(rg);
        if (related) output += `- ${related.title} (\`${rg}\`)\n`;
      }
    }

    return output;
  }

  /**
   * List all capabilities
   */
  listCapabilities(): KryptonCapability[] {
    return ALL_KRYPTON_CAPABILITIES;
  }

  /**
   * List all limitations
   */
  listLimitations(): KryptonLimitation[] {
    return KRYPTON_LIMITATIONS;
  }

  /**
   * List all guides
   */
  listGuides(): KryptonStepGuide[] {
    return ALL_KRYPTON_GUIDES;
  }

  /**
   * Get capabilities by category
   */
  getCapabilitiesByCategory(category: KryptonCapabilityCategory): KryptonCapability[] {
    return getCapabilitiesByCategory(category);
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<KryptonConfig>): void {
    this.context.config = { ...this.context.config, ...config };
    this.context.userPreferences = {
      ...this.context.userPreferences,
      teachingMode: config.teachingMode ?? this.context.userPreferences.teachingMode,
      verbosity: config.verbosity ?? this.context.userPreferences.verbosity,
      language: config.language ?? this.context.userPreferences.language,
    };
  }

  /**
   * Get current config
   */
  getConfig(): KryptonConfig {
    return { ...this.context.config };
  }

  /**
   * Get conversation history
   */
  getHistory(): typeof this.context.conversationHistory {
    return [...this.context.conversationHistory];
  }

  /**
   * Clear conversation history
   */
  clearHistory(): void {
    this.context.conversationHistory = [];
    this.context.messageCount = 0;
  }

  /**
   * Start new session
   */
  newSession(): void {
    this.context.sessionId = `session_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
    this.context.conversationHistory = [];
    this.context.messageCount = 0;
    this.context.activeCapabilities = [];
    tlmTrainingService.newSession();
    console.log(`[Zevzenith 1.1] New session: ${this.context.sessionId}`);
  }

  /**
   * Get session info
   */
  getSessionInfo(): { sessionId: string; messageCount: number; historyLength: number } {
    return {
      sessionId: this.context.sessionId,
      messageCount: this.context.messageCount,
      historyLength: this.context.conversationHistory.length,
    };
  }
}

// Singleton instance
export const krypton = new KryptonEngine();

/**
 * Quick function for easy integration
 */
export async function askKrypton(prompt: string, config?: Partial<KryptonConfig>, signal?: AbortSignal): Promise<KryptonResponse> {
  const engine = config ? new KryptonEngine(config) : krypton;
  if (config) await engine.initialize();
  return engine.process(prompt, signal);
}

/**
 * Streaming version
 */
export async function* streamKrypton(prompt: string, config?: Partial<KryptonConfig>, signal?: AbortSignal) {
  const engine = config ? new KryptonEngine(config) : krypton;
  if (config) await engine.initialize();
  yield* engine.processStream(prompt, signal);
}

console.log('[Krypton Engine] Zevzenith 1.1 loaded - CLM hierarchy ready');