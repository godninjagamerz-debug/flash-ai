/**
 * Voice Assistant Service - Zevronat AI Voice Mode
 * 
 * Pure browser-based voice synthesis using Web Speech API
 * No external API keys required - runs entirely client-side
 * 
 * Features:
 * - SpeechSynthesis Web API with automated browser voice matching
 * - Procedural Web Audio API sound synthesis fallback
 * - Real-time audio waveform emission for visualizer animations
 * - LocalStorage persistence for user preferences
 * - Multiple voice profiles optimized for different contexts
 */

export type VoiceProvider = 'browser';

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
}

export const VOICE_PROFILES: VoiceProfile[] = [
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
    sampleQuote: "Hello! I'm Zevronat AI, powered by Zevzenith 1.1. How can I help you today?",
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
  {
    id: 'zevronat_whisper',
    name: 'Zevronat Whisper',
    provider: 'browser',
    description: 'Soft, intimate voice for late-night coding',
    avatarIcon: '🌙',
    tag: 'Whisper',
    pitch: 1.0,
    rate: 0.85,
    gender: 'female',
    preferredVoiceNames: ['Karen', 'Moira', 'Tessa', 'Samantha'],
    sampleQuote: "Working quietly in the background...",
    accentColor: '#A855F7',
  },
  {
    id: 'zevronat_commander',
    name: 'Zevronat Commander',
    provider: 'browser',
    description: 'Authoritative, crisp voice for commands and directives',
    avatarIcon: '⚔️',
    tag: 'Commander',
    pitch: 0.85,
    rate: 1.05,
    gender: 'male',
    preferredVoiceNames: ['Microsoft Mark', 'Ralph', 'Oliver', 'Google UK English Male'],
    sampleQuote: "Command received. Executing.",
    accentColor: '#EF4444',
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

      // Use browser SpeechSynthesis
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