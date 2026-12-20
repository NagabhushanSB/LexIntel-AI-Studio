# LexIntel Agents

**Intelligent Agents. Limitless Possibilities.**

Founded by **Nagabhushan S B** under **LexIntel AI Studio** ([https://tranquil-halva-080ddc.netlify.app/](https://tranquil-halva-080ddc.netlify.app/)).

LexIntel Agents is a free, publicly accessible AI assistance platform offering eight specialized professional agents with strict frontend/backend separation, privacy minimization, prompt-injection isolation for uploaded documents, and zero payment dependencies.

## Eight Specialized Agents

1. **Research Agent** — Structured literature synthesis and verified-vs-assumption framing
2. **Legal Research Agent** — Educational legal concept explanations and issue spotting (not individualized legal advice)
3. **Business Intelligence Agent** — KPI trees, market matrices, and strategic frameworks
4. **Content Creation Agent** — Publication-ready editorial briefs and technical copy
5. **Career Development Agent** — Impact-oriented resume critique and interview preparation
6. **Productivity Agent** — Time-blocking schedules, SOPs, and priority matrices
7. **Document Analysis Agent** — Untrusted-document sandboxed extraction and discrepancy logs
8. **Custom Workflow Agent** — Multi-step automation specs and Cloudflare Workers blueprints

## Key Guarantees

- **100% Free**: No checkout, subscriptions, credit cards, or compulsory paid infrastructure.
- **No Client-Side API Keys**: All AI inference runs through `/api/agent/chat` on Express (`server.ts`) or Cloudflare Pages Functions (`functions/api/[[path]].ts`).
- **Honest Failure Handling**: Missing credentials, rate limits (`429`), and quota exhaustion return clear errors—responses are never simulated.
- **AI Safety**: No individualized legal, medical, or regulated financial advice; no fabricated citations; uploaded documents isolated inside `<untrusted_document_data>` boundaries; outputs explicitly marked as not human-verified.

See `DEPLOYMENT.md` for Cloudflare Pages, Workers AI free-tier, and Node.js setup instructions.

## Quick start

```bash
npm install
cp .env.example .env
# add your server-side AI provider key to .env
npm run dev
```

Then run `npm run lint` and `npm run build` before opening a pull request.

## Contributing

Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and [SECURITY.md](SECURITY.md).

## Roadmap

- More accessible, mobile-first agent workflows
- Stronger tests for validation and safety guardrails
- Better documentation and examples for self-hosting
- Community feedback on which agents to improve first

## Licence

No licence has been chosen yet. Until a licence file is added, all rights are reserved by the maintainer; please open an issue before reusing code beyond viewing and contributing to this repository.
