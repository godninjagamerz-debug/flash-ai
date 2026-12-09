import { useState, useRef } from 'react';
import {
  ArrowLeft, Download, Sparkles, Wand2, RotateCcw,
  Copy, Check, ChevronDown, Settings2, Plus, X,
  ImageIcon, LayoutGrid, ClipboardList, FileText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import {
  Dialog, DialogContent, DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { 
  generateImagePrompt, 
  isImageGenerationRequest, 
  getAvailableStyles, 
  getAvailableModels,
  type ImagePromptOptions,
  type GeneratedPrompt 
} from '@/services/imageGeneration';

// ─── Types ──────────────────────────────────────────────────────────────────

interface GeneratedPromptItem {
  id: string;
  prompt: GeneratedPrompt;
  options: ImagePromptOptions;
  createdAt: number;
}

// ─── Constants ──────────────────────────────────────────────────────────────

const ASPECT_RATIOS = [
  { id: '1:1',   label: 'Square',    dims: '1024×1024', icon: '⬜' },
  { id: '4:3',   label: 'Standard',  dims: '1024×768',  icon: '🖥️' },
  { id: '16:9',  label: 'Landscape', dims: '1344×768',  icon: '📺' },
  { id: '9:16',  label: 'Portrait',  dims: '768×1344',  icon: '📱' },
  { id: '3:4',   label: 'Tall',      dims: '768×1024',  icon: '🪞' },
  { id: '21:9',  label: 'Ultrawide', dims: '1536×640',  icon: '🎬' },
  { id: '3:2',   label: 'Photo 3:2', dims: '1216×832',  icon: '📸' },
  { id: '2:3',   label: 'Photo 2:3', dims: '832×1216',  icon: '📷' },
] as const;

const QUALITIES = [
  { id: 'draft', label: 'Draft', desc: 'Fast, rough concepts' },
  { id: 'standard', label: 'Standard', desc: 'Good quality, balanced' },
  { id: 'high', label: 'High', desc: 'Professional, detailed' },
  { id: 'ultra', label: 'Ultra', desc: 'Maximum quality, 8K+' },
] as const;

type StyleId = 'photorealistic' | 'artistic' | 'anime' | 'cinematic' | 'minimalist' | 'fantasy' | 'scifi' | 'architectural' | 'product' | 'portrait';
type RatioId = (typeof ASPECT_RATIOS)[number]['id'];
type QualityId = (typeof QUALITIES)[number]['id'];

// ─── Component ──────────────────────────────────────────────────────────────

export default function ImageGen() {
  const navigate = useNavigate();

  // Form state
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState<StyleId>('photorealistic');
  const [ratio, setRatio] = useState<RatioId>('1:1');
  const [quality, setQuality] = useState<QualityId>('high');
  const [model, setModel] = useState<'midjourney' | 'dalle3' | 'stable-diffusion' | 'firefly' | 'generic'>('midjourney');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [seed, setSeed] = useState<string>('');

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentResult, setCurrentResult] = useState<GeneratedPromptItem | null>(null);
  const [history, setHistory] = useState<GeneratedPromptItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [lightboxPrompt, setLightboxPrompt] = useState<GeneratedPromptItem | null>(null);

  // Get available styles and models
  const styles = getAvailableStyles();
  const models = getAvailableModels();

  const buildOptions = (): ImagePromptOptions => ({
    prompt: prompt.trim(),
    style,
    aspectRatio: ratio,
    quality,
    model,
    negativePrompt: negativePrompt.trim() || undefined,
    seed: seed ? parseInt(seed) : undefined,
  });

  const handleGenerate = async () => {
    const text = prompt.trim();
    if (!text) { toast.error('Please enter a prompt'); return; }
    setIsGenerating(true);

    try {
      const options = buildOptions();
      const result = await generateImagePrompt(options);
      
      const item: GeneratedPromptItem = {
        id: crypto.randomUUID(),
        prompt: result,
        options,
        createdAt: Date.now(),
      };

      setCurrentResult(item);
      setHistory(prev => [item, ...prev].slice(0, 50));
      toast.success('Optimized prompt generated!');
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast.error(e.message || 'Prompt generation failed');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async (text: string, label: string = 'Prompt') => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied to clipboard!`);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const downloadPrompt = (item: GeneratedPromptItem) => {
    const content = `# Image Generation Prompt\n\n**Model:** ${item.options.model}\n**Style:** ${item.options.style}\n**Aspect Ratio:** ${item.options.aspectRatio}\n**Quality:** ${item.options.quality}\n**Seed:** ${item.options.seed || 'random'}\n\n---\n\n## Positive Prompt\n${item.prompt.positivePrompt}\n\n## Negative Prompt\n${item.prompt.negativePrompt}\n\n## Parameters\n${Object.entries(item.prompt.parameters).map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n\n## Model-Specific Recommendations\n${Object.entries(item.prompt.modelRecommendations).map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n\n## Copy-Ready\n${item.prompt.copyReady}`;
    
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prompt-${item.id.slice(0, 8)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Prompt saved as Markdown file');
  };

  const handleHistorySelect = (item: GeneratedPromptItem) => {
    setCurrentResult(item);
    setShowHistory(false);
    // Update form to match
    setPrompt(item.options.prompt);
    setStyle(item.options.style);
    setRatio(item.options.aspectRatio);
    setQuality(item.options.quality);
    setModel(item.options.model);
    setNegativePrompt(item.options.negativePrompt || '');
    setSeed(item.options.seed?.toString() || '');
  };

  const handleRefImg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // For reference images, we'll just note it in the prompt
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      setPrompt(prev => `${prev}\n\n[Reference image attached: ${file.name}]`);
    };
    reader.readAsDataURL(file);
  };

  const styleObj = styles.find(s => s.id === style);
  const modelObj = models.find(m => m.id === model);
  const ratioObj = ASPECT_RATIOS.find(r => r.id === ratio);
  const qualityObj = QUALITIES.find(q => q.id === quality);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="text-muted-foreground">
            <ArrowLeft className="w-4 h-4 mr-1.5" /><span className="hidden sm:inline">Back to Chat</span>
          </Button>
          <div className="flex-1 min-w-0 flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
              <Wand2 className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-sm">Prompt Engineer</span>
            <Badge variant="secondary" className="text-[10px]">AI</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowHistory(v => !v)}
              className={cn('text-xs', showHistory && 'bg-muted')}
            >
              <ClipboardList className="w-3.5 h-3.5 mr-1.5" />History
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAdvanced(v => !v)}
              className={cn('text-xs', showAdvanced && 'bg-muted')}
            >
              <Settings2 className="w-3.5 h-3.5 mr-1.5" />Advanced
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row max-w-6xl mx-auto w-full px-4 py-6 gap-6">

        {/* ─── Left Panel: Controls ─────────────────────────────────── */}
        <aside className="w-full md:w-80 shrink-0 space-y-4">

          {/* Prompt */}
          <Card>
            <CardContent className="p-4 space-y-3">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                Describe your image
              </label>
              <Textarea
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="A futuristic city at sunset with neon lights and flying cars, cyberpunk aesthetic…"
                className="min-h-[100px] resize-none text-sm"
                disabled={isGenerating}
              />
              <div className="flex items-center gap-2">
                <input
                  ref={useRef<HTMLInputElement>(null)}
                  type="file"
                  accept="image/*"
                  onChange={handleRefImg}
                  className="hidden"
                  id="ref-img-input"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => document.getElementById('ref-img-input')?.click()}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground border border-dashed border-border rounded-lg px-3 py-2 transition-colors w-full"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add reference image (noted in prompt)
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Basic Settings */}
          <Card>
            <CardHeader className="p-4 pb-2">
              <div className="flex items-center gap-2">
                <Settings2 className="w-3.5 h-3.5 text-muted-foreground" />
                <CardTitle className="text-sm font-semibold">Basic Settings</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-4">

              {/* Style */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Visual Style</label>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full justify-between h-9 text-sm" disabled={isGenerating}>
                      <span className="flex items-center gap-2">{styleObj?.emoji || '✏️'} {styleObj?.label || 'Custom'}</span>
                      <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 max-h-80">
                    <DropdownMenuLabel className="text-xs">Select Style</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {styles.map(s => (
                      <DropdownMenuItem key={s.id} onClick={() => setStyle(s.id as StyleId)} className={cn('text-sm flex items-center gap-2', style === s.id && 'bg-primary/10 text-primary font-medium')}>
                        <span>{s.emoji}</span>
                        {s.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Aspect Ratio */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Aspect Ratio</label>
                <div className="grid grid-cols-4 gap-1">
                  {ASPECT_RATIOS.map(r => (
                    <button
                      key={r.id}
                      onClick={() => setRatio(r.id)}
                      disabled={isGenerating}
                      className={cn(
                        'flex flex-col items-center gap-0.5 py-2 px-1 rounded-lg border text-xs font-medium transition-all',
                        ratio === r.id
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'
                      )}
                      title={`${r.label} (${r.dims})`}
                    >
                      <span>{r.icon}</span>
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-muted-foreground">{ratioObj?.icon} {ratioObj?.label} · {ratioObj?.dims}</p>
              </div>

              {/* Quality */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Quality Level</label>
                <div className="flex gap-1">
                  {QUALITIES.map(q => (
                    <button
                      key={q.id}
                      onClick={() => setQuality(q.id as QualityId)}
                      disabled={isGenerating}
                      className={cn(
                        'flex-1 flex flex-col items-center gap-0.5 py-2 px-1 rounded-lg border text-[10px] font-medium transition-all',
                        quality === q.id
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'
                      )}
                    >
                      <span className="font-semibold">{q.label}</span>
                      <span className="text-[9px] opacity-70">{q.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Advanced Settings */}
          {showAdvanced && (
            <Card className="border-primary/30 bg-primary/5">
              <CardHeader className="p-4 pb-2">
                <div className="flex items-center gap-2">
                  <Settings2 className="w-3.5 h-3.5 text-primary" />
                  <CardTitle className="text-sm font-semibold text-primary">Advanced Settings</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-4">

                {/* Model */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Target Model</label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="w-full justify-between h-9 text-sm" disabled={isGenerating}>
                        <span>{modelObj?.name || model}</span>
                        <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-64">
                      <DropdownMenuLabel className="text-xs">Optimize For</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {models.map(m => (
                        <DropdownMenuItem key={m.id} onClick={() => setModel(m.id as any)} className={cn('text-sm', model === m.id && 'bg-primary/10 text-primary font-medium')}>
                          <div className="flex flex-col">
                            <span className="font-medium">{m.name}</span>
                            <span className="text-[10px] text-muted-foreground">{m.description}</span>
                          </div>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Negative Prompt */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Negative Prompt (Optional)</label>
                  <Textarea
                    value={negativePrompt}
                    onChange={e => setNegativePrompt(e.target.value)}
                    placeholder="blurry, low quality, distorted, watermark, text, bad anatomy…"
                    className="min-h-[60px] resize-none text-sm"
                    disabled={isGenerating}
                  />
                  <p className="text-[10px] text-muted-foreground">Things to avoid in the generated image</p>
                </div>

                {/* Seed */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Seed (Optional)</label>
                  <div className="flex gap-2">
                    <Input
                      type="text"
                      value={seed}
                      onChange={e => setSeed(e.target.value.replace(/\D/g, ''))}
                      placeholder="Random seed for reproducibility"
                      className="flex-1 h-9 text-sm"
                      disabled={isGenerating}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSeed(Math.floor(Math.random() * 1000000000).toString())}
                      className="h-9"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Generate Button */}
          <Button
            className="w-full h-12 text-base font-semibold shadow-lg"
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
          >
            {isGenerating ? (
              <><Loader2 className="w-5 h-5 mr-2 animate-spin" />Generating Prompt…</>
            ) : (
              <><Sparkles className="w-5 h-5 mr-2" />Generate Optimized Prompt</>
            )}
          </Button>
        </aside>

        {/* ─── Right Panel: Results ──────────────────────────────── */}
        <main className="flex-1 min-w-0 space-y-4">

          {/* Current Result */}
          {currentResult ? (
            <PromptResultCard
              item={currentResult}
              onCopy={() => copyToClipboard(currentResult!.prompt.copyReady, 'Full prompt')}
              onCopyPositive={() => copyToClipboard(currentResult!.prompt.positivePrompt, 'Positive prompt')}
              onCopyNegative={() => copyToClipboard(currentResult!.prompt.negativePrompt, 'Negative prompt')}
              onDownload={() => downloadPrompt(currentResult!)}
              onView={() => setLightboxPrompt(currentResult!)}
              onVariations={() => handleVariations(currentResult!)}
            />
          ) : (
            <div className="flex flex-col items-center justify-center min-h-[400px] text-center text-muted-foreground rounded-2xl border-2 border-dashed border-border">
              <Wand2 className="w-12 h-12 mb-4 opacity-30" />
              <p className="text-base font-medium">Your optimized prompts will appear here</p>
              <p className="text-sm mt-1 opacity-70">Enter a prompt, choose settings, and click Generate</p>
              <p className="text-xs mt-2 opacity-50">Works with Midjourney, DALL-E 3, Stable Diffusion, Firefly, and more</p>
            </div>
          )}

          {/* History */}
          {showHistory && history.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-border">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-muted-foreground">Prompt History</h3>
                <Button variant="ghost" size="sm" onClick={() => setShowHistory(false)}>
                  <X className="w-3.5 h-3.5" />
                </Button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-96 overflow-y-auto">
                {history.map(item => (
                  <button
                    key={item.id}
                    onClick={() => handleHistorySelect(item)}
                    className="p-3 rounded-xl border border-border hover:border-primary/50 transition-all hover:shadow-md text-left group"
                  >
                    <p className="text-sm font-medium line-clamp-2 mb-2">{item.options.prompt}</p>
                    <div className="flex flex-wrap gap-1 text-[10px] text-muted-foreground">
                      <Badge variant="secondary" className="gap-1">{item.options.style}</Badge>
                      <Badge variant="outline" className="gap-1">{item.options.aspectRatio}</Badge>
                      <Badge variant="outline" className="gap-1">{item.options.quality}</Badge>
                      <Badge variant="outline" className="gap-1">{item.options.model}</Badge>
                    </div>
                    <p className="text-[9px] text-muted-foreground/60 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {new Date(item.createdAt).toLocaleTimeString()}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Empty History */}
          {showHistory && history.length === 0 && (
            <div className="flex flex-col items-center justify-center min-h-[200px] text-center text-muted-foreground rounded-2xl border-2 border-dashed border-border">
              <ClipboardList className="w-10 h-10 mb-3 opacity-30" />
              <p className="text-sm font-medium">No prompt history yet</p>
              <p className="text-xs mt-1 opacity-70">Generate your first prompt to see it here</p>
            </div>
          )}
        </main>
      </div>

      {/* Lightbox / Full Prompt View */}
      <Dialog open={!!lightboxPrompt} onOpenChange={() => setLightboxPrompt(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-4xl p-4 bg-background max-h-[90vh] overflow-y-auto">
          <DialogTitle className="flex items-center justify-between">
            <span>Full Prompt Details</span>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(lightboxPrompt!.prompt.copyReady, 'Full prompt')}>
                <Copy className="w-3.5 h-3.5 mr-1.5" />Copy All
              </Button>
              <Button variant="ghost" size="sm" onClick={() => downloadPrompt(lightboxPrompt!)} className="flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5" />Save .md
              </Button>
            </div>
          </DialogTitle>
          {lightboxPrompt && (
            <div className="space-y-4 mt-2">
              {/* Quick Copy Buttons */}
              <div className="flex flex-wrap gap-2 p-3 bg-muted/50 rounded-xl">
                <Button size="sm" variant="outline" onClick={() => copyToClipboard(lightboxPrompt.prompt.positivePrompt, 'Positive prompt')}>
                  <FileText className="w-3.5 h-3.5 mr-1.5" />Positive Prompt
                </Button>
                <Button size="sm" variant="outline" onClick={() => copyToClipboard(lightboxPrompt.prompt.negativePrompt, 'Negative prompt')}>
                  <FileText className="w-3.5 h-3.5 mr-1.5" />Negative Prompt
                </Button>
                <Button size="sm" variant="outline" onClick={() => copyToClipboard(lightboxPrompt.prompt.copyReady, 'Full prompt')}>
                  <ClipboardList className="w-3.5 h-3.5 mr-1.5" />Copy-Ready (Model Specific)
                </Button>
              </div>

              {/* Tabs for different sections */}
              <Tabs defaultValue="positive" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="positive">Positive Prompt</TabsTrigger>
                  <TabsTrigger value="negative">Negative Prompt</TabsTrigger>
                  <TabsTrigger value="params">Parameters</TabsTrigger>
                  <TabsTrigger value="model">Model Tips</TabsTrigger>
                </TabsList>
                <TabsContent value="positive" className="mt-4">
                  <pre className="bg-muted p-4 rounded-xl text-sm overflow-x-auto whitespace-pre-wrap font-mono text-foreground">{lightboxPrompt.prompt.positivePrompt}</pre>
                </TabsContent>
                <TabsContent value="negative" className="mt-4">
                  <pre className="bg-muted p-4 rounded-xl text-sm overflow-x-auto whitespace-pre-wrap font-mono text-foreground">{lightboxPrompt.prompt.negativePrompt}</pre>
                </TabsContent>
                <TabsContent value="params" className="mt-4">
                  <div className="space-y-2">
                    {Object.entries(lightboxPrompt.prompt.parameters).map(([k, v]) => (
                      <div key={k} className="flex justify-between p-2 bg-muted/50 rounded-lg text-sm">
                        <span className="font-mono text-muted-foreground">{k}</span>
                        <span className="font-medium">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                </TabsContent>
                <TabsContent value="model" className="mt-4">
                  <div className="space-y-3">
                    {Object.entries(lightboxPrompt.prompt.modelRecommendations).map(([model, tip]) => (
                      <div key={model} className="p-3 bg-muted/50 rounded-xl">
                        <h4 className="font-medium text-sm capitalize mb-1">{model}</h4>
                        <p className="text-sm text-muted-foreground">{tip}</p>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>

              {/* Copy-Ready Block */}
              <div className="pt-4 border-t border-border">
                <h4 className="text-sm font-semibold mb-2">Copy-Ready for {lightboxPrompt.options.model}</h4>
                <div className="relative">
                  <pre className="bg-muted p-4 rounded-xl text-sm overflow-x-auto whitespace-pre-wrap font-mono text-foreground max-h-60">{lightboxPrompt.prompt.copyReady}</pre>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(lightboxPrompt.prompt.copyReady, 'Copy-ready prompt')}
                  >
                    <Copy className="w-3.5 h-3.5 mr-1.5" />Copy
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Prompt Result Card ──────────────────────────────────────────────────────
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';

function PromptResultCard({
  item, onCopy, onCopyPositive, onCopyNegative, onDownload, onView, onVariations
}: {
  item: GeneratedPromptItem;
  onCopy: () => void;
  onCopyPositive: () => void;
  onCopyNegative: () => void;
  onDownload: () => void;
  onView: () => void;
  onVariations: () => void;
}) {
  return (
    <Card className="shadow-lg border-border">
      <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant="default">{item.options.style}</Badge>
            <Badge variant="outline">{item.options.aspectRatio}</Badge>
            <Badge variant="outline">{item.options.quality}</Badge>
            <Badge variant="secondary">{item.options.model}</Badge>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">{item.options.prompt}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Button size="sm" variant="outline" onClick={onCopyPositive} title="Copy positive prompt">
            <Copy className="w-3.5 h-3.5 mr-1.5" />Positive
          </Button>
          <Button size="sm" variant="outline" onClick={onCopyNegative} title="Copy negative prompt">
            <Copy className="w-3.5 h-3.5 mr-1.5" />Negative
          </Button>
          <Button size="sm" variant="outline" onClick={onCopy} title="Copy full prompt">
            <ClipboardList className="w-3.5 h-3.5 mr-1.5" />Copy All
          </Button>
          <Button size="sm" variant="outline" onClick={onDownload} title="Download as Markdown">
            <Download className="w-3.5 h-3.5 mr-1.5" />Save .md
          </Button>
          <Button size="sm" onClick={onView} title="View full details">
            <ImageIcon className="w-3.5 h-3.5 mr-1.5" />Details
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <Tabs defaultValue="ready" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="ready" className="text-xs">Copy-Ready</TabsTrigger>
            <TabsTrigger value="positive" className="text-xs">Positive</TabsTrigger>
            <TabsTrigger value="negative" className="text-xs">Negative</TabsTrigger>
          </TabsList>
          <TabsContent value="ready" className="mt-3">
            <div className="relative">
              <pre className="bg-muted p-3 rounded-lg text-[10px] overflow-x-auto whitespace-pre-wrap font-mono text-foreground max-h-48">{item.prompt.copyReady}</pre>
              <Button variant="ghost" size="sm" className="absolute top-1 right-1" onClick={onCopy}>
                <Copy className="w-3.5 h-3.5" />
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="positive" className="mt-3">
            <div className="relative">
              <pre className="bg-muted p-3 rounded-lg text-[10px] overflow-x-auto whitespace-pre-wrap font-mono text-foreground max-h-48">{item.prompt.positivePrompt}</pre>
              <Button variant="ghost" size="sm" className="absolute top-1 right-1" onClick={onCopyPositive}>
                <Copy className="w-3.5 h-3.5" />
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="negative" className="mt-3">
            <div className="relative">
              <pre className="bg-muted p-3 rounded-lg text-[10px] overflow-x-auto whitespace-pre-wrap font-mono text-foreground max-h-48">{item.prompt.negativePrompt}</pre>
              <Button variant="ghost" size="sm" className="absolute top-1 right-1" onClick={onCopyNegative}>
                <Copy className="w-3.5 h-3.5" />
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}