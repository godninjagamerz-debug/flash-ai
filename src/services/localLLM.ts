/**
 * Zevronat AI Local LLM Service
 *
 * Connects to local LLM servers (Ollama, LM Studio, KoboldCPP, etc.)
 * running on the user's machine. Allows using your own models offline.
 */

export interface LocalModel {
  name: string;
  modified_at: string;
  size: number;
  digest: string;
  details?: {
    format: string;
    family: string;
    families: string[];
    parameter_size: string;
    quantization_level: string;
  };
}

export interface LocalLLMConfig {
  baseUrl: string;           // e.g., "http://localhost:11434" (Ollama) or "http://localhost:1234" (LM Studio)
  provider: 'ollama' | 'lmstudio' | 'koboldcpp' | 'text-generation-webui' | 'custom';
  timeout: number;           // Request timeout in ms
  defaultModel?: string;     // Preferred model name
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LocalLLMResponse {
  text: string;
  model: string;
  tokensUsed?: number;
  durationMs: number;
}

// Default configs for popular local LLM servers
export const LOCAL_LLM_PRESETS: Record<string, Omit<LocalLLMConfig, 'baseUrl'>> = {
  ollama: {
    provider: 'ollama',
    timeout: 120000,
    defaultModel: 'llama3.2:3b',
  },
  lmstudio: {
    provider: 'lmstudio',
    timeout: 120000,
    defaultModel: 'auto',
  },
  koboldcpp: {
    provider: 'koboldcpp',
    timeout: 120000,
    defaultModel: 'auto',
  },
  'text-generation-webui': {
    provider: 'text-generation-webui',
    timeout: 120000,
    defaultModel: 'auto',
  },
};

class LocalLLMService {
  private config: LocalLLMConfig | null = null;
  private availableModels: LocalModel[] = [];
  private isConnected = false;
  private lastHealthCheck = 0;

  /**
   * Configure the local LLM connection
   */
  configure(config: LocalLLMConfig): void {
    this.config = config;
    this.isConnected = false;
    this.availableModels = [];
    localStorage.setItem('zevronat_local_llm_config', JSON.stringify(config));
    console.log('[LocalLLM] Configured:', config);
  }

  /**
   * Load saved config from localStorage
   */
  loadSavedConfig(): LocalLLMConfig | null {
    try {
      const saved = localStorage.getItem('zevronat_local_llm_config');
      if (saved) {
        this.config = JSON.parse(saved);
        console.log('[LocalLLM] Loaded saved config:', this.config);
        return this.config;
      }
    } catch (e) {
      console.warn('[LocalLLM] Failed to load saved config:', e);
    }
    return null;
  }

  /**
   * Get current config
   */
  getConfig(): LocalLLMConfig | null {
    return this.config;
  }

