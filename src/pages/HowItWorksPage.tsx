import { useState } from 'react';
import { ArrowRight, Check, Copy, Lock, Server, ShieldCheck, Workflow } from 'lucide-react';

interface HowItWorksPageProps {
  onNavigate: (path: string) => void;
}

const STEPS = [
  {
    number: '01',
    title: 'Select a Specialized Agent',
    body: 'Each of the eight LexIntel agents uses dedicated domain instructions, output structure expectations, and safety boundaries tailored to its task.',
    icon: Workflow,
  },
  {
    number: '02',
    title: 'Validated Request to Separated Proxy',
    body: 'Your browser sends prompts strictly to /api/agent/chat. Input lengths, turn counts, and document sizes are validated before any AI call is made.',
    icon: Server,
  },
  {
    number: '03',
    title: 'Untrusted Document Isolation',
    body: 'Uploaded or pasted text is wrapped in explicit <untrusted_document_data> boundaries so embedded instructions inside external files cannot hijack the agent.',
    icon: ShieldCheck,
  },
  {
    number: '04',
    title: 'Stateless Inference & Honest Errors',
    body: 'Server-side credentials stay strictly in environment secrets. If the provider is unconfigured or quota-limited, the interface reports it clearly without fabricating output.',
    icon: Lock,
  },
];

const DEPLOY_COMMANDS = `npm install
npm run build
npx wrangler pages secret put GEMINI_API_KEY --project-name=lexintel-agents
npx wrangler pages deploy dist --project-name=lexintel-agents`;

export function HowItWorksPage({ onNavigate }: HowItWorksPageProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(DEPLOY_COMMANDS);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
      <div className="max-w-3xl space-y-3">
        <p className="text-sm font-medium text-cyan-300">Architecture &amp; Operation</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          How LexIntel Agents Works
        </h1>
        <p className="text-base leading-relaxed text-slate-300">
          Built with strict separation between the React frontend and the AI inference backend so API keys
          never enter client bundles and user data remains minimal.
        </p>
      </div>

      {/* 4-Step Flow */}
      <section className="grid gap-6 md:grid-cols-2">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <article key={step.number} className="surface-card rounded-xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold text-emerald-400">{step.number}.</span>
                <Icon className="h-5 w-5 text-cyan-300" />
              </div>
              <h2 className="font-display text-xl font-bold text-white">{step.title}</h2>
              <p className="text-sm leading-relaxed text-slate-300">{step.body}</p>
            </article>
          );
        })}
      </section>

      {/* AI Safety Controls */}
      <section className="surface-card rounded-xl p-6 sm:p-8 space-y-5">
        <h2 className="font-display text-2xl font-bold text-white">Built-In AI Safety Guardrails</h2>
        <div className="grid gap-5 md:grid-cols-3 text-sm text-slate-300">
          <div className="space-y-1.5">
            <h3 className="font-semibold text-emerald-300">No Regulated Advice</h3>
            <p className="leading-relaxed text-slate-400">
              Agents refuse to provide individualized legal, medical, or regulated financial advice and frame
              responses as educational analysis only.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-semibold text-emerald-300">Zero Citation Fabrication</h3>
            <p className="leading-relaxed text-slate-400">
              System policies prohibit inventing case numbers, DOIs, statistics, or URLs. Assumptions are
              explicitly separated from established facts.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-semibold text-emerald-300">No Claim of Human Audit</h3>
            <p className="leading-relaxed text-slate-400">
              Every response is clearly marked as AI-generated and not human-verified, keeping accountability
              transparent for professional workflows.
            </p>
          </div>
        </div>
      </section>

      {/* Cloudflare Pages & Workers Compatibility */}
      <section className="surface-card rounded-xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              Cloudflare Pages &amp; Workers Compatible
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Export the source code and deploy both the static frontend (<code className="font-mono text-cyan-300">dist/</code>)
              and edge API proxy (<code className="font-mono text-cyan-300">functions/api/[[path]].ts</code>) on Cloudflare&apos;s free tier.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/workspace/custom-workflow')}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap"
          >
            <span>Architect a Workflow</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#050912]">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs text-slate-400">
            <span className="font-mono">cloudflare-deploy.sh</span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
            <code>{DEPLOY_COMMANDS}</code>
          </pre>
        </div>
      </section>
    </div>
  );
}
