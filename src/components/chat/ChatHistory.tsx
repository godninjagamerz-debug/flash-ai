import { useState, useRef } from 'react';
import {
  MessageSquare, Plus, Trash2, X, Search,
  Pencil, Check, FileText, History, Brain,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ZevronatLogo } from '@/components/common/ZevronatLogo';
import { cn } from '@/lib/utils';
import type { Conversation } from '@/types/types';

interface ChatHistoryProps {
  conversations: Conversation[];
  currentConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;
  onRenameConversation?: (id: string, title: string) => void;
  /** System prompt per conversation — stored locally */
  systemPrompts?: Record<string, string>;
  onSystemPromptChange?: (id: string, prompt: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function ChatHistory({
  conversations,
  currentConversationId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  onRenameConversation,
  systemPrompts = {},
  onSystemPromptChange,
  isOpen,
  onClose,
}: ChatHistoryProps) {
  const [search, setSearch] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [systemPromptId, setSystemPromptId] = useState<string | null>(null);
  const [systemPromptValue, setSystemPromptValue] = useState('');
  const renameInputRef = useRef<HTMLInputElement>(null);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    if (diffInHours < 24) return 'Today';
    if (diffInHours < 48) return 'Yesterday';
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return date.toLocaleDateString();
  };

  // Filter + group
  const filtered = conversations.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase())
  );
  const today: Conversation[] = [];
  const yesterday: Conversation[] = [];
  const older: Conversation[] = [];
  filtered.forEach((c) => {
    const h = (Date.now() - new Date(c.updated_at).getTime()) / 3600000;
    if (h < 24) today.push(c);
    else if (h < 48) yesterday.push(c);
    else older.push(c);
  });

  const startRename = (conv: Conversation, e: React.MouseEvent) => {
    e.stopPropagation();
    setRenamingId(conv.id);
    setRenameValue(conv.title);
    setTimeout(() => renameInputRef.current?.focus(), 0);
  };

  const submitRename = (id: string) => {
    if (renameValue.trim() && onRenameConversation) {
      onRenameConversation(id, renameValue.trim());
    }
    setRenamingId(null);
  };

  const openSystemPrompt = (conv: Conversation, e: React.MouseEvent) => {
    e.stopPropagation();
    setSystemPromptId(conv.id);
    setSystemPromptValue(systemPrompts[conv.id] || '');
  };

  const saveSystemPrompt = (id: string) => {
    onSystemPromptChange?.(id, systemPromptValue);
    setSystemPromptId(null);
  };

  const ConvItem = ({ conv }: { conv: Conversation }) => {
    const isActive = currentConversationId === conv.id;
    const isRenaming = renamingId === conv.id;
    const hasSystemPrompt = !!systemPrompts[conv.id];

    return (
      <div
        className={cn(
          'group relative flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all min-w-0 w-full',
          isActive
            ? 'bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-800 shadow-sm'
            : 'hover:bg-gray-100 dark:hover:bg-gray-800 border border-transparent'
        )}
        onClick={() => { if (!isRenaming) { onSelectConversation(conv.id); onClose(); } }}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <MessageSquare className={cn(
            'w-3.5 h-3.5 shrink-0',
            isActive ? 'text-indigo-500' : 'text-gray-400 dark:text-gray-500'
          )} />

          <div className="min-w-0 flex-1">
            {isRenaming ? (
              <div className="flex items-center gap-1 min-w-0" onClick={e => e.stopPropagation()}>
                <input
                  ref={renameInputRef}
                  value={renameValue}
                  onChange={e => setRenameValue(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') submitRename(conv.id);
                    if (e.key === 'Escape') setRenamingId(null);
                  }}
                  className="w-full min-w-0 text-[13px] bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-800 rounded px-1.5 py-0.5 outline-none"
                />
              </div>
            ) : (
              <div className="flex items-center gap-1 min-w-0">
                <p className={cn(
                  'text-[13px] font-medium truncate leading-tight flex-1 block',
                  isActive ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-gray-700 dark:text-gray-300'
                )}>
                  {conv.title}
                </p>
                {hasSystemPrompt && (
                  <FileText className="w-3 h-3 text-gray-400 dark:text-gray-500 shrink-0" aria-label="Has system prompt" />
                )}
              </div>
            )}
            <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">{formatDate(conv.updated_at)}</p>
          </div>
        </div>

        {/* Action buttons — visible on hover */}
        {!isRenaming && (
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <Button
              variant="ghost" size="icon"
              className="h-6 w-6 hover:bg-indigo-50 dark:hover:bg-indigo-900/30"
              title="Rename"
              onClick={e => startRename(conv, e)}
            >
              <Pencil className="w-3 h-3 text-gray-400" />
            </Button>
            <Button
              variant="ghost" size="icon"
              className="h-6 w-6 hover:bg-indigo-50 dark:hover:bg-indigo-900/30"
              title="System prompt"
              onClick={e => openSystemPrompt(conv, e)}
            >
              <FileText className="w-3 h-3 text-gray-400" />
            </Button>
            <Button
              variant="ghost" size="icon"
              className="h-6 w-6 hover:bg-red-50 dark:hover:bg-red-900/30"
              title="Delete"
              onClick={e => { e.stopPropagation(); onDeleteConversation(conv.id); }}
            >
              <Trash2 className="w-3 h-3 text-red-500" />
            </Button>
          </div>
        )}
      </div>
    );
  };

  const SectionLabel = ({ label }: { label: string }) => (
    <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-400 px-3 pt-3 pb-1">
      {label}
    </p>
  );

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside className={cn(
        'fixed md:static inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 flex flex-col transition-transform duration-300 ease-out shadow-2xl md:shadow-none min-w-0',
        isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      )}>
        {/* Header */}
        <div className="px-4 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <ZevronatLogo className="w-7 h-7 rounded-lg" />
            <span className="text-base font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-transparent">
              Zevronat AI
            </span>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="md:hidden h-8 w-8">
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* New Chat */}
        <div className="px-3 pt-3 pb-2 shrink-0">
          <Button
            onClick={() => { onNewConversation(); onClose(); }}
            className="w-full h-9 text-sm font-semibold bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 shadow-sm gap-2 text-white"
          >
            <Plus className="w-4 h-4" />
            New Chat
          </Button>
        </div>

        {/* Search */}
        <div className="px-3 pb-2 shrink-0">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 dark:text-gray-500 pointer-events-none" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search conversations…"
              className="w-full h-8 pl-8 pr-3 text-xs bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 placeholder:text-gray-400 dark:placeholder:text-gray-500"
            />
            {search && (
              <button onClick={() => setSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Conversation list */}
        <ScrollArea className="flex-1 min-h-0 w-full overflow-hidden">
          <div className="px-2 pb-4 w-full min-w-0">
            {filtered.length === 0 ? (
              <div className="text-center py-10 px-4">
                <MessageSquare className="w-10 h-10 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                  {search ? 'No results' : 'No conversations yet'}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  {search ? `Nothing matched "${search}"` : 'Start a new chat above'}
                </p>
              </div>
            ) : (
              <>
                {today.length > 0 && (
                  <><SectionLabel label="Today" />{today.map(c => <ConvItem key={c.id} conv={c} />)}</>
                )}
                {yesterday.length > 0 && (
                  <><SectionLabel label="Yesterday" />{yesterday.map(c => <ConvItem key={c.id} conv={c} />)}</>
                )}
                {older.length > 0 && (
                  <><SectionLabel label="Older" />{older.map(c => <ConvItem key={c.id} conv={c} />)}</>
                )}
              </>
            )}
          </div>
        </ScrollArea>

        {/* Footer - Learning Cache Stats */}
        <div className="px-3 pt-2 pb-3 shrink-0 border-t border-gray-200 dark:border-gray-800">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              window.location.href = '/settings#cache';
              onClose();
            }}
            className="w-full h-8 text-xs font-medium rounded-xl border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-start gap-2 text-gray-600 dark:text-gray-400"
          >
            <Brain className="w-3.5 h-3.5 text-indigo-500" />
            <span>Learning Cache & Settings</span>
          </Button>
        </div>

      </aside>

      {/* System Prompt Dialog */}
      {systemPromptId && (
        <div
          className="fixed inset-0 z-[60] flex items-end md:items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setSystemPromptId(null)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 shadow-2xl space-y-3"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-500" />
                System Prompt
              </h3>
              <button onClick={() => setSystemPromptId(null)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Add a custom instruction for this conversation. The AI will follow this throughout.
            </p>
            <textarea
              value={systemPromptValue}
              onChange={e => setSystemPromptValue(e.target.value)}
              placeholder="e.g. You are a Python tutor. Always explain concepts with code examples."
              rows={4}
              className="w-full text-xs bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 resize-none outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 placeholder:text-gray-400 dark:placeholder:text-gray-500"
            />
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => setSystemPromptId(null)}>
                Cancel
              </Button>
              <Button size="sm" className="h-8 text-xs gap-1.5" onClick={() => saveSystemPrompt(systemPromptId)}>
                <Check className="w-3.5 h-3.5" />Save
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}