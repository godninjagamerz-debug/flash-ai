import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  Send, Square, Download, Trash2, Zap, Paperclip, X, Code,
  Sparkles, Crown, LogOut, User, Menu, ArrowUp,
  Image as ImageIcon, Settings as SettingsIcon, Smartphone,
  Key, Brain, ChevronDown, Gauge,
  FolderOpen, Video, Box, Blocks, Bug, HardDrive, ExternalLink,
  Mic, MicOff, Volume2, FileText, Search, History,
  Sun, Moon, Bot, MessageSquare,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { VideoGenerationModal } from '@/components/media/VideoGenerationModal';
import { GameBridgeModal } from '@/components/bridge/GameBridgeModal';
import { PluginCenterModal } from '@/components/plugins/PluginCenterModal';
import { AppInstallModal } from '@/components/install/AppInstallModal';
import { BugReportModal } from '@/components/bugs/BugReportModal';
import { pluginService, type PluginDefinition } from '@/services/pluginService';
import { MessageBubble } from '@/components/chat/MessageBubble';
import { ArtifactViewer, extractArtifactsFromContent } from '@/components/chat/ArtifactViewer';
import { SuggestionCard } from '@/components/chat/SuggestionCard';
import { MediaGallery } from '@/components/chat/MediaGallery';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { ZevronatLogo } from '@/components/common/ZevronatLogo';
import { ChatHistory } from '@/components/chat/ChatHistory';
import { streamChat, type StreamMetrics } from '@/services/llm';
import { generateImageFromText, generateImageFromImage, isImageGenerationRequest } from '@/services/imageGeneration';
import { moderateContent } from '@/services/contentModeration';
import type { Message, ApiContent, ImageAttachment } from '@/types/chat';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  DAILY_CREDIT_LIMITS, CREDIT_COSTS, ALL_MODELS, EFFORT_LEVELS,
  PLAN_MODEL_ACCESS, PLAN_EFFORT_ACCESS, estimateCredits,
  type ModelId, type EffortLevel, type PlanType,
} from '@/types/plans';
import { useAuth } from '@/components/auth/AuthProvider';
import { conversationsApi, messagesApi, sessionsApi, apiUsageApi } from '@/db/api';
import type { Conversation } from '@/types/types';
import { guestService } from '@/services/guestService';
import { uploadTrackerService } from '@/services/uploadTrackerService';
import { getRandomGreeting } from '@/utils/greetings';
import { learningCacheService } from '@/services/learningCacheService';
import { voiceAssistantService } from '@/services/voiceAssistantService';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from '@/components/ui/sheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

const SUGGESTIONS = [
  {
    icon: MessageSquare,
    title: 'Ask Anything',
    description: 'Get instant answers to any question',
    prompt: 'Explain quantum computing in simple terms',
  },
  {
    icon: Code,
    title: 'Write Code',
    description: 'Generate production-ready code',
    prompt: 'Create a React component for a modern dashboard with charts',
  },
  {
    icon: Brain,
    title: 'Deep Analysis',
    description: 'Complex reasoning and problem solving',
    prompt: 'Analyze the pros and cons of microservices vs monolith architecture',
  },
  {
    icon: ImageIcon,
    title: 'Generate Image',
    description: 'Create stunning AI-generated visuals',
    prompt: 'A futuristic cityscape at sunset with flying cars, cyberpunk style',
  },
  {
    icon: FileText,
    title: 'Write Content',
    description: 'Essays, emails, creative writing',
    prompt: 'Write a compelling blog post about the future of AI',
  },
  {
    icon: Search,
    title: 'Research Topic',
    description: 'In-depth research with citations',
    prompt: 'Research the latest developments in renewable energy storage',
  },
];

export type AiModeId = 'general' | 'code' | 'research' | 'creative' | 'analysis';

export interface AiModeDef {
  id: AiModeId;
  name: string;
  icon: string;
  description: string;
  systemPrompt: string;
}

