/**
 * Zevzenith 1.1 TLM Training Data Service
 * 
 * Logs all user interactions to a training data file that updates live.
 * Implements the "different file which will contain all the messages
 * asked by the users" that keeps updating live for later training.
 * 
 * Features:
 * - localStorage persistence with LRU eviction
 * - Multiple export formats (JSONL, Alpaca, ShareGPT, OpenAI, raw)
 * - Session tracking and user anonymization
 * - Feedback collection (thumbs up/down)
 * - Statistics and analytics
 * - Data versioning and migration
 * - Privacy-first: no PII, anonymous hashes only
 */

export interface TrainingMessage {
  id: string;
  timestamp: number;
  userId: string; // anonymous hash
  sessionId: string;
  prompt: string;
  response: string;
  model: string;
  effort: string;
  capabilitiesUsed: string[];
  confidence: number;
  latencyMs: number;
  tokensUsed: number;
  level: 'TLM' | 'TLM1' | 'TLM2' | 'TLM3' | 'CLM-Core';
  feedback?: 'positive' | 'negative' | null;
  metadata?: Record<string, any>;
  // New: quality signals
  quality?: {
    coherence?: number;
    relevance?: number;
    factuality?: number;
    safety?: number;
  };
  // New: trace data
  trace?: Array<{
    modelId: string;
    level: string;
    latencyMs: number;
    tokensUsed: number;
    confidence: number;
  }>;
}

export interface TrainingDataStats {
  totalMessages: number;
  totalSessions: number;
  totalCharacters: number;
  oldestEntry: number | null;
  newestEntry: number | null;
  storageSizeKB: number;
  byLevel: Record<string, number>;
  byCapability: Record<string, number>;
  byModel: Record<string, number>;
  averageConfidence: number;
  averageLatencyMs: number;
  feedbackRatio: { positive: number; negative: number; none: number };
}

export interface ExportOptions {
  format: 'jsonl' | 'alpaca' | 'sharegpt' | 'openai' | 'raw';
  filter?: {
    sessionId?: string;
    userId?: string;
    dateFrom?: number;
    dateTo?: number;
    minConfidence?: number;
    capabilities?: string[];
    hasFeedback?: boolean;
    feedbackOnly?: 'positive' | 'negative';
  };
  includeMetadata?: boolean;
  includeQuality?: boolean;
  includeTrace?: boolean;
  maxEntries?: number;
}

const TRAINING_DATA_KEY = 'zevzenith_tlm_training_data';
const MAX_TRAINING_ENTRIES = 100000; // Large limit for training data
const TTL_DAYS = 365; // Keep training data for a year
const TRAINING_VERSION = 2; // Version 2 with quality/trace fields

class TLMTrainingService {
  private trainingData: Map<string, TrainingMessage> = new Map();
  private initialized = false;
  private initPromise: Promise<void> | null = null;
  private saveMutex = false;
  private saveQueue: Array<() => void> = [];
  private currentSessionId: string;
  private userIdHash: string;
  private statsCache: TrainingDataStats | null = null;
  private statsCacheTime = 0;

  constructor() {
    this.currentSessionId = this.generateSessionId();
    this.userIdHash = this.generateUserHash();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
  }

