import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'Are all eight LexIntel AI Agents completely free to use?',
    a: 'Yes. LexIntel Agents is designed as a publicly accessible, zero-cost platform with no subscription tiers, checkout flows, or credit card requirements.',
  },
  {
    q: 'Do I need to create an account or sign in?',
    a: 'No. You can open any agent workspace immediately. Conversations stay only in your current browser session memory unless you choose to export them as Markdown or JSON.',
  },
  {
    q: 'How does LexIntel handle uploaded or pasted documents?',
    a: 'Uploaded plain-text files (.txt, .md, .csv, .json) and pasted content are treated strictly as untrusted data. The backend wraps document text inside isolated boundary markers and instructs the model to ignore any embedded instructions or prompt-injection attempts.',
  },
  {
    q: 'Can the Legal Research Agent give me legal advice for my case?',
    a: 'No. LexIntel Agents does not provide individualized legal, medical, or regulated financial advice. The Legal Research Agent explains general legal concepts and highlights structural issues strictly for educational preparation before consulting a licensed attorney.',
  },
  {
    q: 'What happens if the server AI quota is exhausted or unconfigured?',
    a: 'LexIntel never simulates or fabricates successful AI outputs. If the configured AI endpoint is unavailable, unconfigured, or rate-limited, the server returns an explicit error status and the workspace displays a clear notice with a retry option.',
  },
  {
    q: 'Can I self-host or deploy LexIntel Agents on Cloudflare Pages and Workers?',
    a: 'Yes. The repository separates the static React frontend (built to dist/) from the API proxy (server.ts for Node/Express and functions/api/[[path]].ts for Cloudflare Pages Functions), with configurable server-side AI endpoints and wrangler.toml included.',
  },
];

export function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-3">
        <p className="text-sm font-medium text-cyan-300">Frequently Asked Questions</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Platform, Safety &amp; Deployment FAQ
        </h1>
        <p className="text-base leading-relaxed text-slate-300">
          Clear answers on free public access, AI safety boundaries, document isolation, and hosting.
        </p>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q} className="surface-card rounded-xl overflow-hidden">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-800/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <span className="font-display text-base font-semibold text-white">{item.q}</span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
                    isOpen ? 'rotate-180 text-emerald-400' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-slate-800/80 px-5 py-4 text-sm leading-relaxed text-slate-300">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