export const AI_MODES: AiModeDef[] = [
  { id: 'general', name: 'General', icon: '💬', description: 'Fast assistant for daily tasks', systemPrompt: '' },
  { id: 'code', name: 'Code', icon: '💻', description: 'Generates ready-to-open files & previews', systemPrompt: 'Always include a filename comment on line 1 of every code block (e.g. `// filename: App.tsx` or `<!-- filename: index.html -->`) so Zevronat AI renders interactive Artifact cards.' },
  { id: 'research', name: 'Research', icon: '🔍', description: 'Structured executive reports', systemPrompt: 'Provide structured reports with clear citations and takeaways.' },
  { id: 'creative', name: 'Creative', icon: '✨', description: 'Storytelling & copywriting', systemPrompt: 'Write vivid, engaging prose.' },
  { id: 'analysis', name: 'Analysis', icon: '📊', description: 'Data analysis & metrics', systemPrompt: 'Output clean Markdown tables and statistical insights.' },
];

function generateTitle(prompt: string): string {
  const cleaned = prompt.trim().replace(/\s+/g, ' ');
  return cleaned.length <= 50 ? cleaned : cleaned.substring(0, 47) + '...';
}

const EFFORT_TONES: Record<EffortLevel, string> = {
  low: 'border-indigo-500/35 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  medium: 'border-purple-500/35 bg-purple-500/10 text-purple-600 dark:text-purple-400',
  high: 'border-blue-500/35 bg-blue-500/10 text-blue-600 dark:text-blue-400',
};