  /**
   * Check if local LLM server is reachable
   */
  async healthCheck(): Promise<boolean> {
    if (!this.config) return false;

    const now = Date.now();
    // Cache health check for 30 seconds
    if (this.isConnected && now - this.lastHealthCheck < 30000) {
      return true;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      let healthUrl = '';
      switch (this.config.provider) {
        case 'ollama':
          healthUrl = `${this.config.baseUrl}/api/tags`;
          break;
        case 'lmstudio':
        case 'koboldcpp':
        case 'text-generation-webui':
        case 'custom':
          healthUrl = `${this.config.baseUrl}/v1/models`;
          break;
      }

      const response = await fetch(healthUrl, {
        method: 'GET',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      this.isConnected = response.ok;
      this.lastHealthCheck = now;

      if (this.isConnected) {
        await this.fetchModels();
      }

      return this.isConnected;
    } catch (e) {
      this.isConnected = false;
      this.lastHealthCheck = now;
      console.log('[LocalLLM] Health check failed:', e);
      return false;
    }
  }

  /**
   * Fetch available models from the server
   */
  async fetchModels(): Promise<LocalModel[]> {
    if (!this.config) return [];

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      let modelsUrl = '';
      let parseModels: (data: any) => LocalModel[];

      switch (this.config.provider) {
        case 'ollama':
          modelsUrl = `${this.config.baseUrl}/api/tags`;
          parseModels = (data) => data.models || [];
          break;
        case 'lmstudio':
        case 'koboldcpp':
        case 'text-generation-webui':
        case 'custom':
          modelsUrl = `${this.config.baseUrl}/v1/models`;
          parseModels = (data) => (data.data || []).map((m: any) => ({
            name: m.id,
            modified_at: new Date().toISOString(),
            size: 0,
            digest: '',
            details: undefined,
          }));
          break;
      }

      const response = await fetch(modelsUrl, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        this.availableModels = parseModels(data);
        console.log('[LocalLLM] Available models:', this.availableModels.map(m => m.name));
      }
    } catch (e) {
      console.warn('[LocalLLM] Failed to fetch models:', e);
    }

    return this.availableModels;
  }

  /**
   * Get cached available models
   */
  getAvailableModels(): LocalModel[] {
    return this.availableModels;
  }

  /**
   * Check if a specific model is available
   */
  hasModel(modelName: string): boolean {
    return this.availableModels.some(m =>
      m.name === modelName ||
      m.name.includes(modelName) ||
      modelName.includes(m.name)
    );
  }

  /**
   * Send chat completion request to local LLM (non-streaming)
   */
  async chatCompletion(
    messages: ChatMessage[],
    options?: {
      model?: string;
      temperature?: number;
      maxTokens?: number;
      signal?: AbortSignal;
      onChunk?: (chunk: string) => void;
    }
  ): Promise<LocalLLMResponse> {
    return this.chatCompletionInternal(messages, { ...options, stream: false });
  }

  /**
   * Send chat completion request to local LLM (streaming via async generator)
   */
  async *chatCompletionStream(
    messages: ChatMessage[],
    options?: {
      model?: string;
      temperature?: number;
      maxTokens?: number;
      signal?: AbortSignal;
      onChunk?: (chunk: string) => void;
    }
  ): AsyncGenerator<string, LocalLLMResponse, unknown> {
    if (!this.config) {
      throw new Error('Local LLM not configured');
    }

    const startTime = Date.now();
    const model = options?.model || this.config.defaultModel || this.availableModels[0]?.name;

    if (!model) {
      throw new Error('No model specified and no default model available');
    }

    const abortController = new AbortController();
    const signal = options?.signal;
    
    // If an external signal is provided, listen for its abort
    if (signal) {
      if (signal.aborted) {
        abortController.abort();
      } else {
        signal.addEventListener('abort', () => abortController.abort(), { once: true });
      }
    }
    
    const timeoutId = setTimeout(() => abortController.abort(), this.config.timeout);

    try {
      let url = '';
      let body: any;
      let parseStream: (chunk: string) => string | null;

      switch (this.config.provider) {
        case 'ollama': {
          url = `${this.config.baseUrl}/api/chat`;
          body = {
            model,
            messages,
            stream: true,
            options: {
              temperature: options?.temperature ?? 0.7,
              num_predict: options?.maxTokens ?? 4096,
            },
          };
          parseStream = (chunk) => {
            try {
              const parsed = JSON.parse(chunk);
              return parsed.message?.content || null;
            } catch {
              return null;
            }
          };
          break;
        }
        case 'lmstudio':
        case 'koboldcpp':
        case 'text-generation-webui':
        case 'custom': {
          url = `${this.config.baseUrl}/v1/chat/completions`;
          body = {
            model,
            messages,
            stream: true,
            temperature: options?.temperature ?? 0.7,
            max_tokens: options?.maxTokens ?? 4096,
          };
          parseStream = (chunk) => {
            if (!chunk.startsWith('data: ')) return null;
            const dataStr = chunk.slice(6).trim();
            if (dataStr === '[DONE]') return null;
            try {
              const parsed = JSON.parse(dataStr);
              return parsed.choices?.[0]?.delta?.content || null;
            } catch {
              return null;
            }
          };
          break;
        }
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
        signal: abortController.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errText = await response.text().catch(() => response.statusText);
        throw new Error(`Local LLM error (${response.status}): ${errText}`);
      }

      // Streaming response via async generator
      const reader = response.body?.getReader();
      if (!reader) throw new Error('No reader available');

      const decoder = new TextDecoder();
      let buffer = '';
      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const chunk = parseStream(line.trim());
          if (chunk) {
            fullText += chunk;
            yield chunk;
          }
        }
      }

      return {
        text: fullText,
        model,
        durationMs: Date.now() - startTime,
      };
    } catch (e) {
      clearTimeout(timeoutId);
      if (e instanceof Error && e.name === 'AbortError') {
        throw new Error('Request timeout - local model took too long to respond');
      }
      throw e;
    }
  }

