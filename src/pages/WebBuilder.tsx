import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import JSZip from 'jszip';
import {
  ArrowLeft, CheckCircle2, Circle, Copy, Download, ExternalLink,
  Eye, FileCode2, Loader2, Play, RotateCcw, ShieldCheck, Sparkles,
  Wand2, XCircle, Layers, AlertTriangle, Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ZevronatLogo } from '@/components/common/ZevronatLogo';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  buildWebsite,
  getModel,
  WEB_BUILDER_PIPELINE,
  type BuiltSite,
  type GeneratedFile,
  type PipelineStage,
} from '@/engine';

const EXAMPLES = [
  'A modern landing page for an AI note-taking app called Recall',
  'A warm, rustic website for a sourdough bakery in Lisbon',
  'A bold portfolio site for a motion designer',
  'A clean SaaS pricing page for a developer analytics tool',
  'A charity website for a coastal clean-up nonprofit',
];

type StageState = Record<string, PipelineStage>;

function initialStages(): StageState {
  const state: StageState = {};
  for (const id of WEB_BUILDER_PIPELINE) {
    state[id] = { model: id, label: getModel(id).tagline, status: 'pending' };
  }
  return state;
}

function StatusIcon({ status }: { status: PipelineStage['status'] }) {
  if (status === 'running') return <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />;
  if (status === 'done') return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
  if (status === 'error') return <XCircle className="h-4 w-4 text-red-500" />;
  if (status === 'skipped') return <AlertTriangle className="h-4 w-4 text-amber-500" />;
  return <Circle className="h-4 w-4 text-gray-300 dark:text-gray-600" />;
}

