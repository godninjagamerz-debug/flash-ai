/**
 * Zevronat AI Learning Cache Service
 *
 * Caches user questions and AI responses locally so that when the same
 * or similar questions are asked again, the cached response is served
 * instantly without calling the API.
 *
 * This creates a "learning" effect where the AI gets faster over time
 * as more users ask similar questions.
 */

interface CacheEntry {
  question: string;
  normalizedQuestion: string;
  answer: string;
  timestamp: number;
  hitCount: number;
  model: string;
  effort: string;
}

interface CacheStats {
  totalEntries: number;
  totalHits: number;
  oldestEntry: number | null;
  newestEntry: number | null;
  storageSizeKB: number;
}

const CACHE_KEY = 'zevronat_learning_cache';
const MAX_ENTRIES = 1000;
const TTL_DAYS = 30; // Time to live in days
const MAX_RESPONSE_SIZE = 50 * 1024; // 50KB max per response
const CACHE_VERSION = 1;

class LearningCacheService {
  private cache: Map<string, CacheEntry> = new Map();
  private initialized = false;
  private initPromise: Promise<void> | null = null;
  private saveMutex = false;
  private saveQueue: Array<() => void> = [];

  /**
   * Initialize the cache from localStorage
   */
  private async init(): Promise<void> {
    if (this.initialized) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      try {
        const stored = localStorage.getItem(CACHE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as Record<string, CacheEntry>;
          // Filter out expired entries and validate version
          const now = Date.now();
          const ttlMs = TTL_DAYS * 24 * 60 * 60 * 1000;

          for (const [key, entry] of Object.entries(parsed)) {
            // Check version compatibility and TTL
            if ((entry as any).version === CACHE_VERSION && now - entry.timestamp < ttlMs) {
              this.cache.set(key, entry);
            }
          }

          // If we cleaned up expired entries, save back
          if (this.cache.size !== Object.keys(parsed).length) {
            await this.save();
          }
        }
      } catch (error) {
        console.warn('Failed to load learning cache:', error);
        this.cache.clear();
      }

      this.initialized = true;
    })();

    return this.initPromise;
  }

  /**
   * Generate a cache key from a question using SHA-256
   */
  private async getCacheKey(question: string, model: string, effort: string): Promise<string> {
    // Normalize: lowercase, trim, remove extra whitespace
    const normalized = question.toLowerCase().trim().replace(/\s+/g, ' ');
    // Use SHA-256 for collision-resistant keys
    const encoder = new TextEncoder();
    const data = encoder.encode(`${model}|${effort}|${normalized}`);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hash = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
    return `${model}_${effort}_${hash}`;
  }

  /**
   * Save cache to localStorage with mutex for concurrent access
   */
  private async save(): Promise<void> {
    // If a save is in progress, queue this one
    if (this.saveMutex) {
      return new Promise<void>((resolve) => {
        this.saveQueue.push(resolve);
      });
    }

    this.saveMutex = true;
    try {
      // Implement LRU eviction if over limit
      if (this.cache.size > MAX_ENTRIES) {
        const entries = Array.from(this.cache.entries());
        // Sort by timestamp (oldest first) and hitCount (least used first)
        entries.sort((a, b) => {
          // Prioritize keeping entries with higher hit counts
          if (a[1].hitCount !== b[1].hitCount) {
            return a[1].hitCount - b[1].hitCount;
          }
          return a[1].timestamp - b[1].timestamp;
        });

        // Remove oldest/least used entries
        const toRemove = entries.slice(0, this.cache.size - MAX_ENTRIES);
        for (const [key] of toRemove) {
          this.cache.delete(key);
        }
      }

      // Add version to each entry
      const obj: Record<string, CacheEntry & { version: number }> = {};
      for (const [key, entry] of this.cache.entries()) {
        obj[key] = { ...entry, version: CACHE_VERSION };
      }

      const json = JSON.stringify(obj);

      // Check size before saving
      if (json.length > 4.5 * 1024 * 1024) { // 4.5MB limit (leave room for other localStorage)
        console.warn('[Learning Cache] Cache too large, trimming...');
        // Remove oldest entries until under limit
        const entries = Array.from(this.cache.entries());
        entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
        while (JSON.stringify(Object.fromEntries(entries.map(([k, v]) => [k, { ...v, version: CACHE_VERSION }]))).length > 4.5 * 1024 * 1024 && entries.length > 0) {
          this.cache.delete(entries.shift()![0]);
        }
      }

      localStorage.setItem(CACHE_KEY, json);
    } catch (error) {
      console.warn('Failed to save learning cache:', error);
    } finally {
      this.saveMutex = false;
      // Process queued saves
      while (this.saveQueue.length > 0) {
        const resolve = this.saveQueue.shift()!;
        // Trigger another save for the next in queue
        this.save().then(resolve);
      }
    }
  }

  /**
   * Check if a cached response exists for the question
   * Returns the cached answer if found, null otherwise
   */
  async getCachedResponse(question: string, model: string = 'krypton-1.1', effort: string = 'low'): Promise<string | null> {
    await this.init();

    const key = await this.getCacheKey(question, model, effort);
    const entry = this.cache.get(key);

    if (entry) {
      // Increment hit count
      entry.hitCount++;
      entry.timestamp = Date.now(); // Update timestamp for LRU
      // Don't await save to avoid blocking
      this.save();
      console.log(`[Learning Cache] HIT: "${question.substring(0, 50)}..." (hits: ${entry.hitCount})`);
      return entry.answer;
    }

    console.log(`[Learning Cache] MISS: "${question.substring(0, 50)}..."`);
    return null;
  }

  /**
   * Store a new question-answer pair in the cache
   * Only caches responses under MAX_RESPONSE_SIZE
   */
  async cacheResponse(question: string, answer: string, model: string = 'krypton-1.1', effort: string = 'low'): Promise<void> {
    // Skip caching if response is too large
    if (answer.length > MAX_RESPONSE_SIZE) {
      console.log(`[Learning Cache] SKIPPED (too large): "${question.substring(0, 50)}..." (${answer.length} chars)`);
      return;
    }

    await this.init();

    const normalized = question.toLowerCase().trim().replace(/\s+/g, ' ');
    const key = await this.getCacheKey(question, model, effort);

    const entry: CacheEntry = {
      question,
      normalizedQuestion: normalized,
      answer,
      timestamp: Date.now(),
      hitCount: 0,
      model,
      effort,
    };

    this.cache.set(key, entry);
    await this.save();
    console.log(`[Learning Cache] STORED: "${question.substring(0, 50)}..."`);
  }

  /**
   * Get cache statistics
   */
  async getStats(): Promise<CacheStats> {
    await this.init();

    let totalHits = 0;
    let oldestEntry: number | null = null;
    let newestEntry: number | null = null;

    for (const entry of this.cache.values()) {
      totalHits += entry.hitCount;
      if (oldestEntry === null || entry.timestamp < oldestEntry) {
        oldestEntry = entry.timestamp;
      }
      if (newestEntry === null || entry.timestamp > newestEntry) {
        newestEntry = entry.timestamp;
      }
    }

    // Estimate storage size
    const stored = localStorage.getItem(CACHE_KEY);
    const storageSizeKB = stored ? Math.round(stored.length / 1024) : 0;

    return {
      totalEntries: this.cache.size,
      totalHits,
      oldestEntry,
      newestEntry,
      storageSizeKB,
    };
  }

  /**
   * Clear the entire cache
   */
  async clearCache(): Promise<void> {
    this.cache.clear();
    try {
      localStorage.removeItem(CACHE_KEY);
    } catch (error) {
      console.warn('Failed to clear learning cache:', error);
    }
    console.log('[Learning Cache] CLEARED');
  }

  /**
   * Remove a specific entry by question
   */
  async removeEntry(question: string, model: string = 'krypton-1.1', effort: string = 'low'): Promise<boolean> {
    await this.init();
    const key = await this.getCacheKey(question, model, effort);
    const deleted = this.cache.delete(key);
    if (deleted) {
      await this.save();
    }
    return deleted;
  }

  /**
   * Get all cached questions (for debugging/admin)
   */
  async getAllQuestions(): Promise<string[]> {
    await this.init();
    return Array.from(this.cache.values()).map(e => e.question);
  }

  /**
   * Export cache as JSON (for backup/sharing)
   */
  async exportCache(): Promise<string> {
    await this.init();
    const obj: Record<string, CacheEntry & { version: number }> = {};
    for (const [key, entry] of this.cache.entries()) {
      obj[key] = { ...entry, version: CACHE_VERSION };
    }
    return JSON.stringify(obj, null, 2);
  }

  /**
   * Import cache from JSON
   */
  async importCache(json: string): Promise<number> {
    try {
      const parsed = JSON.parse(json) as Record<string, CacheEntry & { version?: number }>;
      let imported = 0;
      const now = Date.now();
      const ttlMs = TTL_DAYS * 24 * 60 * 60 * 1000;

      for (const [key, entry] of Object.entries(parsed)) {
        // Check version compatibility and TTL
        if (entry.version === CACHE_VERSION && now - entry.timestamp < ttlMs) {
          this.cache.set(key, entry);
          imported++;
        }
      }

      await this.save();
      return imported;
    } catch (error) {
      console.error('Failed to import cache:', error);
      return 0;
    }
  }
}

export const learningCacheService = new LearningCacheService();