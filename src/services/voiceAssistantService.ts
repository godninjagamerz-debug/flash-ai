/**
 * Voice Assistant Service - Zevronat AI Voice Mode
 *
 * Supports multiple voice providers:
 * 1. Web Speech API (Browser built-in) - Free, no setup required
 * 2. Google AI Studio Live API - High quality, requires API key
 *
 * Features:
 * - SpeechSynthesis Web API with automated browser voice matching
 * - Google AI Studio Live API integration for premium voice
 * - Procedural Web Audio API sound synthesis fallback
 * - Real-time audio waveform emission for visualizer animations
 * - LocalStorage persistence for user preferences
 */

export type VoiceProvider = 'browser' | 'google-ai-studio';

export interface VoiceProfile {
  id: string;
  name: string;
  provider: VoiceProvider;
  description: string;
  avatarIcon: string;
  tag: string;
  pitch: number;
  rate: number;
  gender: 'female' | 'male' | 'neutral';
  preferredVoiceNames: string[];
  sampleQuote: string;
  accentColor: string;
  // Google AI Studio specific
  googleVoiceName?: string;
  googleModel?: string;
}

export const VOICE_PROFILES: VoiceProfile[] = [
  // Browser-based voices (free, no API key needed)
  {
    id: 'zevronat_natural',
    name: 'Zevronat Natural',
    provider: 'browser',
    description: 'Natural, balanced voice optimized for clarity',
    avatarIcon: '🎙️',
    tag: 'Default',
    pitch: 1.0,
    rate: 1.0,
    gender: 'neutral',
    preferredVoiceNames: ['Google US English', 'Microsoft Zira', 'Samantha', 'Karen', 'Victoria', 'Alex', 'Daniel'],
    sampleQuote: "Hello! I'm Zevronat AI, powered by Zevzenith 1.2. How can I help you today?",
    accentColor: '#6366F1',
  },
  {
    id: 'zevronat_warm',
    name: 'Zevronat Warm',
    provider: 'browser',
    description: 'Friendly, conversational tone for casual chats',
    avatarIcon: '🌸',
    tag: 'Conversational',
    pitch: 1.05,
    rate: 0.98,
    gender: 'female',
    preferredVoiceNames: ['Samantha', 'Google US English', 'Microsoft Zira', 'Karen', 'Victoria', 'Moira', 'Tessa'],
    sampleQuote: "Hi there! Ready to explore ideas together?",
    accentColor: '#EC4899',
  },
  {
    id: 'zevronat_professional',
    name: 'Zevronat Professional',
    provider: 'browser',
    description: 'Clear, articulate voice for technical content',
    avatarIcon: '📡',
    tag: 'Professional',
    pitch: 0.95,
    rate: 1.02,
    gender: 'male',
    preferredVoiceNames: ['Google UK English Male', 'Daniel', 'Microsoft David', 'Alex', 'Fred', 'Oliver', 'Bruce'],
    sampleQuote: "Zevronat AI initialized. Providing accurate, structured information.",
    accentColor: '#06B6D4',
  },
  {
    id: 'zevronat_energetic',
    name: 'Zevronat Energetic',
    provider: 'browser',
    description: 'Upbeat, enthusiastic voice for creative work',
    avatarIcon: '⚡',
    tag: 'Energetic',
    pitch: 1.1,
    rate: 1.1,
    gender: 'female',
    preferredVoiceNames: ['Victoria', 'Google US English', 'Samantha', 'Agnes', 'Karen'],
    sampleQuote: "Let's build something amazing together!",
    accentColor: '#F59E0B',
  },
  {
    id: 'zevronat_deep',
    name: 'Zevronat Deep',
    provider: 'browser',
    description: 'Rich, authoritative voice for focused work',
    avatarIcon: '🪐',
    tag: 'Deep',
    pitch: 0.8,
    rate: 0.95,
    gender: 'male',
    preferredVoiceNames: ['Oliver', 'Google UK English Male', 'Microsoft Mark', 'Ralph', 'Tom', 'Daniel'],
    sampleQuote: "Systems ready. Awaiting your directive.",
    accentColor: '#8B5CF6',
  },
  // Google AI Studio voices (premium, requires API key)
  {
    id: 'google_chirp3_hd_zephyr',
    name: 'Zephyr (Chirp 3 HD)',
    provider: 'google-ai-studio',
    description: 'Bright, clear voice with natural prosody',
    avatarIcon: '🌬️',
    tag: 'Chirp 3 HD',
    pitch: 1.0,
    rate: 1.0,
    gender: 'female',
    preferredVoiceNames: [],
    sampleQuote: "Speaking with Google's latest Chirp 3 HD technology.",
    accentColor: '#4285F4',
    googleVoiceName: 'en-US-Chirp3-HD-Zephyr',
    googleModel: 'gemini-2.0-flash-live-001',
  },
  {
    id: 'google_chirp3_hd_puck',
    name: 'Puck (Chirp 3 HD)',
    provider: 'google-ai-studio',
    description: 'Warm, friendly voice with excellent clarity',
    avatarIcon: '🎯',
    tag: 'Chirp 3 HD',
    pitch: 1.0,
    rate: 1.0,
    gender: 'male',
    preferredVoiceNames: [],
    sampleQuote: "High-definition voice synthesis from Google AI.",
    accentColor: '#4285F4',
    googleVoiceName: 'en-US-Chirp3-HD-Puck',
    googleModel: 'gemini-2.0-flash-live-001',
  },
  {
    id: 'google_chirp3_hd_charon',
    name: 'Charon (Chirp 3 HD)',
    provider: 'google-ai-studio',
    description: 'Deep, authoritative voice for professional use',
    avatarIcon: '🌊',
    tag: 'Chirp 3 HD',
    pitch: 1.0,
    rate: 1.0,
    gender: 'male',
    preferredVoiceNames: [],
    sampleQuote: "Premium voice quality from Google's Chirp 3 HD.",
    accentColor: '#4285F4',
    googleVoiceName: 'en-US-Chirp3-HD-Charon',
    googleModel: 'gemini-2.0-flash-live-001',
  },
  {
    id: 'google_chirp3_hd_koe',
    name: 'Koe (Chirp 3 HD)',
    provider: 'google-ai-studio',
    description: 'Soft, gentle voice for relaxed conversation',
    avatarIcon: '🍃',
    tag: 'Chirp 3 HD',
    pitch: 1.0,
    rate: 1.0,
    gender: 'female',
    preferredVoiceNames: [],
    sampleQuote: "Gentle, natural speech synthesis.",
    accentColor: '#4285F4',
    googleVoiceName: 'en-US-Chirp3-HD-Koe',
    googleModel: 'gemini-2.0-flash-live-001',
  },
  {
    id: 'google_chirp3_hd_fenrir',
    name: 'Fenrir (Chirp 3 HD)',
    provider: 'google-ai-studio',
    description: 'Strong, confident voice for presentations',
    avatarIcon: '🐺',
    tag: 'Chirp 3 HD',
    pitch: 1.0,
    rate: 1.0,
    gender: 'male',
    preferredVoiceNames: [],
    sampleQuote: "Powerful voice synthesis for any content.",
    accentColor: '#4285F4',
    googleVoiceName: 'en-US-Chirp3-HD-Fenrir',
    googleModel: 'gemini-2.0-flash-live-001',
  },
  {
    id: 'google_chirp3_hd_leda',
    name: 'Leda (Chirp 3 HD)',
    provider: 'google-ai-studio',
    description: 'Expressive, dynamic voice for storytelling',
    avatarIcon: '✨',
    tag: 'Chirp 3 HD',
    pitch: 1.0,
    rate: 1.0,
    gender: 'female',
    preferredVoiceNames: [],
    sampleQuote: "Expressive narration with Chirp 3 HD quality.",
    accentColor: '#4285F4',
    googleVoiceName: 'en-US-Chirp3-HD-Leda',
    googleModel: 'gemini-2.0-flash-live-001',
  },
  {
    id: 'google_chirp3_hd_orcus',
    name: 'Orcus (Chirp 3 HD)',
    provider: 'google-ai-studio',
    description: 'Rich, resonant voice for deep content',
    avatarIcon: '🏛️',
    tag: 'Chirp 3 HD',
    pitch: 1.0,
    rate: 1.0,
    gender: 'male',
    preferredVoiceNames: [],
    sampleQuote: "Deep, resonant voice from Google's latest models.",
    accentColor: '#4285F4',
    googleVoiceName: 'en-US-Chirp3-HD-Orcus',
    googleModel: 'gemini-2.0-flash-live-001',
  },
  {
    id: 'google_chirp3_hd_aoede',
    name: 'Aoede (Chirp 3 HD)',
    provider: 'google-ai-studio',
    description: 'Melodic, artistic voice for creative work',
    avatarIcon: '🎵',
    tag: 'Chirp 3 HD',
    pitch: 1.0,
    rate: 1.0,
    gender: 'female',
    preferredVoiceNames: [],
    sampleQuote: "Artistic voice synthesis for creative projects.",
    accentColor: '#4285F4',
    googleVoiceName: 'en-US-Chirp3-HD-Aoede',
    googleModel: 'gemini-2.0-flash-live-001',
  },
];