  /**
   * Internal method for both streaming and non-streaming
   */
  private async chatCompletionInternal(
    messages: ChatMessage[],
    options: {
      model?: string;
      temperature?: number;
      maxTokens?: number;
      stream?: boolean;
      signal?: AbortSignal;
      onChunk?: (chunk: string) => void;
    }
  ): Promise<LocalLLMResponse> {
    if (!this.config) {
      throw new Error('Local LLM not configured');
    }

    const startTime = Date.now();
    const model = options?.model || this.config.defaultModel || this.availableModels[0]?.name;

    if (!model) {
      throw new Error('No model specified and no default model available');
    }

    const abortController = new AbortController();
    const signal = options?.signal;
    
    // If an external signal is provided, listen for its abort
    if (signal) {
      if (signal.aborted) {
        abortController.abort();
      } else {
        signal.addEventListener('abort', () => abortController.abort(), { once: true });
      }
    }
    
    const timeoutId = setTimeout(() => abortController.abort(), this.config.timeout);

    try {
      let url = '';
      let body: any;
      let parseStream: (chunk: string) => string | null;

      switch (this.config.provider) {
        case 'ollama': {
          url = `${this.config.baseUrl}/api/chat`;
          body = {
            model,
            messages,
            stream: options?.stream ?? true,
            options: {
              temperature: options?.temperature ?? 0.7,
              num_predict: options?.maxTokens ?? 4096,
            },
          };
          parseStream = (chunk) => {
            try {
              const parsed = JSON.parse(chunk);
              return parsed.message?.content || null;
            } catch {
              return null;
            }
          };
          break;
        }
        case 'lmstudio':
        case 'koboldcpp':
        case 'text-generation-webui':
        case 'custom': {
          url = `${this.config.baseUrl}/v1/chat/completions`;
          body = {
            model,
            messages,
            stream: options?.stream ?? true,
            temperature: options?.temperature ?? 0.7,
            max_tokens: options?.maxTokens ?? 4096,
          };
          parseStream = (chunk) => {
            if (!chunk.startsWith('data: ')) return null;
            const dataStr = chunk.slice(6).trim();
            if (dataStr === '[DONE]') return null;
            try {
              const parsed = JSON.parse(dataStr);
              return parsed.choices?.[0]?.delta?.content || null;
            } catch {
              return null;
            }
          };
          break;
        }
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
        signal: abortController.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errText = await response.text().catch(() => response.statusText);
        throw new Error(`Local LLM error (${response.status}): ${errText}`);
      }

      if (!options?.stream) {
        const data = await response.json();
        let text = '';
        if (this.config.provider === 'ollama') {
          text = data.message?.content || '';
        } else {
          text = data.choices?.[0]?.message?.content || '';
        }
        return {
          text,
          model,
          tokensUsed: data.eval_count || data.usage?.total_tokens,
          durationMs: Date.now() - startTime,
        };
      }

      // Streaming response (collect all for non-generator use)
      const reader = response.body?.getReader();
      if (!reader) throw new Error('No reader available');

      const decoder = new TextDecoder();
      let buffer = '';
      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const chunk = parseStream(line.trim());
          if (chunk) {
            fullText += chunk;
            options?.onChunk?.(chunk);
          }
        }
      }

      return {
        text: fullText,
        model,
        durationMs: Date.now() - startTime,
      };
    } catch (e) {
      clearTimeout(timeoutId);
      if (e instanceof Error && e.name === 'AbortError') {
        throw new Error('Request timeout - local model took too long to respond');
      }
      throw e;
    }
  }

  /**
   * Get connection status
   */
  getStatus(): { connected: boolean; config: LocalLLMConfig | null; models: LocalModel[] } {
    return {
      connected: this.isConnected,
      config: this.config,
      models: this.availableModels,
    };
  }

  /**
   * Disconnect and clear config
   */
  disconnect(): void {
    this.config = null;
    this.availableModels = [];
    this.isConnected = false;
    localStorage.removeItem('zevronat_local_llm_config');
    console.log('[LocalLLM] Disconnected');
  }
}

export const localLLMService = new LocalLLMService();

// Initialize from saved config on load
if (typeof window !== 'undefined') {
  localLLMService.loadSavedConfig();
}