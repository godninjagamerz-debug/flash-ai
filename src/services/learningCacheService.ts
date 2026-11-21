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
const SIMILARITY_THRESHOLD = 0.85; // For fuzzy matching (future enhancement)

class LearningCacheService {
  private cache: Map<string, CacheEntry> = new Map();
  private initialized = false;

  /**
   * Initialize the cache from localStorage
   */
  private async init(): Promise<void> {
    if (this.initialized) return;

    try {
      const stored = localStorage.getItem(CACHE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Record<string, CacheEntry>;
        // Filter out expired entries
        const now = Date.now();
        const ttlMs = TTL_DAYS * 24 * 60 * 60 * 1000;

        for (const [key, entry] of Object.entries(parsed)) {
          if (now - entry.timestamp < ttlMs) {
            this.cache.set(key, entry);
          }
        }

        // If we cleaned up expired entries, save back
        if (this.cache.size !== Object.keys(parsed).length) {
          this.save();
        }
      }
    } catch (error) {
      console.warn('Failed to load learning cache:', error);
      this.cache.clear();
    }

    this.initialized = true;
  }

  /**
   * Generate a cache key from a question
   */
  private getCacheKey(question: string, model: string, effort: string): string {
    // Normalize: lowercase, trim, remove extra whitespace
    const normalized = question.toLowerCase().trim().replace(/\s+/g, ' ');
    // Simple hash for the key
    let hash = 0;
    for (let i = 0; i < normalized.length; i++) {
      const char = normalized.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return `${model}_${effort}_${Math.abs(hash).toString(36)}`;
  }

  /**
   * Save cache to localStorage
   */
  private save(): void {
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

      const obj = Object.fromEntries(this.cache);
      localStorage.setItem(CACHE_KEY, JSON.stringify(obj));
    } catch (error) {
      console.warn('Failed to save learning cache:', error);
    }
  }

  /**
   * Check if a cached response exists for the question
   * Returns the cached answer if found, null otherwise
   */
  async getCachedResponse(question: string, model: string = 'zevzenith-1.2', effort: string = 'low'): Promise<string | null> {
    await this.init();

    const key = this.getCacheKey(question, model, effort);
    const entry = this.cache.get(key);

    if (entry) {
      // Increment hit count
      entry.hitCount++;
      entry.timestamp = Date.now(); // Update timestamp for LRU
      this.save();
      console.log(`[Learning Cache] HIT: "${question.substring(0, 50)}..." (hits: ${entry.hitCount})`);
      return entry.answer;
    }

    console.log(`[Learning Cache] MISS: "${question.substring(0, 50)}..."`);
    return null;
  }

  /**
   * Store a new question-answer pair in the cache
   */
  async cacheResponse(question: string, answer: string, model: string = 'zevzenith-1.2', effort: string = 'low'): Promise<void> {
    await this.init();

    const normalized = question.toLowerCase().trim().replace(/\s+/g, ' ');
    const key = this.getCacheKey(question, model, effort);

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
    this.save();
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
  async removeEntry(question: string, model: string = 'zevzenith-1.2', effort: string = 'low'): Promise<boolean> {
    await this.init();
    const key = this.getCacheKey(question, model, effort);
    const deleted = this.cache.delete(key);
    if (deleted) {
      this.save();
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
    return JSON.stringify(Object.fromEntries(this.cache), null, 2);
  }

  /**
   * Import cache from JSON
   */
  async importCache(json: string): Promise<number> {
    try {
      const parsed = JSON.parse(json) as Record<string, CacheEntry>;
      let imported = 0;
      const now = Date.now();
      const ttlMs = TTL_DAYS * 24 * 60 * 60 * 1000;

      for (const [key, entry] of Object.entries(parsed)) {
        if (now - entry.timestamp < ttlMs) {
          this.cache.set(key, entry);
          imported++;
        }
      }

      this.save();
      return imported;
    } catch (error) {
      console.error('Failed to import cache:', error);
      return 0;
    }
  }
}

export const learningCacheService = new LearningCacheService();