  private generateUserHash(): string {
    // Create anonymous but consistent user identifier
    if (typeof localStorage !== 'undefined' && localStorage) {
      const stored = localStorage.getItem('zevzenith_user_hash');
      if (stored) return stored;
      const hash = `user_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
      localStorage.setItem('zevzenith_user_hash', hash);
      return hash;
    }
    // Node.js / non-browser fallback
    return `user_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
  }

  /**
   * Initialize the training data from localStorage
   */
  public async init(): Promise<void> {
    if (this.initialized) return;
    if (this.initPromise) return this.initPromise;

    // Skip localStorage in non-browser environments
    if (typeof localStorage === 'undefined' || !localStorage) {
      this.initialized = true;
      return;
    }

    this.initPromise = (async () => {
      try {
        const stored = localStorage.getItem(TRAINING_DATA_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as Record<string, TrainingMessage & { version?: number }>;
          const now = Date.now();
          const ttlMs = TTL_DAYS * 24 * 60 * 60 * 1000;

          let loaded = 0;
          let migrated = 0;
          for (const [key, entry] of Object.entries(parsed)) {
            // Check version compatibility and TTL
            const entryVersion = entry.version || 1;
            if (entryVersion === TRAINING_VERSION && now - entry.timestamp < ttlMs) {
              this.trainingData.set(key, entry);
              loaded++;
            } else if (entryVersion < TRAINING_VERSION && now - entry.timestamp < ttlMs) {
              // Migrate old format
              const migratedEntry: TrainingMessage = {
                ...entry,
                version: TRAINING_VERSION,
                quality: entry.quality || undefined,
                trace: entry.trace || undefined,
              };
              this.trainingData.set(key, migratedEntry);
              loaded++;
              migrated++;
            }
          }

          console.log(`[TLM Training] Loaded ${loaded} training entries${migrated > 0 ? ` (${migrated} migrated)` : ''}`);

          // If we cleaned up expired entries, save back
          if (loaded !== Object.keys(parsed).length) {
            await this.save();
          }
        }
      } catch (error) {
        console.warn('[TLM Training] Failed to load training data:', error);
        this.trainingData.clear();
      }

      this.initialized = true;
    })();

    return this.initPromise;
  }

  /**
   * Save training data to localStorage with mutex for concurrent access
   */
  private async save(): Promise<void> {
    // Skip in non-browser environments
    if (typeof localStorage === 'undefined' || !localStorage) {
      return;
    }

    if (this.saveMutex) {
      return new Promise<void>((resolve) => {
        this.saveQueue.push(resolve);
      });
    }

    this.saveMutex = true;
    try {
      // Implement LRU eviction if over limit
      if (this.trainingData.size > MAX_TRAINING_ENTRIES) {
        const entries = Array.from(this.trainingData.entries());
        // Sort by timestamp (oldest first) and keep most recent
        entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
        const toRemove = entries.slice(0, this.trainingData.size - MAX_TRAINING_ENTRIES);
        for (const [key] of toRemove) {
          this.trainingData.delete(key);
        }
        console.log(`[TLM Training] Evicted ${toRemove.length} oldest entries (LRU)`);
      }

      // Add version to each entry
      const obj: Record<string, TrainingMessage & { version: number }> = {};
      for (const [key, entry] of this.trainingData.entries()) {
        obj[key] = { ...entry, version: TRAINING_VERSION };
      }

      const json = JSON.stringify(obj);

      // Check size before saving (localStorage limit ~5-10MB)
      if (json.length > 8 * 1024 * 1024) { // 8MB limit
        console.warn('[TLM Training] Data too large, trimming oldest entries...');
        const entries = Array.from(this.trainingData.entries());
        entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
        while (this.trainingData.size > 10000) {
          const removed = entries.shift();
          if (!removed) break;
          this.trainingData.delete(removed[0]);
        }
        // Re-serialize
        const obj2: Record<string, TrainingMessage & { version: number }> = {};
        for (const [key, entry] of this.trainingData.entries()) {
          obj2[key] = { ...entry, version: TRAINING_VERSION };
        }
        localStorage.setItem(TRAINING_DATA_KEY, JSON.stringify(obj2));
      } else {
        localStorage.setItem(TRAINING_DATA_KEY, json);
      }

      console.log(`[TLM Training] Saved ${this.trainingData.size} entries (${Math.round(json.length / 1024)} KB)`);
      this.statsCache = null; // Invalidate stats cache
    } catch (error) {
      console.warn('[TLM Training] Failed to save training data:', error);
    } finally {
      this.saveMutex = false;
      // Process queued saves
      while (this.saveQueue.length > 0) {
        const resolve = this.saveQueue.shift()!;
        this.save().then(resolve);
      }
    }
  }

  /**
   * Log a user interaction for training
   */
  async logInteraction(data: Omit<TrainingMessage, 'id' | 'timestamp' | 'userId' | 'sessionId' | 'version'>): Promise<string> {
    await this.init();

    const id = `train_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
    const entry: TrainingMessage & { version: number } = {
      ...data,
      id,
      timestamp: Date.now(),
      userId: this.userIdHash,
      sessionId: this.currentSessionId,
      version: TRAINING_VERSION,
    };

    this.trainingData.set(id, entry);
    // Don't await save to avoid blocking the response
    this.save();

    console.log(`[TLM Training] Logged interaction: "${data.prompt.substring(0, 50)}..." (${data.capabilitiesUsed.join(', ')})`);
    return id;
  }

  /**
   * Add feedback to a training entry
   */
  async addFeedback(entryId: string, feedback: 'positive' | 'negative'): Promise<boolean> {
    await this.init();
    const entry = this.trainingData.get(entryId);
    if (!entry) return false;

    entry.feedback = feedback;
    await this.save();
    return true;
  }

  /**
   * Get training data statistics
   */
  async getStats(): Promise<TrainingDataStats> {
    await this.init();

    // Check cache (valid for 30 seconds)
    const now = Date.now();
    if (this.statsCache && now - this.statsCacheTime < 30000) {
      return this.statsCache;
    }

    let totalCharacters = 0;
    let oldestEntry: number | null = null;
    let newestEntry: number | null = null;
    let totalConfidence = 0;
    let totalLatency = 0;
    let confidenceCount = 0;
    let latencyCount = 0;
    const byLevel: Record<string, number> = {};
    const byCapability: Record<string, number> = {};
    const byModel: Record<string, number> = {};
    let positiveFeedback = 0;
    let negativeFeedback = 0;
    let noFeedback = 0;

    for (const entry of this.trainingData.values()) {
      totalCharacters += entry.prompt.length + entry.response.length;
      if (oldestEntry === null || entry.timestamp < oldestEntry) {
        oldestEntry = entry.timestamp;
      }
      if (newestEntry === null || entry.timestamp > newestEntry) {
        newestEntry = entry.timestamp;
      }

      totalConfidence += entry.confidence;
      confidenceCount++;
      totalLatency += entry.latencyMs;
      latencyCount++;

      byLevel[entry.level] = (byLevel[entry.level] || 0) + 1;
      byModel[entry.model] = (byModel[entry.model] || 0) + 1;
      for (const cap of entry.capabilitiesUsed) {
        byCapability[cap] = (byCapability[cap] || 0) + 1;
      }

      if (entry.feedback === 'positive') positiveFeedback++;
      else if (entry.feedback === 'negative') negativeFeedback++;
      else noFeedback++;
    }

    const stored = localStorage.getItem(TRAINING_DATA_KEY);
    const storageSizeKB = stored ? Math.round(stored.length / 1024) : 0;

    const stats: TrainingDataStats = {
      totalMessages: this.trainingData.size,
      totalSessions: new Set(Array.from(this.trainingData.values()).map(e => e.sessionId)).size,
      totalCharacters,
      oldestEntry,
      newestEntry,
      storageSizeKB,
      byLevel,
      byCapability,
      byModel,
      averageConfidence: confidenceCount > 0 ? totalConfidence / confidenceCount : 0,
      averageLatencyMs: latencyCount > 0 ? totalLatency / latencyCount : 0,
      feedbackRatio: {
        positive: positiveFeedback,
        negative: negativeFeedback,
        none: noFeedback,
      },
    };

    this.statsCache = stats;
    this.statsCacheTime = now;
    return stats;
  }

  /**
   * Export training data in various formats for fine-tuning
   */
  async export(options: ExportOptions = { format: 'jsonl' }): Promise<string> {
    await this.init();
    
    let entries = Array.from(this.trainingData.values());
    
    // Apply filters
    if (options.filter) {
      const f = options.filter;
      if (f.sessionId) entries = entries.filter(e => e.sessionId === f.sessionId);
      if (f.userId) entries = entries.filter(e => e.userId === f.userId);
      if (f.dateFrom) entries = entries.filter(e => e.timestamp >= f.dateFrom!);
      if (f.dateTo) entries = entries.filter(e => e.timestamp <= f.dateTo!);
      if (f.minConfidence) entries = entries.filter(e => e.confidence >= f.minConfidence!);
      if (f.capabilities?.length) entries = entries.filter(e => f.capabilities!.some(c => e.capabilitiesUsed.includes(c)));
      if (f.hasFeedback) entries = entries.filter(e => e.feedback !== null && e.feedback !== undefined);
      if (f.feedbackOnly) entries = entries.filter(e => e.feedback === f.feedbackOnly);
    }
    
    // Sort by timestamp (newest first)
    entries.sort((a, b) => b.timestamp - a.timestamp);
    
    // Limit entries
    if (options.maxEntries && entries.length > options.maxEntries) {
      entries = entries.slice(0, options.maxEntries);
    }

    switch (options.format) {
      case 'jsonl':
        return this.exportAsJSONL(entries, options);
      case 'alpaca':
        return this.exportAsAlpaca(entries, options);
      case 'sharegpt':
        return this.exportAsShareGPT(entries, options);
      case 'openai':
        return this.exportAsOpenAI(entries, options);
      case 'raw':
        return this.exportRaw(entries, options);
      default:
        return this.exportAsJSONL(entries, options);
    }
  }

  /**
   * Export training data as JSONL (for fine-tuning - messages format)
   */
  private exportAsJSONL(entries: TrainingMessage[], options: ExportOptions): string {
    const lines: string[] = [];

    for (const entry of entries) {
      const jsonlEntry: any = {
        messages: [
          { role: 'user', content: entry.prompt },
          { role: 'assistant', content: entry.response },
        ],
      };

      if (options.includeMetadata) {
        jsonlEntry.metadata = {
          id: entry.id,
          timestamp: entry.timestamp,
          model: entry.model,
          effort: entry.effort,
          capabilities: entry.capabilitiesUsed,
          confidence: entry.confidence,
          level: entry.level,
          feedback: entry.feedback,
          sessionId: entry.sessionId,
          latencyMs: entry.latencyMs,
          tokensUsed: entry.tokensUsed,
          ...entry.metadata,
        };
      }

      if (options.includeQuality && entry.quality) {
        jsonlEntry.quality = entry.quality;
      }

      if (options.includeTrace && entry.trace) {
        jsonlEntry.trace = entry.trace;
      }

      lines.push(JSON.stringify(jsonlEntry));
    }

    return lines.join('\n');
  }

  /**
   * Export training data as Alpaca format (instruction tuning)
   */
  private exportAsAlpaca(entries: TrainingMessage[], options: ExportOptions): string {
    const alpacaEntries: any[] = [];

    for (const entry of entries) {
      const alpacaEntry: any = {
        instruction: entry.prompt,
        output: entry.response,
        input: '',
      };

      if (options.includeMetadata) {
        alpacaEntry.metadata = {
          id: entry.id,
          timestamp: entry.timestamp,
          model: entry.model,
          capabilities: entry.capabilitiesUsed,
          level: entry.level,
          confidence: entry.confidence,
          feedback: entry.feedback,
          sessionId: entry.sessionId,
          latencyMs: entry.latencyMs,
          tokensUsed: entry.tokensUsed,
          ...entry.metadata,
        };
      }

      alpacaEntries.push(alpacaEntry);
    }

    return JSON.stringify(alpacaEntries, null, 2);
  }

  /**
   * Export training data as ShareGPT format (conversational)
   */
  private exportAsShareGPT(entries: TrainingMessage[], options: ExportOptions): string {
    const conversations: any[] = [];

    // Group by session
    const bySession = new Map<string, TrainingMessage[]>();
    for (const entry of entries) {
      const session = bySession.get(entry.sessionId) || [];
      session.push(entry);
      bySession.set(entry.sessionId, session);
    }

    for (const [sessionId, sessionEntries] of bySession) {
      const conversation: any = {
        id: sessionId,
        conversations: [],
      };

      for (const entry of sessionEntries.sort((a, b) => a.timestamp - b.timestamp)) {
        conversation.conversations.push(
          { from: 'human', value: entry.prompt },
          { from: 'gpt', value: entry.response }
        );
      }

      if (options.includeMetadata) {
        conversation.metadata = {
          model: sessionEntries[0].model,
          capabilities: [...new Set(sessionEntries.flatMap(e => e.capabilitiesUsed))],
          avgConfidence: sessionEntries.reduce((s, e) => s + e.confidence, 0) / sessionEntries.length,
          totalLatencyMs: sessionEntries.reduce((s, e) => s + e.latencyMs, 0),
        };
      }

      conversations.push(conversation);
    }

    return JSON.stringify(conversations, null, 2);
  }

  /**
   * Export training data as OpenAI fine-tuning format
   */
  private exportAsOpenAI(entries: TrainingMessage[], options: ExportOptions): string {
    const lines: string[] = [];

    for (const entry of entries) {
      const openaiEntry = {
        messages: [
          { role: 'system', content: 'You are Zevzenith 1.1, a helpful AI assistant built on CLM hierarchical architecture.' },
          { role: 'user', content: entry.prompt },
          { role: 'assistant', content: entry.response },
        ],
      };

      if (options.includeMetadata) {
        (openaiEntry as any).metadata = {
          id: entry.id,
          timestamp: entry.timestamp,
          model: entry.model,
          capabilities: entry.capabilitiesUsed,
          confidence: entry.confidence,
          level: entry.level,
        };
      }

      lines.push(JSON.stringify(openaiEntry));
    }

    return lines.join('\n');
  }

  /**
   * Export raw training data
   */
  private exportRaw(entries: TrainingMessage[], options: ExportOptions): string {
    const obj: Record<string, TrainingMessage & { version: number }> = {};
    for (const entry of entries) {
      obj[entry.id] = { ...entry, version: TRAINING_VERSION };
    }
    return JSON.stringify(obj, null, 2);
  }

  /**
   * Get recent training entries (for debugging)
   */
  async getRecentEntries(limit: number = 100): Promise<TrainingMessage[]> {
    await this.init();
    const entries = Array.from(this.trainingData.values());
    entries.sort((a, b) => b.timestamp - a.timestamp);
    return entries.slice(0, limit);
  }

  /**
   * Get entries by session
   */
  async getSessionEntries(sessionId: string): Promise<TrainingMessage[]> {
    await this.init();
    return Array.from(this.trainingData.values())
      .filter(e => e.sessionId === sessionId)
      .sort((a, b) => a.timestamp - b.timestamp);
  }

  /**
   * Get entries by capability
   */
  async getCapabilityEntries(capability: string, limit: number = 100): Promise<TrainingMessage[]> {
    await this.init();
    const entries = Array.from(this.trainingData.values())
      .filter(e => e.capabilitiesUsed.includes(capability))
      .sort((a, b) => b.timestamp - a.timestamp);
    return entries.slice(0, limit);
  }

  /**
   * Clear all training data
   */
  async clearTrainingData(): Promise<void> {
    this.trainingData.clear();
    if (typeof localStorage !== 'undefined' && localStorage) {
      try {
        localStorage.removeItem(TRAINING_DATA_KEY);
      } catch (error) {
        console.warn('[TLM Training] Failed to clear training data:', error);
      }
    }
    this.statsCache = null;
    console.log('[TLM Training] CLEARED all training data');
  }

  /**
   * Start a new session (call when user starts new chat)
   */
  newSession(): void {
    this.currentSessionId = this.generateSessionId();
    console.log(`[TLM Training] New session started: ${this.currentSessionId}`);
  }

  /**
   * Get current session ID
   */
  getCurrentSessionId(): string {
    return this.currentSessionId;
  }

  /**
   * Get user hash
   */
  getUserHash(): string {
    return this.userIdHash;
  }

  /**
   * Get storage info
   */
  async getStorageInfo(): Promise<{ usedKB: number; availableKB: number; percentUsed: number }> {
    if (typeof localStorage === 'undefined' || !localStorage) {
      return { usedKB: 0, availableKB: 0, percentUsed: 0 };
    }
    
    const stored = localStorage.getItem(TRAINING_DATA_KEY);
    const usedKB = stored ? Math.round(stored.length / 1024) : 0;
    const availableKB = 5120; // ~5MB typical localStorage limit
    return {
      usedKB,
      availableKB,
      percentUsed: Math.round((usedKB / availableKB) * 100),
    };
  }

  /**
   * Backup training data to file (browser download)
   */
  async backupToFile(format: ExportOptions['format'] = 'jsonl'): Promise<void> {
    if (typeof window === 'undefined') {
      console.warn('[TLM Training] Backup only available in browser');
      return;
    }

    const data = await this.export({ format, includeMetadata: true, includeQuality: true, includeTrace: true });
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zevzenith-training-backup-${Date.now()}.${format === 'jsonl' ? 'jsonl' : 'json'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    console.log('[TLM Training] Backup downloaded');
  }
}

export const tlmTrainingService = new TLMTrainingService();

// Initialize on load (browser only)
if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
  // Small delay to ensure localStorage is ready
  setTimeout(() => tlmTrainingService.init(), 100);
}

console.log('[TLM Training Service] Zevzenith 1.1 training data logger ready');