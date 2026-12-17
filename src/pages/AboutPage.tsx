import { ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="max-w-3xl space-y-3">
        <p className="text-sm font-medium text-cyan-300">About LexIntel Agents</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Practical AI Assistance Built for Public Access
        </h1>
        <p className="text-base leading-relaxed text-slate-300">
          LexIntel Agents is an initiative of{' '}
          <strong className="font-semibold text-white">LexIntel AI Studio</strong>, founded by{' '}
          <strong className="font-semibold text-white">Nagabhushan S B</strong>, with a singular goal:
          deliver focused, disciplined, and free professional AI tools without paywalls or invasive tracking.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <article className="surface-card rounded-xl p-6 sm:p-7 space-y-3">
          <h2 className="font-display text-xl font-bold text-white">Founder &amp; Parent Studio</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Founded by <span className="font-semibold text-slate-100">Nagabhushan S B</span>, LexIntel AI
            Studio designs transparent, accessible AI systems that prioritize clarity, human oversight, and
            cybersecurity hygiene.
          </p>
          <div className="pt-2">
            <a
              href="https://tranquil-halva-080ddc.netlify.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <span>Explore LexIntel AI Studio Website</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </article>

        <article className="surface-card rounded-xl p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2 text-cyan-300">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="font-display text-xl font-bold text-white">Our Engineering Commitments</h2>
          </div>
          <ul className="space-y-2 text-sm leading-relaxed text-slate-300">
            <li>Zero subscriptions, payment walls, or hidden credit tiers.</li>
            <li>Strict separation between browser UI and server-side AI inference.</li>
            <li>Minimal personal data collection with stateless AI requests.</li>
            <li>Honest error reporting—never simulating fake AI responses.</li>
          </ul>
        </article>
      </div>

      <div className="surface-card flex flex-col items-start justify-between gap-5 rounded-xl p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-white">Ready to try the agents?</h2>
          <p className="text-sm text-slate-300">
            Open any of the eight workspaces directly in your browser with no account setup.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/marketplace')}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
        >
          <span>Explore Marketplace</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