export default function Chat() {
  const [searchParams] = useSearchParams();
  const sharedFileSlug = searchParams.get('shared_file');
  const sharedRecord = useMemo(
    () => (sharedFileSlug ? uploadTrackerService.getSharedFile(sharedFileSlug) : null),
    [sharedFileSlug]
  );

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [streamingActivity, setStreamingActivity] = useState('Thinking');
  const [attachedImages, setAttachedImages] = useState<ImageAttachment[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [selectedModel, setSelectedModel] = useState<ModelId>('zevzenith-1.2');
  const [selectedEffort, setSelectedEffort] = useState<EffortLevel>('low');
  const [activeMode, setActiveMode] = useState<AiModeId>('general');
  const [showModeMenu, setShowModeMenu] = useState(false);
  const [streamingMode, setStreamingMode] = useState<'stream' | 'instant'>('stream');
  const [showModelMenu, setShowModelMenu] = useState(false);
  const [showEffortMenu, setShowEffortMenu] = useState(false);
  const [showMobileModelSheet, setShowMobileModelSheet] = useState(false);
  const [systemPrompts, setSystemPrompts] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem('zevronat_system_prompts') || '{}'); } catch { return {}; }
  });
  const [showCacheStats, setShowCacheStats] = useState(false);
  const [cacheStats, setCacheStats] = useState<{ totalEntries: number; totalHits: number } | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { profile, signOut } = useAuth();

  const isGuest = guestService.isGuest() || !profile;
  const effectivePlan: PlanType = 'free';

  // Real-Time Credits State (unlimited)
  const [realtimeCredits, setRealtimeCredits] = useState<number>(999999999);

  // Real-Time Upload Bytes State
  const userIdKey = isGuest ? 'guest' : (profile?.id || 'user');
  const [usedUploadBytes, setUsedUploadBytes] = useState<number>(() =>
    uploadTrackerService.getUsedBytes(userIdKey)
  );
  const maxUploadBytes = uploadTrackerService.getLimitBytes(effectivePlan);

  useEffect(() => {
    if (isGuest) {
      setRealtimeCredits(guestService.getCredits());
    } else {
      setRealtimeCredits(999999999);
    }
    setUsedUploadBytes(uploadTrackerService.getUsedBytes(userIdKey));
  }, [isGuest, effectivePlan, userIdKey]);

  useEffect(() => {
    const onCreditsUpdate = (e: Event) => {
      const detail = (e as CustomEvent<number>).detail;
      if (typeof detail === 'number') setRealtimeCredits(detail);
    };
    const onUploadUpdate = (e: Event) => {
      const detail = (e as CustomEvent<number>).detail;
      if (typeof detail === 'number') setUsedUploadBytes(detail);
    };
    window.addEventListener('zevronat_credits_updated', onCreditsUpdate);
    window.addEventListener('zevronat_upload_updated', onUploadUpdate);
    return () => {
      window.removeEventListener('zevronat_credits_updated', onCreditsUpdate);
      window.removeEventListener('zevronat_upload_updated', onUploadUpdate);
    };
  }, []);

  const deductRealtimeCredits = useCallback((cost: number): boolean => {
    // Everything is free
    return true;
  }, []);

  // 42 Personalized Hero Greetings
  const displayName = isGuest ? 'Guest' : (profile?.full_name || profile?.username || 'Creator');
  const heroGreeting = useMemo(() => getRandomGreeting(displayName), [displayName, currentConversationId]);

  const [isVideoStudioOpen, setIsVideoStudioOpen] = useState(false);
  const [videoStudioPrompt, setVideoStudioPrompt] = useState('');
  const [isGameBridgeOpen, setIsGameBridgeOpen] = useState(false);
  const [gameBridgeTopic, setGameBridgeTopic] = useState('Obby Checkpoints');
  const [isPluginCenterOpen, setIsPluginCenterOpen] = useState(false);
  const [isInstallAppOpen, setIsInstallAppOpen] = useState(false);
  const [isBugReportOpen, setIsBugReportOpen] = useState(false);
  const [activePlugins, setActivePlugins] = useState<PluginDefinition[]>(() =>
    pluginService.getActivePlugins()
  );
  const [isVoiceModeOpen, setIsVoiceModeOpen] = useState(false);

  const allowedModels = PLAN_MODEL_ACCESS[effectivePlan] ?? PLAN_MODEL_ACCESS.free;
  const allowedEfforts = PLAN_EFFORT_ACCESS[effectivePlan] ?? PLAN_EFFORT_ACCESS.free;
  const selectedModelDef = ALL_MODELS.find(m => m.id === selectedModel) ?? ALL_MODELS[0];
  const currentConv = conversations.find(c => c.id === currentConversationId);
  const tokenCount = Math.ceil(input.length / 4);

  useEffect(() => {
    loadConversations();
  }, [isGuest, profile?.id]);

  useEffect(() => {
    if (currentConversationId) loadMessages(currentConversationId);
  }, [currentConversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  // Load cache stats on mount
  useEffect(() => {
    learningCacheService.getStats().then(stats => {
      setCacheStats({ totalEntries: stats.totalEntries, totalHits: stats.totalHits });
    });
  }, []);

  const loadConversations = async () => {
    if (isGuest) {
      const localConvs = guestService.getConversations();
      setConversations(localConvs);
      if (localConvs.length > 0 && !currentConversationId) setCurrentConversationId(localConvs[0].id);
      return;
    }
    const convs = await conversationsApi.getConversations();
    setConversations(convs);
    if (convs.length > 0 && !currentConversationId) setCurrentConversationId(convs[0].id);
  };

  const loadMessages = async (conversationId: string) => {
    if (isGuest) {
      const conv = guestService.getConversations().find((c: any) => c.id === conversationId);
      setMessages(conv?.messages || []);
      return;
    }
    const msgs = await messagesApi.getMessages(conversationId);
    setMessages(
      msgs.map((m) => ({
        id: m.id,
        role: m.role === 'user' ? 'user' : 'model',
        content: m.content,
        timestamp: new Date(m.created_at).getTime(),
        images: m.images || undefined,
      }))
    );
  };

  const handleNewConversation = async () => {
    if (isGuest) {
      const newConv: Conversation = {
        id: crypto.randomUUID(),
        user_id: 'guest',
        title: 'New Chat',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      guestService.saveConversation(newConv);
      setConversations([newConv, ...conversations]);
      setCurrentConversationId(newConv.id);
      setMessages([]);
      setIsSidebarOpen(false);
      return;
    }
    const newConv = await conversationsApi.createConversation('New Chat');
    if (newConv) {
      setConversations([newConv, ...conversations]);
      setCurrentConversationId(newConv.id);
      setMessages([]);
      setIsSidebarOpen(false);
    }
  };

  const handleDeleteConversation = async (id: string) => {
    if (isGuest) {
      const updated = conversations.filter((c) => c.id !== id);
      setConversations(updated);
      localStorage.setItem('zevronat_guest_conversations', JSON.stringify(updated));
      if (currentConversationId === id) {
        setCurrentConversationId(updated[0]?.id || null);
        setMessages([]);
      }
      return;
    }
    const ok = await conversationsApi.deleteConversation(id);
    if (ok) {
      const updated = conversations.filter((c) => c.id !== id);
      setConversations(updated);
      if (currentConversationId === id) {
        setCurrentConversationId(updated[0]?.id || null);
        setMessages([]);
      }
    }
  };

  const handleRenameConversation = async (id: string, title: string) => {
    if (!isGuest) await conversationsApi.updateConversationTitle(id, title);
    setConversations(prev => prev.map(c => c.id === id ? { ...c, title } : c));
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newImages: ImageAttachment[] = [];
    for (const file of Array.from(files)) {
      const check = uploadTrackerService.canUpload(file.size, userIdKey, effectivePlan);
      if (!check.allowed) {
        toast.error(check.reason || 'Upload limit reached');
        break;
      }

      try {
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () => resolve((reader.result as string).split(',')[1]);
          reader.onerror = reject;
        });
        newImages.push({ data: base64, mimeType: file.type || 'application/octet-stream', name: file.name });
        uploadTrackerService.recordUpload(file.size, userIdKey);
      } catch {
        toast.error(`Failed to read ${file.name}`);
      }
    }

    setAttachedImages(curr => [...curr, ...newImages]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || input.trim();
    if (!textToSend && attachedImages.length === 0) return;
    if (isLoading) return;

    // No credit cost - everything is free

    const moderation = moderateContent(textToSend);
    if (!moderation.isAppropriate && moderation.category === 'harmful') {
      setMessages(prev => [...prev, {
        id: crypto.randomUUID(),
        role: 'model',
        content: moderation.warningMessage || 'Content flagged.',
        timestamp: Date.now(),
      }]);
      setInput('');
      return;
    }

    if (isImageGenerationRequest(textToSend)) {
      setIsLoading(true);
      try {
        const img = attachedImages.length > 0
          ? await generateImageFromImage(attachedImages[0].data, attachedImages[0].mimeType as any, textToSend)
          : await generateImageFromText(textToSend);
        setMessages(prev => [
          ...prev,
          { id: crypto.randomUUID(), role: 'user', content: textToSend, timestamp: Date.now() },
          {
            id: crypto.randomUUID(),
            role: 'model',
            content: '✨ Generated image ready:',
            timestamp: Date.now(),
            media: { type: 'image', data: img, mimeType: 'image/png', name: 'generated.png' },
          },
        ]);
        setInput('');
      } catch (err: any) {
        toast.error(err?.message || 'Image generation failed');
      } finally {
        setIsLoading(false);
      }
      return;
    }

    let convId = currentConversationId;
    try {
      if (!convId) {
        const title = generateTitle(textToSend || 'Artifact Workspace');
        if (isGuest) {
          const newConv: Conversation = {
            id: crypto.randomUUID(),
            user_id: 'guest',
            title,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          guestService.saveConversation(newConv);
          convId = newConv.id;
          setCurrentConversationId(convId);
          setConversations(prev => [newConv, ...prev]);
        } else {
          const newConv = await conversationsApi.createConversation(title);
          if (newConv) {
            convId = newConv.id;
            setCurrentConversationId(convId);
            setConversations(prev => [newConv, ...prev]);
          }
        }
      }

      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: 'user',
        content: textToSend,
        timestamp: Date.now(),
        images: attachedImages.length > 0 ? attachedImages : undefined,
      };

      const nextMessages = [...messages, userMessage];
      setMessages(nextMessages);
      setInput('');
      setAttachedImages([]);
      setIsLoading(true);
      setStreamingActivity('Thinking');
      setStreamingContent('');

      if (convId && !isGuest) {
        await messagesApi.createMessage(convId, 'user', textToSend, userMessage.images).catch(() => {});
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      const activeModeDef = AI_MODES.find(m => m.id === activeMode);
      const artifactInstruction = 'When outputting code or files, include a filename comment on line 1 (e.g., `// filename: App.tsx` or `<!-- filename: index.html -->`) so the user can open or download it as a Claude-style Artifact.';
      const systemInstruction = [activeModeDef?.systemPrompt, artifactInstruction, convId ? systemPrompts[convId] : ''].filter(Boolean).join('\n\n');

      const apiMessages: ApiContent[] = [
        { role: 'user', parts: [{ text: `[SYSTEM INSTRUCTION: ${systemInstruction}]` }] },
        { role: 'model', parts: [{ text: 'Understood.' }] },
        ...nextMessages.map((msg) => ({
          role: msg.role,
          parts: [
            ...(msg.images?.map(img => ({ inlineData: { mimeType: img.mimeType, data: img.data } })) || []),
            ...(msg.content ? [{ text: msg.content }] : []),
          ],
        })),
      ];

      let fullResponse = '';
      let streamMetrics: StreamMetrics | null = null;

      for await (const chunk of streamChat(apiMessages, selectedModel, selectedEffort, effectivePlan, controller.signal, (m) => { streamMetrics = m; })) {
        if (controller.signal.aborted) break;
        fullResponse += chunk;
        if (streamingMode === 'stream') setStreamingContent(fullResponse);
      }

      if (fullResponse) {
        const assistantMessage: Message = {
          id: crypto.randomUUID(),
          role: 'model',
          content: fullResponse,
          timestamp: Date.now(),
        };
        const updatedAll = [...nextMessages, assistantMessage];
        setMessages(updatedAll);
        setStreamingContent('');

        if (isGuest && convId) {
          guestService.saveConversation({
            id: convId,
            user_id: 'guest',
            title: generateTitle(textToSend),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            messages: updatedAll,
          });
        } else if (convId) {
          await messagesApi.createMessage(convId, 'assistant', fullResponse).catch(() => {});
        }

        if (profile?.id && streamMetrics && !isGuest) {
          const m = streamMetrics as StreamMetrics;
          apiUsageApi.logUsage({
            model: selectedModel,
            inputTokens: m.inputTokens,
            outputTokens: m.outputTokens,
            creditsUsed: 0,
            source: 'chat',
            responseMs: m.durationMs,
          }).catch(() => {});
        }

        // Refresh cache stats
        learningCacheService.getStats().then(stats => {
          setCacheStats({ totalEntries: stats.totalEntries, totalHits: stats.totalHits });
        });
      }
    } catch (error: any) {
      toast.error(error?.message || 'Connection error');
    } finally {
      abortControllerRef.current = null;
      setIsLoading(false);
    }
  };

  // Shared File Public Web Viewer (when visiting with ?shared_file=slug)
  if (sharedRecord) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-white p-6 flex flex-col items-center">
        <div className="max-w-4xl w-full space-y-4">
          <div className="flex items-center justify-between p-4 rounded-2xl border bg-white dark:bg-gray-900 shadow-sm">
            <div>
              <h1 className="text-lg font-bold flex items-center gap-2">
                🌐 Shared File: {sharedRecord.filename}
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Hosted via Zevronat AI ({sharedRecord.publicUrl})
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => {
                  const blob = new Blob([sharedRecord.content], { type: sharedRecord.mimeType });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = sharedRecord.filename;
                  a.click();
                }}
              >
                <Download className="w-4 h-4 mr-1.5" /> Download File
              </Button>
              <Button size="sm" variant="outline" onClick={() => navigate('/')}>
                Open Zevronat AI
              </Button>
            </div>
          </div>
          <pre className="p-5 rounded-2xl bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 text-xs font-mono overflow-x-auto">
            <code>{sharedRecord.content}</code>
          </pre>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen h-[100dvh] min-h-0 overflow-hidden bg-white dark:bg-gray-950">
      {/* Sidebar - Chat History */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 md:w-80 transform transition-transform duration-300 bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 shadow-lg ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <ZevronatLogo className="w-8 h-8" />
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-transparent">
                Zevronat AI
              </span>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(false)} className="md:hidden">
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* New Chat Button */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-800">
            <Button
              onClick={handleNewConversation}
              className="w-full justify-start gap-3 text-left bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800"
            >
              <MessageSquare className="w-5 h-5" />
              <span className="font-medium">New Chat</span>
            </Button>
          </div>

          {/* Conversation List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            {conversations.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400 text-sm">
                No conversations yet.<br />Start a new chat!
              </div>
            ) : (
              conversations.map((conv) => (
                <div
                  key={conv.id}
                  className={cn(
                    'relative group rounded-xl px-3 py-2.5 cursor-pointer transition-all',
                    currentConversationId === conv.id
                      ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                  )}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <MessageSquare className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate text-sm font-medium">{conv.title || 'New Chat'}</span>
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleRenameConversation(conv.id, prompt('New title:', conv.title) || conv.title); }}
                      className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 text-xs text-gray-400"
                      title="Rename"
                    >
                      <Code className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeleteConversation(conv.id); }}
                      className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Sidebar Footer - Cache Stats */}
          {cacheStats && (
            <div className="p-3 border-t border-gray-200 dark:border-gray-800">
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start gap-2 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                onClick={() => setShowCacheStats(!showCacheStats)}
              >
                <History className="w-4 h-4" />
                <span>Learning Cache: {cacheStats.totalEntries} entries, {cacheStats.totalHits} hits</span>
                <ChevronDown className={cn('w-3 h-3 ml-auto transition-transform', showCacheStats && 'rotate-180')} />
              </Button>
              {showCacheStats && (
                <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 space-y-1">
                  <p>Responses are cached locally for instant repeat answers.</p>
                  <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600 p-1" onClick={() => learningCacheService.clearCache().then(() => setCacheStats({ totalEntries: 0, totalHits: 0 }))}>
                    Clear Cache
                  </Button>
                </div>
              )}
            </div>
          )}

          <div className="p-3 border-t border-gray-200 dark:border-gray-800">
            <Button variant="ghost" size="sm" className="w-full justify-start gap-2" onClick={() => navigate('/terms')}>
              <FileText className="w-4 h-4" />
              <span>Terms of Service</span>
            </Button>
          </div>
        </div>
      </aside>

      {/* Sidebar Overlay for Mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 md:ml-0">
        {/* Top Bar */}
        <header className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur sticky top-0 z-30">
          <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
            <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(true)} className="md:hidden">
              <Menu className="w-5 h-5" />
            </Button>

            <div className="flex-1 max-w-4xl mx-auto">
              {/* Centered Search/Input Area when no messages */}
              {messages.length === 0 && !streamingContent && !currentConversationId ? null : (
                <div className="flex items-center gap-2">
                  <ZevronatLogo className="w-7 h-7" />
                  <span className="text-lg font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-transparent hidden sm:inline">
                    Zevronat AI
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 hidden md:inline">
                    Powered by Zevzenith 1.2
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Theme Toggle */}
              <ThemeToggle />

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full w-8 h-8">
                    <Avatar className="w-7 h-7">
                      <AvatarImage src={profile?.avatar_url || undefined} />
                      <AvatarFallback className="bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400 text-[11px] font-semibold">
                        {isGuest ? 'G' : (profile?.username?.[0] || profile?.email?.[0] || 'U').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <p className="text-sm font-semibold">{displayName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                      Free Plan · Unlimited
                    </p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/settings')}>
                    <SettingsIcon className="mr-2 h-4 w-4" />Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/api-keys')}>
                    <Key className="mr-2 h-4 w-4 text-indigo-500" />Free API Keys
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setIsInstallAppOpen(true)}>
                    <Download className="mr-2 h-4 w-4 text-cyan-500" />Download App
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setIsBugReportOpen(true)}>
                    <Bug className="mr-2 h-4 w-4 text-rose-500" />Report a Bug
                  </DropdownMenuItem>
                  {profile?.role === 'admin' && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => navigate('/admin')}>
                        <User className="mr-2 h-4 w-4" />Admin Dashboard
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => {
                      if (isGuest) {
                        guestService.exitGuestMode();
                        navigate('/login');
                      } else {
                        signOut();
                      }
                    }}
                    className="text-red-600 dark:text-red-400"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    {isGuest ? 'Exit Guest Mode' : 'Sign Out'}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Chat Messages Area */}
        <div className="flex-1 min-h-0 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-4 py-8 w-full">
            {/* Empty State - Perplexity Style */}
            {messages.length === 0 && !streamingContent && !currentConversationId ? (
              <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
                <ZevronatLogo className="mb-6 h-20 w-20 rounded-2xl shadow-lg" />
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4 max-w-2xl text-balance">
                  {heroGreeting}
                </h1>
                <p className="text-lg text-gray-500 dark:text-gray-400 mb-8 max-w-xl">
                  Ask anything, generate code, create images, or explore ideas with Zevzenith 1.2 — our best model ever.
                </p>

                {/* Suggestion Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 w-full max-w-3xl mb-8">
                  {SUGGESTIONS.map((s, idx) => (
                    <SuggestionCard key={idx} {...s} onClick={() => { setInput(s.prompt); textareaRef.current?.focus(); }} />
                  ))}
                </div>

                {/* Feature Badges */}
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                  <Badge variant="secondary" className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800">
                    <Bot className="w-3 h-3 mr-1.5" /> Zevzenith 1.2
                  </Badge>
                  <Badge variant="secondary" className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800">
                    <Sparkles className="w-3 h-3 mr-1.5" /> Free Forever
                  </Badge>
                  <Badge variant="secondary" className="bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800">
                    <Brain className="w-3 h-3 mr-1.5" /> Learning Cache
                  </Badge>
                  <Badge variant="secondary" className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800">
                    <Code className="w-3 h-3 mr-1.5" /> Code Artifacts
                  </Badge>
                </div>
              </div>
            ) : (
              /* Messages List */
              <div className="space-y-6">
                {messages.map((message) => {
                  const artifacts = message.role === 'model' ? extractArtifactsFromContent(message.content) : [];
                  return (
                    <div key={message.id} className="space-y-2 animate-in fade-in-50 slide-in-from-bottom-2 duration-300">
                      <MessageBubble
                        messageId={message.id}
                        role={message.role}
                        content={message.content}
                        images={message.images}
                        media={message.media}
                        modelName={selectedModelDef.name}
                        timestamp={message.timestamp}
                      />
                      {artifacts.length > 0 && (
                        <ArtifactViewer
                          artifacts={artifacts}
                          userPlan={effectivePlan}
                          userCredits={realtimeCredits}
                          userId={userIdKey}
                        />
                      )}
                    </div>
                  );
                })}
                {(streamingContent || (isLoading && streamingActivity)) && (
                  <MessageBubble
                    messageId="streaming_active"
                    role="model"
                    content={streamingContent}
                    isStreaming
                    modelName={selectedModelDef.name}
                    activityLabel={streamingActivity}
                  />
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Input Composer - Perplexity Style */}
        <div className="border-t border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur">
          <div className="max-w-4xl mx-auto px-4 py-4">
            {attachedImages.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3 p-2 bg-gray-100 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                {attachedImages.map((image, index) => (
                  <div key={index} className="relative group rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                    <img src={`data:${image.mimeType};base64,${image.data}`} alt={image.name} className="w-14 h-14 object-cover" />
                    <button
                      onClick={() => setAttachedImages(attachedImages.filter((_, i) => i !== index))}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all shadow-sm">
              <div className="relative">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder={messages.length === 0 ? 'Ask anything...' : `Message ${selectedModelDef.name}…`}
                  disabled={isLoading}
                  rows={1}
                  className="w-full resize-none bg-transparent px-4 py-3 text-base leading-6 focus:outline-none min-h-[52px] max-h-[200px]"
                />
                {tokenCount > 0 && (
                  <span className="absolute top-3 right-10 text-[10px] text-gray-400 dark:text-gray-500 font-mono">
                    ~{tokenCount}t
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 px-4 pb-3 pt-1 border-t border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-1.5 flex-1">
                  {/* File Upload */}
                  <input ref={fileInputRef} type="file" multiple onChange={handleFileSelect} className="hidden" />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading}
                    title="Attach files"
                    className="flex items-center justify-center h-9 w-9 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    <Paperclip className="w-4.5 h-4.5" />
                  </button>

                  {/* Voice Mode Button */}
                  <button
                    type="button"
                    onClick={() => setIsVoiceModeOpen(true)}
                    disabled={isLoading}
                    title="Voice Mode"
                    className="flex items-center justify-center h-9 w-9 rounded-lg text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
                  >
                    <Mic className="w-4.5 h-4.5" />
                  </button>

                  {/* Mode Selector */}
                  <DropdownMenu open={showModeMenu} onOpenChange={setShowModeMenu}>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className="flex items-center gap-1.5 h-9 px-3 rounded-lg text-sm font-medium border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                      >
                        <span className="text-base">{AI_MODES.find(m => m.id === activeMode)?.icon || '💬'}</span>
                        <span className="hidden sm:inline">{AI_MODES.find(m => m.id === activeMode)?.name || 'General'}</span>
                        <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-40">
                      {AI_MODES.map((m) => (
                        <DropdownMenuItem
                          key={m.id}
                          onClick={() => setActiveMode(m.id)}
                          className="text-sm flex items-center gap-2"
                        >
                          <span className="text-base">{m.icon}</span>
                          <span>{m.name}</span>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Effort Selector */}
                  <DropdownMenu open={showEffortMenu} onOpenChange={setShowEffortMenu}>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className={cn('flex items-center gap-1 h-9 px-3 rounded-lg text-sm font-medium border capitalize', EFFORT_TONES[selectedEffort])}
                      >
                        <Gauge className="w-3.5 h-3.5" />
                        <span className="capitalize">{selectedEffort}</span>
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      {EFFORT_LEVELS.map((e) => (
                        <DropdownMenuItem
                          key={e}
                          onClick={() => setSelectedEffort(e)}
                          className="text-sm capitalize"
                        >
                          {e} effort
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Send / Stop Button */}
                <button
                  type="button"
                  onClick={isLoading ? () => abortControllerRef.current?.abort() : () => handleSend()}
                  disabled={!isLoading && !input.trim() && attachedImages.length === 0}
                  className={cn(
                    'flex items-center justify-center h-10 w-10 rounded-xl transition-all disabled:opacity-30 disabled:cursor-not-allowed',
                    isLoading
                      ? 'bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/25'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/25'
                  )}
                >
                  {isLoading ? <Square className="w-4 h-4 fill-current" /> : <Send className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Hint Text */}
            <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-2">
              Press <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-gray-700 dark:text-gray-300 font-mono">Enter</kbd> to send · <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-gray-700 dark:text-gray-300 font-mono">Shift+Enter</kbd> for new line
            </p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <UpgradeModal
        open={false}
        onClose={() => {}}
      />
      <VideoGenerationModal open={isVideoStudioOpen} onOpenChange={setIsVideoStudioOpen} initialPrompt={videoStudioPrompt} />
      <GameBridgeModal open={isGameBridgeOpen} onOpenChange={setIsGameBridgeOpen} initialTopic={gameBridgeTopic} />
      <PluginCenterModal
        open={isPluginCenterOpen}
        onOpenChange={setIsPluginCenterOpen}
        onPluginToggled={() => setActivePlugins(pluginService.getActivePlugins())}
      />
      <AppInstallModal open={isInstallAppOpen} onOpenChange={setIsInstallAppOpen} />
      <BugReportModal open={isBugReportOpen} onOpenChange={setIsBugReportOpen} />
      {isVoiceModeOpen && (
        <LiveVoiceModeModal
          open={isVoiceModeOpen}
          onOpenChange={setIsVoiceModeOpen}
          onSendMessage={handleSend}
        />
      )}
    </div>
  );
}

// Import LiveVoiceModeModal dynamically to avoid circular dependency
import { LiveVoiceModeModal } from '@/components/voice/LiveVoiceModeModal';