function formatBytes(text: string): string {
  const bytes = new Blob([text]).size;
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function languageTone(language: string): string {
  switch (language) {
    case 'html':
      return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300';
    case 'css':
      return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
    case 'javascript':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
    case 'sql':
      return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300';
    case 'json':
      return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300';
    case 'markdown':
      return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
    default:
      return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
  }
}

export default function WebBuilder() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPrompt = searchParams.get('prompt') ?? '';

  const [prompt, setPrompt] = useState(initialPrompt);
  const [isBuilding, setIsBuilding] = useState(false);
  const [site, setSite] = useState<BuiltSite | null>(null);
  const [stages, setStages] = useState<StageState>(initialStages);
  const [activeFile, setActiveFile] = useState<string>('index.html');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [isZipping, setIsZipping] = useState(false);
  const [tab, setTab] = useState('preview');
  const abortRef = useRef<AbortController | null>(null);
  const bootPromptRef = useRef(initialPrompt);

  const orderedStages = useMemo(
    () => WEB_BUILDER_PIPELINE.map((id) => stages[id]).filter(Boolean),
    [stages]
  );

  const activeFileContent = useMemo<GeneratedFile | null>(() => {
    if (!site) return null;
    return site.files.find((file) => file.path === activeFile) ?? site.files[0] ?? null;
  }, [site, activeFile]);

  const handleStage = useCallback((stage: PipelineStage) => {
    setStages((previous) => ({
      ...previous,
      [stage.model]: {
        ...previous[stage.model],
        ...stage,
        startedAt: stage.status === 'running' ? Date.now() : previous[stage.model]?.startedAt,
        finishedAt: stage.status === 'done' ? Date.now() : previous[stage.model]?.finishedAt,
      },
    }));
  }, []);

  const runBuild = useCallback(
    async (rawPrompt: string) => {
      const trimmed = rawPrompt.trim();
      if (!trimmed) {
        toast.error('Describe the website you want first.');
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsBuilding(true);
      setSite(null);
      setStages(initialStages());
      setTab('preview');

      try {
        const result = await buildWebsite(trimmed, {
          signal: controller.signal,
          onStage: handleStage,
        });
        if (controller.signal.aborted) return;
        setSite(result);
        setActiveFile(result.files[0]?.path ?? 'index.html');
        toast.success(`${result.plan.brandName} built in ${(result.durationMs / 1000).toFixed(1)}s`);
      } catch (error) {
        if (controller.signal.aborted) return;
        toast.error(error instanceof Error ? error.message : 'The build failed. Please try again.');
      } finally {
        if (!controller.signal.aborted) setIsBuilding(false);
      }
    },
    [handleStage]
  );

  // Auto-run when arriving from chat with ?prompt=
  useEffect(() => {
    if (bootPromptRef.current) {
      void runBuild(bootPromptRef.current);
      bootPromptRef.current = '';
    }
  }, [runBuild]);

  const handleDownloadZip = async () => {
    if (!site) return;
    setIsZipping(true);
    try {
      const zip = new JSZip();
      for (const file of site.files) {
        zip.file(file.path, file.content);
      }
      zip.file(
        'zevronat-build-report.md',
        [
          site.conclusion,
          '',
          '## Verification issues',
          site.verification.issues.length === 0
            ? 'None.'
            : site.verification.issues
                .map((issue) => `- ${issue.severity}: ${issue.message} (${getModel(issue.assignedTo).name})`)
                .join('\n'),
        ].join('\n')
      );
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${site.plan.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'site'}.zip`;
      anchor.click();
      URL.revokeObjectURL(url);
      toast.success('ZIP downloaded.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not create the ZIP.');
    } finally {
      setIsZipping(false);
    }
  };

  const handleCopyFile = async (file: GeneratedFile) => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopiedPath(file.path);
      window.setTimeout(() => setCopiedPath(null), 1600);
    } catch {
      toast.error('Clipboard is blocked in this browser.');
    }
  };

  const handleDownloadFile = (file: GeneratedFile) => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = file.path;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleOpenPreview = () => {
    if (!site) return;
    const blob = new Blob([site.previewHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  const handlePromptChange = (value: string) => {
    setPrompt(value);
    const next = new URLSearchParams(searchParams);
    if (value.trim()) next.set('prompt', value);
    else next.delete('prompt');
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/85 backdrop-blur dark:border-gray-800 dark:bg-gray-950/85">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="shrink-0">
              <ArrowLeft className="mr-1 h-4 w-4" />
              <span className="hidden sm:inline">Chat</span>
            </Button>
            <div className="flex min-w-0 items-center gap-2">
              <ZevronatLogo className="h-8 w-8 shrink-0" />
              <div className="min-w-0">
                <h1 className="truncate text-base font-bold sm:text-lg">
                  <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-transparent">
                    Web Builder
                  </span>
                </h1>
                <p className="hidden text-[11px] text-gray-500 dark:text-gray-400 sm:block">
                  Nine models · one prompt · 100% in your browser
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="hidden gap-1 sm:flex">
              <Layers className="h-3 w-3" />
              {WEB_BUILDER_PIPELINE.length} stage pipeline
            </Badge>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-5 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Left: prompt + output */}
        <div className="space-y-5">
          <Card className="border-gray-200 p-4 dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-2 flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-indigo-500" />
              <h2 className="text-sm font-semibold">Describe your website</h2>
            </div>
            <Textarea
              value={prompt}
              onChange={(event) => handlePromptChange(event.target.value)}
              placeholder="A modern landing page for an AI note-taking app called Recall, with pricing and a contact form…"
              rows={3}
              disabled={isBuilding}
              className="resize-none text-sm"
              onKeyDown={(event) => {
                if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                  event.preventDefault();
                  void runBuild(prompt);
                }
              }}
            />

            <div className="mt-2 flex flex-wrap gap-1.5">
              {EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  disabled={isBuilding}
                  onClick={() => handlePromptChange(example)}
                  className="rounded-full border border-gray-200 px-2.5 py-1 text-[11px] text-gray-600 transition-colors hover:border-indigo-300 hover:bg-indigo-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-400 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/40"
                >
                  {example.length > 46 ? `${example.slice(0, 46)}…` : example}
                </button>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button
                onClick={() => void runBuild(prompt)}
                disabled={isBuilding || !prompt.trim()}
                className="gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
              >
                {isBuilding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                {isBuilding ? 'Building…' : site ? 'Rebuild website' : 'Build website'}
              </Button>
              {site && !isBuilding && (
                <>
                  <Button variant="outline" onClick={() => void handleDownloadZip()} disabled={isZipping} className="gap-2">
                    {isZipping ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                    Download ZIP
                  </Button>
                  <Button variant="outline" onClick={handleOpenPreview} className="gap-2">
                    <ExternalLink className="h-4 w-4" />
                    Open in new tab
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setSite(null);
                      setStages(initialStages());
                      setPrompt('');
                      handlePromptChange('');
                    }}
                    className="gap-2 text-gray-500"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset
                  </Button>
                </>
              )}
            </div>
            <p className="mt-2 text-[11px] text-gray-500 dark:text-gray-400">
              Ctrl/⌘ + Enter to build. No account, no server, no GPU — everything runs locally in this tab.
            </p>
          </Card>

          {/* Output */}
          {site ? (
            <Card className="overflow-hidden border-gray-200 dark:border-gray-800 dark:bg-gray-900">
              <div className="border-b border-gray-200 px-4 py-3 dark:border-gray-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold">{site.plan.brandName}</h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{site.plan.tagline}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="secondary" className="capitalize">{site.plan.siteType}</Badge>
                    <Badge variant="secondary">{site.files.length} files</Badge>
                    <Badge
                      className={cn(
                        'gap-1 border',
                        site.verification.passed
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                      )}
                    >
                      <ShieldCheck className="h-3 w-3" />
                      {site.verification.score}/100
                    </Badge>
                    <Badge variant="secondary">{(site.durationMs / 1000).toFixed(1)}s</Badge>
                  </div>
                </div>
              </div>

              <Tabs value={tab} onValueChange={setTab} className="w-full">
                <div className="overflow-x-auto border-b border-gray-200 px-4 dark:border-gray-800">
                  <TabsList className="h-11 w-max gap-1 bg-transparent p-0">
                    <TabsTrigger value="preview" className="gap-1.5 text-xs sm:text-sm">
                      <Eye className="h-3.5 w-3.5" /> Preview
                    </TabsTrigger>
                    <TabsTrigger value="files" className="gap-1.5 text-xs sm:text-sm">
                      <FileCode2 className="h-3.5 w-3.5" /> Files ({site.files.length})
                    </TabsTrigger>
                    <TabsTrigger value="report" className="gap-1.5 text-xs sm:text-sm">
                      <ShieldCheck className="h-3.5 w-3.5" /> Verification
                    </TabsTrigger>
                    <TabsTrigger value="conclusion" className="gap-1.5 text-xs sm:text-sm">
                      <Sparkles className="h-3.5 w-3.5" /> Conclusion
                    </TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="preview" className="m-0">
                  <div className="bg-gray-100 p-3 dark:bg-gray-950">
                    <div className="mb-2 flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
                      <span className="ml-2 truncate rounded-md bg-white px-2 py-0.5 text-[10px] text-gray-500 dark:bg-gray-900 dark:text-gray-400">
                        {site.plan.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.local
                      </span>
                    </div>
                    <iframe
                      title={`${site.plan.brandName} preview`}
                      srcDoc={site.previewHtml}
                      sandbox="allow-scripts allow-forms allow-popups allow-modals"
                      className="h-[70vh] min-h-[520px] w-full rounded-lg border border-gray-200 bg-white dark:border-gray-800"
                    />
                  </div>
                </TabsContent>

                <TabsContent value="files" className="m-0">
                  <div className="grid md:grid-cols-[220px_minmax(0,1fr)]">
                    <div className="max-h-[70vh] overflow-y-auto border-b border-gray-200 p-2 md:border-b-0 md:border-r dark:border-gray-800">
                      {site.files.map((file) => (
                        <button
                          key={file.path}
                          type="button"
                          onClick={() => setActiveFile(file.path)}
                          className={cn(
                            'mb-0.5 flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors',
                            activeFile === file.path
                              ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300'
                              : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                          )}
                        >
                          <span className="min-w-0">
                            <span className="block truncate font-mono">{file.path}</span>
                            <span className="block truncate text-[10px] text-gray-400">
                              {getModel(file.agent).name}
                            </span>
                          </span>
                          <span className={cn('shrink-0 rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase', languageTone(file.language))}>
                            {file.language}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="min-w-0">
                      {activeFileContent && (
                        <>
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-3 py-2 dark:border-gray-800">
                            <div className="min-w-0">
                              <p className="truncate font-mono text-xs font-semibold">{activeFileContent.path}</p>
                              <p className="text-[10px] text-gray-500 dark:text-gray-400">
                                {getModel(activeFileContent.agent).icon} {getModel(activeFileContent.agent).name} ·{' '}
                                {formatBytes(activeFileContent.content)} ·{' '}
                                {activeFileContent.content.split('\n').length} lines
                              </p>
                            </div>
                            <div className="flex gap-1">
                              <Button size="sm" variant="outline" className="h-7 gap-1 px-2 text-[11px]" onClick={() => void handleCopyFile(activeFileContent)}>
                                {copiedPath === activeFileContent.path ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                                Copy
                              </Button>
                              <Button size="sm" variant="outline" className="h-7 gap-1 px-2 text-[11px]" onClick={() => handleDownloadFile(activeFileContent)}>
                                <Download className="h-3 w-3" />
                                Save
                              </Button>
                            </div>
                          </div>
                          <pre className="max-h-[62vh] overflow-auto bg-gray-950 p-3 text-[11px] leading-relaxed text-gray-100">
                            <code>{activeFileContent.content}</code>
                          </pre>
                        </>
                      )}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="report" className="m-0 p-4">
                  <div className="mb-3 flex items-center gap-3">
                    <div
                      className={cn(
                        'flex h-14 w-14 items-center justify-center rounded-full text-lg font-bold',
                        site.verification.passed
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                      )}
                    >
                      {site.verification.score}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">
                        {site.verification.passed ? 'Verification passed' : 'Verification needs attention'}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {site.verification.issues.length === 0
                          ? 'No issues found across all generated files.'
                          : `${site.verification.issues.length} item(s) reviewed by Zevzenith 1.1.`}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {site.verification.issues.length === 0 ? (
                      <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        HTML structure, CSS braces, JavaScript syntax, accessibility and links all passed.
                      </div>
                    ) : (
                      site.verification.issues.map((issue, index) => (
                        <div
                          key={`${issue.type}-${index}`}
                          className={cn(
                            'flex items-start gap-2 rounded-lg border p-2.5 text-xs',
                            issue.severity === 'error'
                              ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300'
                              : issue.severity === 'warning'
                                ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300'
                                : 'border-gray-200 bg-gray-50 text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400'
                          )}
                        >
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-semibold uppercase tracking-wide">{issue.severity} · {issue.type}</p>
                            <p>{issue.message}</p>
                            <p className="mt-0.5 text-[10px] opacity-80">
                              Fix owner: {getModel(issue.assignedTo).name}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {site.verification.notes.length > 0 && (
                    <ul className="mt-3 space-y-1 text-[11px] text-gray-500 dark:text-gray-400">
                      {site.verification.notes.map((note, index) => (
                        <li key={index}>• {note}</li>
                      ))}
                    </ul>
                  )}
                </TabsContent>

                <TabsContent value="conclusion" className="m-0 p-4">
                  <div className="prose prose-sm max-w-none whitespace-pre-wrap text-sm leading-relaxed dark:prose-invert">
                    {site.conclusion}
                  </div>
                </TabsContent>
              </Tabs>
            </Card>
          ) : (
            <Card className="flex min-h-[320px] flex-col items-center justify-center border-dashed border-gray-300 p-8 text-center dark:border-gray-700 dark:bg-gray-900/40">
              {isBuilding ? (
                <>
                  <Loader2 className="mb-3 h-8 w-8 animate-spin text-indigo-500" />
                  <p className="text-sm font-semibold">Running the pipeline…</p>
                  <p className="mt-1 max-w-sm text-xs text-gray-500 dark:text-gray-400">
                    Zevzenith 1.0 is researching, 1.4 is directing, and the coding agents are writing files.
                  </p>
                </>
              ) : (
                <>
                  <Wand2 className="mb-3 h-8 w-8 text-indigo-400" />
                  <p className="text-sm font-semibold">Your website will appear here</p>
                  <p className="mt-1 max-w-sm text-xs text-gray-500 dark:text-gray-400">
                    Describe the site above and press Build. You will get a live preview, every source file, a verification report and a ZIP.
                  </p>
                </>
              )}
            </Card>
          )}
        </div>

        {/* Right: pipeline */}
        <div className="space-y-4">
          <Card className="border-gray-200 p-4 dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Pipeline</h2>
              {isBuilding && <Badge variant="secondary" className="gap-1"><Loader2 className="h-3 w-3 animate-spin" />live</Badge>}
            </div>
            <ol className="space-y-1.5">
              {orderedStages.map((stage) => {
                const model = getModel(stage.model);
                return (
                  <li
                    key={stage.model}
                    className={cn(
                      'flex items-start gap-2.5 rounded-lg border p-2 transition-colors',
                      stage.status === 'running'
                        ? 'border-indigo-300 bg-indigo-50 dark:border-indigo-800 dark:bg-indigo-950/40'
                        : stage.status === 'done'
                          ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/20'
                          : 'border-transparent'
                    )}
                  >
                    <span className="mt-0.5"><StatusIcon status={stage.status} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold">
                        <span className="mr-1">{model.icon}</span>
                        {model.name}
                      </p>
                      <p className="truncate text-[10px] text-gray-500 dark:text-gray-400">
                        {stage.status === 'pending' ? model.tagline : stage.label}
                      </p>
                      {stage.detail && (
                        <p className="mt-0.5 truncate text-[10px] font-medium text-indigo-600 dark:text-indigo-400">
                          {stage.detail}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 rounded bg-gray-100 px-1 py-0.5 text-[9px] font-mono text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                      t{model.temperature.toFixed(1)}
                    </span>
                  </li>
                );
              })}
            </ol>
          </Card>

          <Card className="border-gray-200 p-4 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="mb-2 text-sm font-semibold">What each model does</h2>
            <div className="space-y-2 text-[11px] leading-relaxed text-gray-600 dark:text-gray-400">
              <p><strong className="text-gray-800 dark:text-gray-200">1.0</strong> searches the web and live data feeds.</p>
              <p><strong className="text-gray-800 dark:text-gray-200">1.2</strong> compiles the research into a brief.</p>
              <p><strong className="text-gray-800 dark:text-gray-200">1.4</strong> invents the brand, palette and section plan at temperature 2.0.</p>
              <p><strong className="text-gray-800 dark:text-gray-200">1.3</strong> writes HTML, CSS and the interface JavaScript.</p>
              <p><strong className="text-gray-800 dark:text-gray-200">1.5</strong> writes the Express backend, SQL schema and README.</p>
              <p><strong className="text-gray-800 dark:text-gray-200">Zevzenus 1.1</strong> owns core-language utilities.</p>
              <p><strong className="text-gray-800 dark:text-gray-200">Zevzenus 1.2</strong> owns deployment and platform config.</p>
              <p><strong className="text-gray-800 dark:text-gray-200">1.1</strong> verifies every file and routes fixes.</p>
              <p><strong className="text-gray-800 dark:text-gray-200">Zevzenus 1.0</strong> writes the final conclusion.</p>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
