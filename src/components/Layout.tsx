import React, { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

export type AppRoute =
  | { page: 'home' }
  | { page: 'marketplace' }
  | { page: 'workspace'; agentId: string }
  | { page: 'about' }
  | { page: 'how-it-works' }
  | { page: 'custom-requests' }
  | { page: 'faq' }
  | { page: 'contact' }
  | { page: 'privacy' }
  | { page: 'terms' };

interface LayoutProps {
  route: AppRoute;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

const PRIMARY_NAV = [
  { label: 'Marketplace', path: '/marketplace', page: 'marketplace' },
  { label: 'Workspace', path: '/workspace/research', page: 'workspace' },
  { label: 'How It Works', path: '/how-it-works', page: 'how-it-works' },
  { label: 'Custom Request', path: '/custom-requests', page: 'custom-requests' },
  { label: 'About', path: '/about', page: 'about' },
] as const;

export function Layout({ route, onNavigate, children }: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#060B17] text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060B17]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark (single-line) */}
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-md"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 28 28"
              className="h-7 w-7 shrink-0"
              fill="none"
            >
              <rect
                x="1.5"
                y="1.5"
                width="25"
                height="25"
                rx="6"
                fill="#0B1324"
                stroke="#10B981"
                strokeWidth="1.5"
              />
              <path
                d="M8.5 8.5V19.5H14.5"
                stroke="#F1F5F9"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M15.5 8.5L20 14L15.5 19.5"
                stroke="#06B6D4"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>LexIntel Agents</span>
          </a>

          {/* Zone 2: Primary Navigation (5 concise single-line text links) */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
            {PRIMARY_NAV.map((item) => {
              const active = route.page === item.page;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-sm ${
                    active
                      ? 'border-emerald-400 text-white'
                      : 'border-transparent text-slate-300 hover:text-white hover:border-slate-600'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="/marketplace"
              onClick={(e) => handleLinkClick(e, '/marketplace')}
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              Launch Agents
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-800 bg-[#0B1324] text-slate-200 hover:border-slate-700 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-slate-800 bg-[#080F1E] px-4 py-4"
          >
            <div className="flex flex-col space-y-1">
              {PRIMARY_NAV.map((item) => {
                const active = route.page === item.page;
                return (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={(e) => handleLinkClick(e, item.path)}
                    className={`flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <a
                href="/faq"
                onClick={(e) => handleLinkClick(e, '/faq')}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-slate-300 hover:bg-slate-800/60 hover:text-white"
              >
                FAQ
              </a>
              <a
                href="/contact"
                onClick={(e) => handleLinkClick(e, '/contact')}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-slate-300 hover:bg-slate-800/60 hover:text-white"
              >
                Contact
              </a>
              <div className="pt-2">
                <a
                  href="/marketplace"
                  onClick={(e) => handleLinkClick(e, '/marketplace')}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-emerald-500 px-4 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
                >
                  Launch Agents
                </a>
              </div>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-800/80 bg-[#050914]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-2 space-y-3">
              <div className="font-display text-lg font-bold text-white">LexIntel Agents</div>
              <p className="text-sm font-medium text-cyan-300">
                Intelligent Agents. Limitless Possibilities.
              </p>
              <p className="max-w-md text-sm leading-relaxed text-slate-400">
                A publicly accessible, free professional AI assistance platform created under{' '}
                <strong className="font-medium text-slate-200">LexIntel AI Studio</strong> by{' '}
                <strong className="font-medium text-slate-200">Nagabhushan S B</strong>.
              </p>
              <div className="pt-1">
                <a
                  href="https://tranquil-halva-080ddc.netlify.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  <span>Visit LexIntel AI Studio</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href="mailto:nagabhushansb39+lexintel@gmail.com"
                  className="mt-2 block text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  nagabhushansb39+lexintel@gmail.com
                </a>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-sm font-semibold text-slate-200">Platform</h2>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <a href="/" onClick={(e) => handleLinkClick(e, '/')} className="hover:text-white transition-colors">
                    Homepage
                  </a>
                </li>
                <li>
                  <a
                    href="/marketplace"
                    onClick={(e) => handleLinkClick(e, '/marketplace')}
                    className="hover:text-white transition-colors"
                  >
                    AI Agent Marketplace
                  </a>
                </li>
                <li>
                  <a
                    href="/workspace/research"
                    onClick={(e) => handleLinkClick(e, '/workspace/research')}
                    className="hover:text-white transition-colors"
                  >
                    Agent Workspace
                  </a>
                </li>
                <li>
                  <a
                    href="/how-it-works"
                    onClick={(e) => handleLinkClick(e, '/how-it-works')}
                    className="hover:text-white transition-colors"
                  >
                    How It Works
                  </a>
                </li>
                <li>
                  <a
                    href="/custom-requests"
                    onClick={(e) => handleLinkClick(e, '/custom-requests')}
                    className="hover:text-white transition-colors"
                  >
                    Custom Agent Requests
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-sm font-semibold text-slate-200">Studio & Governance</h2>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <a
                    href="/about"
                    onClick={(e) => handleLinkClick(e, '/about')}
                    className="hover:text-white transition-colors"
                  >
                    About Us
                  </a>
                </li>
                <li>
                  <a href="/faq" onClick={(e) => handleLinkClick(e, '/faq')} className="hover:text-white transition-colors">
                    FAQ
                  </a>
                </li>
                <li>
                  <a
                    href="/contact"
                    onClick={(e) => handleLinkClick(e, '/contact')}
                    className="hover:text-white transition-colors"
                  >
                    Contact
                  </a>
                </li>
                <li>
                  <a
                    href="/privacy"
                    onClick={(e) => handleLinkClick(e, '/privacy')}
                    className="hover:text-white transition-colors"
                  >
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a
                    href="/terms"
                    onClick={(e) => handleLinkClick(e, '/terms')}
                    className="hover:text-white transition-colors"
                  >
                    Terms of Use
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-slate-800/80 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p>
              &copy; {new Date().getFullYear()} LexIntel AI Studio · Founded by Nagabhushan S B · All services free to access
            </p>
            <p className="text-slate-500">
              AI outputs are informational only and are not human-verified legal, medical, or financial advice.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