class VoiceAssistantService {
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private currentVoiceId: string = 'zevronat_natural';
  private speechRate: number = 1.0;
  private isAutoPlayEnabled: boolean = false;
  private audioCtx: AudioContext | null = null;
  private listeners: Set<(speaking: boolean, messageId: string | null) => void> = new Set();
  private currentlySpeakingMessageId: string | null = null;
  private googleApiKey: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const savedVoice = localStorage.getItem('zevronat_selected_voice_id');
      if (savedVoice && VOICE_PROFILES.some((v) => v.id === savedVoice)) {
        this.currentVoiceId = savedVoice;
      } else {
        this.currentVoiceId = 'zevronat_natural';
      }
      const savedRate = localStorage.getItem('zevronat_voice_speed');
      if (savedRate) {
        this.speechRate = parseFloat(savedRate) || 1.0;
      }
      this.isAutoPlayEnabled = localStorage.getItem('zevronat_voice_autoplay') === 'true';

      // Load Google AI Studio API key
      this.googleApiKey = localStorage.getItem('zevronat_google_ai_studio_key');

      // Pre-warm voices
      if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = () => {
          window.speechSynthesis.getVoices();
        };
      }
    }
  }

  public getProfiles(): VoiceProfile[] {
    return VOICE_PROFILES;
  }

  public getCurrentProfile(): VoiceProfile {
    return (
      VOICE_PROFILES.find((v) => v.id === this.currentVoiceId) ||
      VOICE_PROFILES[0]
    );
  }

  public setVoiceProfile(id: string): void {
    if (VOICE_PROFILES.some((v) => v.id === id)) {
      this.currentVoiceId = id;
      localStorage.setItem('zevronat_selected_voice_id', id);
    }
  }

  public getSpeechRate(): number {
    return this.speechRate;
  }

  public setSpeechRate(rate: number): void {
    this.speechRate = Math.max(0.5, Math.min(2.0, rate));
    localStorage.setItem('zevronat_voice_speed', this.speechRate.toString());
  }

  public isAutoPlay(): boolean {
    return this.isAutoPlayEnabled;
  }

  public setAutoPlay(enabled: boolean): void {
    this.isAutoPlayEnabled = enabled;
    localStorage.setItem('zevronat_voice_autoplay', enabled.toString());
  }

  // Google AI Studio API key management
  public setGoogleApiKey(key: string): void {
    this.googleApiKey = key;
    localStorage.setItem('zevronat_google_ai_studio_key', key);
  }

  public getGoogleApiKey(): string | null {
    return this.googleApiKey;
  }

  public hasGoogleApiKey(): boolean {
    return !!this.googleApiKey;
  }

  public clearGoogleApiKey(): void {
    this.googleApiKey = null;
    localStorage.removeItem('zevronat_google_ai_studio_key');
  }

  public subscribe(listener: (speaking: boolean, messageId: string | null) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(speaking: boolean, messageId: string | null) {
    this.currentlySpeakingMessageId = speaking ? messageId : null;
    this.listeners.forEach((l) => l(speaking, this.currentlySpeakingMessageId));
  }

  public isSpeaking(): boolean {
    if (typeof window === 'undefined') return false;
    return Boolean(window.speechSynthesis?.speaking || this.currentlySpeakingMessageId);
  }

  public getSpeakingMessageId(): string | null {
    return this.currentlySpeakingMessageId;
  }

  public stop(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.notify(false, null);
  }

  /**
   * Cleans markdown symbols and code blocks so speech reads smoothly
   */
  public cleanTextForSpeech(text: string): string {
    return text
      .replace(/```[\s\S]*?```/g, ' Code snippet omitted for voice playback. ')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/#{1,6}\s+/g, '')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, '')
      .replace(/>\s+/g, '')
      .replace(/---+/g, '')
      .replace(/\n+/g, ' ')
      .trim();
  }

  /**
   * Speaks the provided text using the selected voice profile
   */
  public speak(
    rawText: string,
    messageId?: string,
    overrideVoiceId?: string
  ): Promise<void> {
    return new Promise(async (resolve) => {
      if (typeof window === 'undefined') {
        resolve();
        return;
      }

      this.stop();

      const text = this.cleanTextForSpeech(rawText);
      if (!text) {
        resolve();
        return;
      }

      const activeVoice =
        VOICE_PROFILES.find((v) => v.id === (overrideVoiceId || this.currentVoiceId)) ||
        VOICE_PROFILES[0];

      // Use Google AI Studio Live API if available and configured
      if (activeVoice.provider === 'google-ai-studio' && this.googleApiKey) {
        await this.speakWithGoogleLiveAPI(text, activeVoice, messageId);
        resolve();
        return;
      }

      // Fallback to browser SpeechSynthesis
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        const availableVoices = window.speechSynthesis.getVoices();

        // Match preferred voice name from OS
        let matchedVoice: SpeechSynthesisVoice | null = null;
        for (const pref of activeVoice.preferredVoiceNames) {
          const found = availableVoices.find(
            (v) => v.name.toLowerCase().includes(pref.toLowerCase()) && v.lang.startsWith('en')
          );
          if (found) {
            matchedVoice = found;
            break;
          }
        }

        if (!matchedVoice && availableVoices.length > 0) {
          // Fallback to any English voice
          matchedVoice = availableVoices.find((v) => v.lang.startsWith('en')) || availableVoices[0];
        }

        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }

        utterance.pitch = activeVoice.pitch;
        utterance.rate = activeVoice.rate * this.speechRate;

        utterance.onstart = () => {
          this.notify(true, messageId || 'preview');
        };

        utterance.onend = () => {
          this.notify(false, null);
          resolve();
        };

        utterance.onerror = (e) => {
          console.warn('Speech synthesis notice:', e);
          this.notify(false, null);
          resolve();
        };

        this.currentUtterance = utterance;
        window.speechSynthesis.speak(utterance);
      } else {
        // Fallback procedural acoustic chime
        this.playProceduralVoiceTone(activeVoice);
        resolve();
      }
    });
  }

  /**
   * Speak using Google AI Studio Live API (Gemini 2.0 Flash Live)
   */
  private async speakWithGoogleLiveAPI(text: string, voice: VoiceProfile, messageId?: string): Promise<void> {
    if (!this.googleApiKey || !voice.googleVoiceName) {
      console.warn('Google AI Studio key or voice not configured, falling back to browser TTS');
      // Fall through to browser TTS
      return this.speak(text, messageId, 'zevronat_natural');
    }

    this.notify(true, messageId || 'preview');

    try {
      // Use the Live API endpoint for streaming TTS
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${voice.googleModel || 'gemini-2.0-flash-live-001'}:streamGenerateContent?alt=sse&key=${encodeURIComponent(this.googleApiKey)}`;

      const requestBody = JSON.stringify({
        contents: [{
          role: 'user',
          parts: [{ text: `Speak this naturally: ${text}` }]
        }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: voice.googleVoiceName
              }
            }
          },
          temperature: 0.7,
        },
      });

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: requestBody,
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => response.statusText);
        console.warn('Google Live API error:', response.status, errText);
        throw new Error(`Google Live API error: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Stream reader not supported.');

      const decoder = new TextDecoder();
      let buffer = '';

      // For audio playback, we'll use Web Audio API
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) throw new Error('Web Audio API not supported');

      if (!this.audioCtx) this.audioCtx = new AudioContextClass();
      if (this.audioCtx.state === 'suspended') await this.audioCtx.resume();

      // Collect audio chunks
      const audioChunks: Float32Array[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const dataStr = trimmed.slice(5).trim();
          if (!dataStr || dataStr === '[DONE]') continue;

          try {
            const parsed = JSON.parse(dataStr);
            const parts = parsed?.candidates?.[0]?.content?.parts;
            if (Array.isArray(parts)) {
              for (const part of parts) {
                if (part?.inlineData?.data && part.inlineData.mimeType?.startsWith('audio/')) {
                  // Decode base64 audio data
                  const binaryString = atob(part.inlineData.data);
                  const bytes = new Uint8Array(binaryString.length);
                  for (let i = 0; i < binaryString.length; i++) {
                    bytes[i] = binaryString.charCodeAt(i);
                  }
                  // Convert to Float32Array (assuming 16-bit PCM)
                  const floatArray = new Float32Array(bytes.buffer);
                  audioChunks.push(floatArray);
                }
              }
            }
          } catch {
            // ignore partial frame
          }
        }
      }

      // Play collected audio
      if (audioChunks.length > 0) {
        await this.playAudioChunks(audioChunks);
      }

      this.notify(false, null);
    } catch (error) {
      console.error('Google Live API TTS error:', error);
      this.notify(false, null);
      // Fallback to browser TTS
      await this.speak(text, messageId, 'zevronat_natural');
    }
  }

  /**
   * Play audio chunks using Web Audio API
   */
  private async playAudioChunks(chunks: Float32Array[]): Promise<void> {
    if (!this.audioCtx) return;

    // Concatenate all chunks
    const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
    const combined = new Float32Array(totalLength);
    let offset = 0;
    for (const chunk of chunks) {
      combined.set(chunk, offset);
      offset += chunk.length;
    }

    // Create audio buffer and play
    const audioBuffer = this.audioCtx.createBuffer(1, combined.length, 24000); // 24kHz sample rate
    audioBuffer.getChannelData(0).set(combined);

    const source = this.audioCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(this.audioCtx.destination);
    source.start();

    // Wait for playback to finish
    await new Promise<void>((resolve) => {
      source.onended = () => resolve();
    });
  }

  /**
   * Web Audio procedural audio feedback fallback
   */
  private playProceduralVoiceTone(profile: VoiceProfile) {
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;

      if (!this.audioCtx) this.audioCtx = new AudioContextClass();
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume();

      const ctx = this.audioCtx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      const baseFreq = profile.gender === 'female' ? 440 : profile.gender === 'male' ? 220 : 330;
      osc.frequency.setValueAtTime(baseFreq * profile.pitch, ctx.currentTime);
      osc.type = profile.id === 'zevronat_natural' ? 'sine' : 'sine';

      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (err) {
      console.warn('Web Audio fallback tone error:', err);
    }
  }
}

export const voiceAssistantService = new VoiceAssistantService();
