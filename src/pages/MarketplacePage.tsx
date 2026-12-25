import { useMemo, useState } from 'react';
import { ArrowRight, Check, Search, ShieldAlert } from 'lucide-react';
import { AGENTS, type AgentCategory, type AgentId } from '../shared/agents';
import { AgentIcon } from '../components/AgentIcon';

interface MarketplacePageProps {
  onNavigate: (path: string) => void;
}

const CATEGORIES: Array<'All' | AgentCategory> = [
  'All',
  'Analysis & Research',
  'Strategy & Operations',
  'Communication & Growth',
  'Technical & Automation',
];

export function MarketplacePage({ onNavigate }: MarketplacePageProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | AgentCategory>('All');

  const filteredAgents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return AGENTS.filter((agent) => {
      const matchesCategory = selectedCategory === 'All' || agent.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        agent.name.toLowerCase().includes(q) ||
        agent.summary.toLowerCase().includes(q) ||
        agent.description.toLowerCase().includes(q) ||
        agent.capabilities.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [search, selectedCategory]);

  const handleLaunch = (id: AgentId) => {
    onNavigate(`/workspace/${id}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-3">
        <p className="text-sm font-medium text-cyan-300">AI Agent Marketplace</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Specialized Professional Assistants
        </h1>
        <p className="text-base leading-relaxed text-slate-300">
          Every LexIntel agent runs free of charge with dedicated system instructions, structured outputs,
          and explicit AI safety guardrails. Select any agent to open its interactive workspace.
        </p>
      </div>

      {/* Filter & Search Controls */}
      <div className="mt-8 flex flex-col gap-4 border-b border-slate-800/80 pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search agents or capabilities..."
            aria-label="Search AI agents"
            className="h-11 w-full rounded-lg border border-slate-800 bg-[#0B1324] pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
        </div>

        <div
          role="tablist"
          aria-label="Filter agents by category"
          className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0B1324] p-1"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  active
                    ? 'bg-emerald-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                {category === 'All' ? 'All Agents' : category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-6 flex items-center justify-between text-xs text-slate-400 tabular-nums">
        <span>
          Showing {filteredAgents.length} of {AGENTS.length} agents
        </span>
        <span>All agents free · No login required</span>
      </div>

      {filteredAgents.length === 0 ? (
        <div className="mt-10 surface-card rounded-xl p-10 text-center space-y-4">
          <p className="font-display text-lg font-semibold text-white">No agents matched your filter</p>
          <p className="text-sm text-slate-400">
            Try clearing your search terms or switching back to all agent categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedCategory('All');
            }}
            className="inline-flex min-h-[40px] items-center rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {filteredAgents.map((agent) => (
            <article
              key={agent.id}
              className="surface-card flex flex-col justify-between rounded-xl p-6 transition-colors hover:border-slate-700"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-700/80 bg-[#070E1D] text-cyan-300">
                      <AgentIcon agentId={agent.id} className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">
                        {agent.category} · Free Access
                      </div>
                      <h2 className="font-display text-xl font-bold text-white">{agent.name}</h2>
                    </div>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-slate-300">{agent.description}</p>

                <div className="space-y-2 pt-1">
                  <h3 className="text-xs font-semibold tracking-wide text-slate-400">Core Capabilities</h3>
                  <ul className="space-y-1.5 text-sm text-slate-300">
                    {agent.capabilities.map((cap) => (
                      <li key={cap} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-slate-800/90 bg-[#070D1B] p-3 text-xs leading-relaxed text-slate-400">
                  <div className="flex items-center gap-1.5 font-medium text-cyan-300 mb-1">
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                    <span>Safety Boundary</span>
                  </div>
                  <p>{agent.safetyBoundary}</p>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-800/80 pt-4">
                <span className="text-xs text-slate-400 truncate">{agent.outputFormatHint}</span>
                <button
                  type="button"
                  onClick={() => handleLaunch(agent.id)}
                  className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
