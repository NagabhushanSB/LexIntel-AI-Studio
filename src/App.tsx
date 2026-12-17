import { useCallback, useEffect, useState } from 'react';
import { AGENT_MAP, isValidAgentId, type AgentId } from './shared/agents';
import { Layout, type AppRoute } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { MarketplacePage } from './pages/MarketplacePage';
import { WorkspacePage } from './pages/WorkspacePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { CustomRequestsPage } from './pages/CustomRequestsPage';
import { AboutPage } from './pages/AboutPage';
import { FaqPage } from './pages/FaqPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPage, TermsPage } from './pages/LegalPages';

function parseRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { page: 'home' };
  if (clean === '/marketplace') return { page: 'marketplace' };
  if (clean === '/how-it-works') return { page: 'how-it-works' };
  if (clean === '/custom-requests') return { page: 'custom-requests' };
  if (clean === '/about') return { page: 'about' };
  if (clean === '/faq') return { page: 'faq' };
  if (clean === '/contact') return { page: 'contact' };
  if (clean === '/privacy') return { page: 'privacy' };
  if (clean === '/terms') return { page: 'terms' };

  if (clean === '/workspace') return { page: 'workspace', agentId: 'research' };
  if (clean.startsWith('/workspace/')) {
    const slug = clean.slice('/workspace/'.length);
    return {
      page: 'workspace',
      agentId: isValidAgentId(slug) ? slug : 'research',
    };
  }
  return { page: 'home' };
}

function getSeoMeta(route: AppRoute): { title: string; description: string } {
  switch (route.page) {
    case 'marketplace':
      return {
        title: 'AI Agent Marketplace – LexIntel Agents',
        description:
          'Browse eight free professional AI agents for research, legal education, business intelligence, content, career planning, productivity, documents, and workflows.',
      };
    case 'workspace': {
      const agent = AGENT_MAP[route.agentId as AgentId] || AGENT_MAP.research;
      return {
        title: `${agent.name} – LexIntel Agents Workspace`,
        description: `${agent.summary} Free interactive workspace with structured outputs and AI safety guardrails.`,
      };
    }
    case 'how-it-works':
      return {
        title: 'How It Works – LexIntel Agents',
        description:
          'Learn how LexIntel Agents separates frontend UI from server-side AI inference, isolates untrusted documents, and deploys to Cloudflare Pages and Workers.',
      };
    case 'custom-requests':
      return {
        title: 'Custom Agent Requests – LexIntel Agents',
        description:
          'Submit and validate a custom AI agent workflow specification with LexIntel AI Studio at zero cost.',
      };
    case 'about':
      return {
        title: 'About Us – LexIntel Agents by LexIntel AI Studio',
        description:
          'Founded by Nagabhushan S B, LexIntel AI Studio delivers free, privacy-minimized AI professional assistance.',
      };
    case 'faq':
      return {
        title: 'FAQ – LexIntel Agents',
        description:
          'Answers about free access, privacy minimization, AI safety guardrails, document isolation, and Cloudflare deployment.',
      };
    case 'contact':
      return {
        title: 'Contact – LexIntel Agents',
        description:
          'Contact LexIntel AI Studio and founder Nagabhushan S B regarding LexIntel Agents.',
      };
    case 'privacy':
      return {
        title: 'Privacy Policy – LexIntel Agents',
        description:
          'Privacy Policy explaining ephemeral sessions, zero tracking, and stateless AI proxy processing.',
      };
    case 'terms':
      return {
        title: 'Terms of Use – LexIntel Agents',
        description:
          'Terms of Use and AI safety disclaimers for LexIntel Agents by LexIntel AI Studio.',
      };
    default:
      return {
        title: 'LexIntel Agents – Intelligent Agents. Limitless Possibilities.',
        description:
          'Access eight free AI-powered professional assistants for research, business intelligence, content, career growth, document analysis, and custom workflows.',
      };
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseRoute(window.location.pathname));

  const navigate = useCallback((path: string) => {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setRoute(parseRoute(normalized));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const meta = getSeoMeta(route);
    document.title = meta.title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', meta.description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', meta.description);
  }, [route]);

  return (
    <Layout route={route} onNavigate={navigate}>
      {route.page === 'home' && <HomePage onNavigate={navigate} />}
      {route.page === 'marketplace' && <MarketplacePage onNavigate={navigate} />}
      {route.page === 'workspace' && (
        <WorkspacePage agentId={(isValidAgentId(route.agentId) ? route.agentId : 'research') as AgentId} onNavigate={navigate} />
      )}
      {route.page === 'how-it-works' && <HowItWorksPage onNavigate={navigate} />}
      {route.page === 'custom-requests' && <CustomRequestsPage onNavigate={navigate} />}
      {route.page === 'about' && <AboutPage onNavigate={navigate} />}
      {route.page === 'faq' && <FaqPage />}
      {route.page === 'contact' && <ContactPage />}
      {route.page === 'privacy' && <PrivacyPage />}
      {route.page === 'terms' && <TermsPage />}
    </Layout>
  );
}
