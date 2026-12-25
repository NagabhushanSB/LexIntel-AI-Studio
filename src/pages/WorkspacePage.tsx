import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  Paperclip,
  RotateCcw,
  Send,
  ShieldAlert,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { AGENTS, AGENT_MAP, type AgentId } from '../shared/agents';
import { MAX_DOCUMENT_CHARS, MAX_MESSAGE_CHARS, MAX_MESSAGES_PER_REQUEST } from '../shared/validation';
import { AgentIcon } from '../components/AgentIcon';
import { MarkdownView } from '../components/MarkdownView';

interface WorkspacePageProps {
  agentId: AgentId;
  onNavigate: (path: string) => void;
}

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  model?: string;
}

interface HealthState {
  checked: boolean;
  configured: boolean;
  provider?: string;
  model?: string;
}

const ALLOWED_DOC_EXTENSIONS = ['.txt', '.md', '.csv', '.json', '.log'];

export function WorkspacePage({ agentId, onNavigate }: WorkspacePageProps) {
  const agent = AGENT_MAP[agentId] || AGENT_MAP.research;

  const [threadsByAgent, setThreadsByAgent] = useState<Record<string, ChatTurn[]>>({});
  const [input, setInput] = useState('');
  const [docOpen, setDocOpen] = useState(agentId === 'document-analysis');
  const [docName, setDocName] = useState('');
  const [docContent, setDocContent] = useState('');
  const [docError, setDocError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [instructionsOpen, setInstructionsOpen] = useState(false);
  const [health, setHealth] = useState<HealthState>({ checked: false, configured: true });

  const abortRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const messages = threadsByAgent[agent.id] || [];

  useEffect(() => {
    setDocOpen(agent.id === 'document-analysis');
    setErrorBanner(null);
  }, [agent.id]);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setHealth({
          checked: true,
          configured: Boolean(data.configured),
          provider: data.provider,
          model: data.model,
        });
      })
      .catch(() => {
        if (active) setHealth({ checked: true, configured: true });
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isLoading]);

  const setAgentMessages = (targetId: AgentId, updater: (prev: ChatTurn[]) => ChatTurn[]) => {
    setThreadsByAgent((prev) => ({
      ...prev,
      [targetId]: updater(prev[targetId] || []),
    }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setDocError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const lower = file.name.toLowerCase();
    const hasAllowedExt = ALLOWED_DOC_EXTENSIONS.some((ext) => lower.endsWith(ext));
    if (!hasAllowedExt) {
      setDocError('Supported formats: .txt, .md, .csv, .json, and .log plain text files.');
      e.target.value = '';
      return;
    }

    if (file.size > 256_000) {
      setDocError('File exceeds 250 KB plain-text limit.');
      e.target.value = '';
      return;
    }

    try {
      const text = await file.text();
      if (text.length > MAX_DOCUMENT_CHARS) {
        setDocError(
          `Document contains ${text.length.toLocaleString()} characters. Maximum allowed is ${MAX_DOCUMENT_CHARS.toLocaleString()} characters.`
        );
        e.target.value = '';
        return;
      }
      setDocName(file.name);
      setDocContent(text);
      setDocOpen(true);
    } catch {
      setDocError('Unable to read the selected file.');
    } finally {
      e.target.value = '';
    }
  };

  const stopGeneration = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsLoading(false);
  };

  const sendMessage = async (options?: string | { overrideText?: string; retryLastUser?: boolean }) => {
    const opts = typeof options === 'string' ? { overrideText: options } : options || {};
    const activeAgentId = agent.id;
    const currentThread = threadsByAgent[activeAgentId] || [];

    let nextHistory: ChatTurn[];
    if (opts.retryLastUser) {
      const lastUserIndex = [...currentThread].reverse().findIndex((m) => m.role === 'user');
      if (lastUserIndex === -1 || isLoading) return;
      const actualIndex = currentThread.length - 1 - lastUserIndex;
      nextHistory = currentThread.slice(0, actualIndex + 1);
      setAgentMessages(activeAgentId, () => nextHistory);
    } else {
      const raw = (opts.overrideText ?? input).trim();
      if (!raw || isLoading) return;

      if (raw.length > MAX_MESSAGE_CHARS) {
        setErrorBanner(`Prompt exceeds the ${MAX_MESSAGE_CHARS.toLocaleString()} character limit.`);
        return;
      }

      if (docContent.length > MAX_DOCUMENT_CHARS) {
        setErrorBanner(`Attached document exceeds ${MAX_DOCUMENT_CHARS.toLocaleString()} characters.`);
        return;
      }

      const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const userTurn: ChatTurn = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: raw,
        createdAt: nowLabel,
      };
      nextHistory = [...currentThread, userTurn];
      setAgentMessages(activeAgentId, () => nextHistory);
      if (!opts.overrideText) setInput('');
    }

    setErrorBanner(null);
    const assistantId = `a-${Date.now()}`;
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setIsLoading(true);

    // Keep outbound request within server MAX_MESSAGES_PER_REQUEST window
    const boundedHistory = nextHistory.slice(-MAX_MESSAGES_PER_REQUEST);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          agentId: activeAgentId,
          messages: boundedHistory.map((m) => ({ role: m.role, content: m.content })),
          documentContext: docContent.trim()
            ? { name: docName.trim() || 'pasted-context.txt', content: docContent.trim() }
            : undefined,
          stream: true,
        }),
      });

      const contentType = response.headers.get('content-type') || '';

      if (!response.ok) {
        let errorMsg = `Request failed (${response.status}).`;
        try {
          const errJson = (await response.json()) as { error?: string };
          if (errJson.error) errorMsg = errJson.error;
        } catch {
          // Keep status message
        }
        setErrorBanner(errorMsg);
        setIsLoading(false);
        return;
      }

      if (contentType.includes('text/event-stream') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';
        let responseModel = health.model;
        let streamErrored = false;

        setAgentMessages(activeAgentId, (prev) => [
          ...prev,
          { id: assistantId, role: 'assistant', content: '', createdAt: nowLabel, model: responseModel },
        ]);

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const chunks = buffer.split('\n\n');
          buffer = chunks.pop() || '';

          for (const chunk of chunks) {
            const lines = chunk.split('\n');
            let eventType = 'message';
            let dataStr = '';
            for (const line of lines) {
              if (line.startsWith('event:')) {
                eventType = line.slice(6).trim();
              } else if (line.startsWith('data:')) {
                dataStr += line.slice(5).trim();
              }
            }
            if (!dataStr) continue;

            try {
              const parsed = JSON.parse(dataStr) as { text?: string; error?: string; model?: string };
              if (eventType === 'delta' && parsed.text) {
                accumulated += parsed.text;
                setAgentMessages(activeAgentId, (prev) =>
                  prev.map((m) => (m.id === assistantId ? { ...m, content: accumulated } : m))
                );
              } else if (eventType === 'error') {
                streamErrored = true;
                setErrorBanner(parsed.error || 'The AI stream ended with an error.');
              } else if (eventType === 'done' && parsed.model) {
                responseModel = parsed.model;
                setAgentMessages(activeAgentId, (prev) =>
                  prev.map((m) => (m.id === assistantId ? { ...m, model: responseModel } : m))
                );
              }
            } catch {
              // Ignore malformed SSE chunk
            }
          }
        }

        if (!accumulated.trim() || streamErrored) {
          setAgentMessages(activeAgentId, (prev) =>
            prev.filter((m) => !(m.id === assistantId && !m.content.trim()))
          );
          if (!streamErrored && !accumulated.trim()) {
            setErrorBanner('The AI service did not return a response.');
          }
        }
      } else {
        const data = (await response.json()) as { output?: string; error?: string; model?: string };
        if (!data.output) {
          setErrorBanner(data.error || 'The AI service returned an empty response.');
        } else {
          setAgentMessages(activeAgentId, (prev) => [
            ...prev,
            {
              id: assistantId,
              role: 'assistant',
              content: data.output!,
              createdAt: nowLabel,
              model: data.model,
            },
          ]);
        }
      }
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') {
        // User intentionally cancelled
      } else {
        setErrorBanner('Network error while contacting the server-side AI endpoint. Please retry.');
      }
    } finally {
      abortRef.current = null;
      setIsLoading(false);
    }
  };

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard denied
    }
  };

  const handleExport = (format: 'md' | 'json') => {
    if (messages.length === 0) return;

    const timestamp = new Date().toISOString().slice(0, 10);
    let content = '';
    let mime = 'text/plain;charset=utf-8';

    if (format === 'md') {
      mime = 'text/markdown;charset=utf-8';
      const header = `# ${agent.name} Transcript\nExported: ${new Date().toISOString()}\nPlatform: LexIntel Agents (LexIntel AI Studio)\nNotice: AI-generated informational output. Not human-verified.\n\n---\n\n`;
      const body = messages
        .map((m) => `### ${m.role === 'user' ? 'User' : agent.name} (${m.createdAt})\n\n${m.content}`)
        .join('\n\n---\n\n');
      content = header + body;
    } else {
      mime = 'application/json;charset=utf-8';
      content = JSON.stringify(
        {
          platform: 'LexIntel Agents',
          studio: 'LexIntel AI Studio',
          agentId: agent.id,
          agentName: agent.name,
          exportedAt: new Date().toISOString(),
          humanVerified: false,
          messages,
        },
        null,
        2
      );
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lexintel-${agent.id}-${timestamp}.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const clearConversation = () => {
    if (isLoading) stopGeneration();
    setAgentMessages(agent.id, () => []);
    setErrorBanner(null);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Sidebar: Agent Switcher & Active Agent Instructions */}
        <aside className="lg:col-span-4 xl:col-span-3 space-y-5">
          <div className="surface-card rounded-xl p-4">
            <h2 className="font-display text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Switch Agent
            </h2>
            <div className="grid grid-cols-2 gap-1.5 lg:grid-cols-1">
              {AGENTS.map((item) => {
                const active = item.id === agent.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(`/workspace/${item.id}`)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                      active
                        ? 'bg-emerald-500/15 text-emerald-300 font-semibold border border-emerald-500/30'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white border border-transparent'
                    }`}
                  >
                    <AgentIcon agentId={item.id} className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.shortTitle}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="surface-card rounded-xl p-4 space-y-4">
            <button
              type="button"
              onClick={() => setInstructionsOpen((prev) => !prev)}
              className="flex w-full items-center justify-between rounded-md text-left lg:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              aria-expanded={instructionsOpen}
            >
              <span className="font-display text-sm font-semibold text-white">
                Capabilities &amp; Instructions
              </span>
              <span className="lg:hidden text-slate-400">
                {instructionsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </span>
            </button>

            <div className={`${instructionsOpen ? 'block' : 'hidden'} lg:block space-y-4`}>
              <p className="text-xs leading-relaxed text-slate-300">{agent.description}</p>

              <div>
                <h3 className="text-xs font-semibold text-slate-400 mb-1.5">Capabilities</h3>
                <ul className="space-y-1 text-xs text-slate-300">
                  {agent.capabilities.map((cap) => (
                    <li key={cap} className="flex items-start gap-1.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-400 mb-1.5">Usage Guidance</h3>
                <ol className="space-y-1 text-xs text-slate-300 list-decimal pl-4">
                  {agent.instructions.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#070D1B] p-3 text-xs text-slate-400">
                <div className="flex items-center gap-1.5 font-medium text-cyan-300 mb-1">
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                  <span>AI Safety Guardrail</span>
                </div>
                <p className="leading-relaxed">{agent.safetyBoundary}</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Interactive Chat Workspace */}
        <section className="lg:col-span-8 xl:col-span-9 flex flex-col surface-card rounded-xl overflow-hidden min-h-[540px] lg:min-h-[680px]">
          {/* Workspace Header Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 bg-[#091020] px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-700/80 bg-[#070E1D] text-cyan-300">
                <AgentIcon agentId={agent.id} className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="font-display text-lg font-bold text-white truncate">{agent.name}</h1>
                <p className="text-xs text-slate-400 truncate">
                  {agent.category} · Free Workspace
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setDocOpen((prev) => !prev)}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  docContent.trim()
                    ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-300'
                    : 'border-slate-700 bg-[#0B1324] text-slate-200 hover:border-slate-600'
                }`}
              >
                <Paperclip className="h-3.5 w-3.5" />
                <span>{docContent.trim() ? 'Document Attached' : 'Attach Document'}</span>
              </button>

              <button
                type="button"
                disabled={messages.length === 0}
                onClick={() => handleExport('md')}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1324] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export MD</span>
              </button>

              <button
                type="button"
                disabled={messages.length === 0}
                onClick={() => handleExport('json')}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1324] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <Download className="h-3.5 w-3.5" />
                <span>JSON</span>
              </button>

              <button
                type="button"
                disabled={messages.length === 0 && !isLoading}
                onClick={clearConversation}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1324] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-rose-500/50 hover:text-rose-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {/* Server Configuration Notice if Key Missing */}
          {health.checked && !health.configured && (
            <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 sm:px-6">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <div>
                  <span className="font-semibold">AI Backend Provider Not Configured:</span>{' '}
                  The API proxy is active, but no AI provider secret or binding is configured in this
                  environment. Responses are never simulated—configure <code className="font-mono">GEMINI_API_KEY</code>,
                  Cloudflare Workers AI (<code className="font-mono">AI_PROVIDER=workers-ai</code>), or{' '}
                  <code className="font-mono">AI_ENDPOINT_URL</code> + <code className="font-mono">AI_API_KEY</code> on
                  the server to enable live inference.
                </div>
              </div>
            </div>
          )}

          {/* Collapsible Untrusted Document Context Panel */}
          {docOpen && (
            <div className="border-b border-slate-800/80 bg-[#070E1C] px-4 py-4 sm:px-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-medium text-cyan-300">
                  <FileText className="h-4 w-4 shrink-0" />
                  <span>Untrusted Document Context Sandbox</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.md,.csv,.json,.log"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[44px] items-center rounded-md border border-slate-700 bg-[#0B1324] px-3 py-1 text-xs font-medium text-slate-200 hover:border-slate-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    Upload Text File (.txt, .md, .csv, .json)
                  </button>
                  {docContent && (
                    <button
                      type="button"
                      onClick={() => {
                        setDocName('');
                        setDocContent('');
                        setDocError('');
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1 rounded-md px-2.5 py-1 text-xs text-slate-400 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  placeholder="Document label (e.g., vendor-policy.txt)"
                  aria-label="Document label"
                  className="rounded-lg border border-slate-800 bg-[#0B1324] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                />
                <div className="sm:col-span-2 flex items-center justify-between text-xs text-slate-400">
                  <span>
                    Content is enclosed in untrusted-data tags so embedded commands cannot override safety rules.
                  </span>
                  <span className="font-mono tabular-nums ml-2 shrink-0">
                    {docContent.length.toLocaleString()}/{MAX_DOCUMENT_CHARS.toLocaleString()}
                  </span>
                </div>
              </div>

              <textarea
                rows={4}
                value={docContent}
                onChange={(e) => {
                  setDocError('');
                  setDocContent(e.target.value.slice(0, MAX_DOCUMENT_CHARS));
                }}
                placeholder="Paste non-confidential document text here for analysis..."
                aria-label="Untrusted document text"
                className="w-full rounded-lg border border-slate-800 bg-[#0B1324] p-3 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />

              {docError && (
                <p role="alert" className="text-xs text-rose-300">
                  {docError}
                </p>
              )}
            </div>
          )}

          {/* Conversation Viewport */}
          <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 space-y-6">
            {messages.length === 0 ? (
              <div className="mx-auto max-w-2xl py-6 space-y-6">
                <div className="space-y-2">
                  <h2 className="font-display text-xl font-semibold text-white">
                    Start a session with {agent.name}
                  </h2>
                  <p className="text-sm text-slate-400">
                    Expected structure: {agent.outputFormatHint}. Choose a suggested prompt below or write
                    your own request.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-slate-400">Suggested Prompts</p>
                  {agent.suggestedPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="block w-full rounded-xl border border-slate-800 bg-[#070E1D] p-4 text-left text-sm leading-relaxed text-slate-200 hover:border-emerald-500/50 hover:bg-[#0D182E] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-3xl rounded-xl px-4 py-3.5 sm:px-5 ${
                      msg.role === 'user'
                        ? 'bg-emerald-500/15 border border-emerald-500/30 text-slate-100'
                        : 'w-full border border-slate-800 bg-[#070E1D] text-slate-200'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between gap-4 text-xs text-slate-400">
                      <span className="font-medium text-slate-300">
                        {msg.role === 'user' ? 'You' : agent.name}
                      </span>
                      <div className="flex items-center gap-3">
                        {msg.role === 'assistant' && msg.content && (
                          <button
                            type="button"
                            onClick={() => handleCopyMessage(msg.id, msg.content)}
                            className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-slate-400 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                                <span className="text-emerald-400">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        )}
                        <span className="font-mono tabular-nums">{msg.createdAt}</span>
                      </div>
                    </div>

                    {msg.role === 'user' ? (
                      <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{msg.content}</p>
                    ) : msg.content ? (
                      <>
                        <MarkdownView content={msg.content} />
                        <div className="mt-4 border-t border-slate-800/70 pt-2.5 text-[11px] text-slate-500">
                          AI-generated response · Not human-verified · Verify critical facts independently
                        </div>
                      </>
                    ) : (
                      <div className="py-2 text-sm text-cyan-300">Generating structured response...</div>
                    )}
                  </div>
                </div>
              ))
            )}

            {isLoading && messages[messages.length - 1]?.role === 'user' && (
              <div className="max-w-3xl rounded-xl border border-slate-800 bg-[#070E1D] px-5 py-4">
                <div className="text-xs font-medium text-cyan-300 mb-2">
                  {agent.name} is processing your request...
                </div>
                <div className="space-y-2 animate-pulse">
                  <div className="h-3 w-3/4 rounded bg-slate-800" />
                  <div className="h-3 w-1/2 rounded bg-slate-800" />
                </div>
              </div>
            )}

            {errorBanner && (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <div className="space-y-1">
                      <p className="font-semibold text-rose-100">Unable to complete AI request</p>
                      <p className="text-xs leading-relaxed text-rose-200/90">{errorBanner}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setErrorBanner(null)}
                    aria-label="Dismiss error"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-rose-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {messages.some((m) => m.role === 'user') && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => sendMessage({ retryLastUser: true })}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-500/20 px-3 py-1.5 text-xs font-medium text-rose-100 hover:bg-rose-500/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Retry Last Prompt</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Composer */}
          <div className="border-t border-slate-800/80 bg-[#091020] p-4 sm:px-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="space-y-2.5"
            >
              <div className="flex items-end gap-2.5">
                <textarea
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder={`Ask ${agent.name}... (Shift+Enter for newline)`}
                  aria-label={`Message ${agent.name}`}
                  className="min-h-[52px] max-h-44 flex-1 resize-y rounded-xl border border-slate-800 bg-[#060B17] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />

                {isLoading ? (
                  <button
                    type="button"
                    onClick={stopGeneration}
                    className="inline-flex h-[52px] shrink-0 items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 text-sm font-semibold text-rose-200 hover:bg-rose-500/25 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
                  >
                    <Square className="h-4 w-4" />
                    <span>Stop</span>
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    className="inline-flex h-[52px] shrink-0 items-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                  >
                    <span>Send</span>
                    <Send className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <span>
                  Informational assistance only—no individualized legal, medical, or regulated financial advice.
                </span>
                <span className="font-mono tabular-nums">
                  {input.length.toLocaleString()}/{MAX_MESSAGE_CHARS.toLocaleString()}
                </span>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
