import { useState } from 'react';
import { ArrowRight, ShieldCheck, Layers, Cpu, Lock } from 'lucide-react';
import { AGENTS, type AgentId } from '../shared/agents';
import { AgentIcon } from '../components/AgentIcon';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

const PILLARS = [
  {
    number: '01',
    title: 'Separated AI Proxy',
    description:
      'All prompts route through a dedicated server or Cloudflare Worker endpoint. API credentials never touch browser code.',
    icon: Lock,
  },
  {
    number: '02',
    title: 'Untrusted Document Isolation',
    description:
      'Uploaded files and pasted text are wrapped in strict data boundaries so embedded instructions cannot hijack agent behavior.',
    icon: ShieldCheck,
  },
  {
    number: '03',
    title: 'Honest Safety Boundaries',
    description:
      'Agents separate established concepts from assumptions, refuse to fabricate citations, and avoid regulated individualized advice.',
    icon: Layers,
  },
  {
    number: '04',
    title: 'Zero-Cost Edge Portability',
    description:
      'Built with React, TypeScript, and clean REST contracts ready for Cloudflare Pages, Cloudflare Workers, or Node hosting.',
    icon: Cpu,
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [archImgFailed, setArchImgFailed] = useState(false);

  const openAgent = (agentId: AgentId) => {
    onNavigate(`/workspace/${agentId}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-800/80 bg-gradient-to-b from-[#081022] to-[#060B17]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-7 space-y-6">
              <p className="text-sm font-medium tracking-wide text-cyan-300">
                LexIntel AI Studio · Free Public AI Platform
              </p>

              <h1 className="font-display text-[clamp(2.25rem,4vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-white">
                Intelligent Agents. Limitless Possibilities.
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                LexIntel Agents provides eight specialized AI assistants for research, legal education,
                business intelligence, content drafting, career planning, productivity, document review,
                and custom workflow architecture—free to access with minimal data collection.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/marketplace')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                >
                  <span>Explore Agent Marketplace</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/how-it-works')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-700 bg-[#0B1324] px-5 py-3 text-sm font-medium text-slate-200 hover:border-slate-500 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <span>How It Works</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-64 sm:h-80 lg:h-full min-h-[320px] w-full overflow-hidden rounded-xl border border-slate-800 bg-[#0B1324]">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_lexintel_command_1797473578815.jpg"
                    alt="LexIntel Agents architectural command studio with dark navy surfaces and emerald-cyan linear illumination"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B1324] via-[#0F1E3A] to-[#061224] p-8 text-center">
                    <Cpu className="h-10 w-10 text-emerald-400 mb-3" />
                    <p className="font-display text-lg font-semibold text-white">LexIntel Agents</p>
                    <p className="text-sm text-slate-400 mt-1">Eight Specialized AI Workspaces</p>
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060B17]/80 via-[#060B17]/15 to-transparent"
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-slate-200">
                  <span>LexIntel AI Studio</span>
                  <span className="text-slate-300">Stateless Server Proxy · Zero Cost</span>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Structural Fact Strip */}
          <div className="mt-12 grid grid-cols-2 gap-6 border-t border-slate-800/80 pt-8 lg:grid-cols-4">
            <div>
              <div className="font-display text-2xl font-bold text-white tabular-nums">08</div>
              <div className="mt-1 text-sm text-slate-400">Dedicated Professional Agents</div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-emerald-400 tabular-nums">100%</div>
              <div className="mt-1 text-sm text-slate-400">Free Public Access · No Tiers</div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-white tabular-nums">Zero</div>
              <div className="mt-1 text-sm text-slate-400">Server-Side Chat Retention</div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-cyan-300 tabular-nums">Edge</div>
              <div className="mt-1 text-sm text-slate-400">Cloudflare Pages &amp; Workers Ready</div>
            </div>
          </div>
        </div>
      </section>

      {/* Eight AI Agents Directory */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Eight Purpose-Built AI Agents
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
              Select an agent to open its dedicated workspace with domain instructions, suggested prompts,
              structured exports, and AI safety guardrails.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/marketplace')}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Filter &amp; compare all agents</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {AGENTS.map((agent, index) => (
            <article
              key={agent.id}
              className="surface-card flex flex-col justify-between rounded-xl p-5 transition-colors hover:border-emerald-500/40"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{agent.category}</span>
                  <span className="font-mono tabular-nums text-slate-500">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-700/80 bg-[#070E1D] text-cyan-300">
                    <AgentIcon agentId={agent.id} className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-white leading-snug">
                    {agent.name}
                  </h3>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-300">{agent.summary}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => openAgent(agent.id)}
                  className="inline-flex min-h-[40px] w-full items-center justify-between rounded-lg bg-[#070E1D] px-3.5 py-2 text-sm font-medium text-slate-200 hover:bg-emerald-500 hover:text-slate-950 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Architecture & Security Principles */}
      <section className="border-y border-slate-800/80 bg-[#080F1E]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="relative h-72 lg:h-full min-h-[320px] overflow-hidden rounded-xl border border-slate-800 bg-[#0B1324]">
                {!archImgFailed ? (
                  <img
                    src="/src/assets/images/architecture_ai_network_1797473578993.jpg"
                    alt="Isometric dark navy modular AI compute layers with emerald and cyan optical pathways"
                    referrerPolicy="no-referrer"
                    onError={() => setArchImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#0B1324] p-8 text-center">
                    <ShieldCheck className="h-10 w-10 text-cyan-400 mb-3" />
                    <p className="font-display text-lg font-semibold text-white">Security-First Architecture</p>
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080F1E]/75 via-transparent to-transparent"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Built with Cybersecurity &amp; AI Safety Discipline
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400 sm:text-base">
                  Designed by founder Nagabhushan S B under LexIntel AI Studio to keep user data minimal,
                  protect server credentials, and communicate AI limitations transparently.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.number}
                      className="rounded-xl border border-slate-800 bg-[#0B1324] p-5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span className="font-mono text-emerald-400">{pillar.number}.</span>
                        <Icon className="h-4 w-4 text-cyan-300" />
                      </div>
                      <h3 className="font-display text-base font-semibold text-white">{pillar.title}</h3>
                      <p className="text-sm leading-relaxed text-slate-400">{pillar.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Custom Workflow CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="surface-card flex flex-col items-start justify-between gap-6 rounded-xl p-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl font-bold text-white">
              Need a Tailored Agent Blueprint?
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Submit a workflow specification through Custom Agent Requests or prototype your architecture
              immediately inside the Custom Workflow Agent workspace.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/custom-requests')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap"
            >
              <span>Request Custom Agent</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => openAgent('custom-workflow')}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-700 bg-[#070E1D] px-5 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap"
            >
              Open Workflow Agent
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
