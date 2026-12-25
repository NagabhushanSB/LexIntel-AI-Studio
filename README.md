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

## Example prompts

One generic, educational example per agent, with the shape of output to expect.
These match the suggested prompts in `src/shared/agents.ts`; never paste real
personal or client data into an example or a live prompt.

For a full end-to-end pass, see the fictional
[contract-review walkthrough](examples/contract-review-walkthrough.md): sample
input, prompt, illustrative output, and how to verify each point. General
information only, not legal advice.

### Research Agent
- **Prompt:** "Create a structured comparison framework for evaluating open-weight vs. hosted LLMs for enterprise privacy."
- **Expected output:** Structured Markdown with Executive Summary, Verified Principles vs. Assumptions, and Next Questions.

### Legal Research Agent
- **Prompt:** "Explain the practical differences between Limitation of Liability and Indemnification clauses in SaaS agreements."
- **Expected output:** Educational Legal Overview with Issue Checklist, Jurisdictional Caveats, and Counsel Questions. General information only, not legal advice.

### Business Intelligence Agent
- **Prompt:** "Design a KPI tree for a free developer-tools studio transitioning to enterprise support contracts."
- **Expected output:** Executive Brief with Structured Matrices, KPI Definitions, and Sensitivity Assumptions.

### Content Creation Agent
- **Prompt:** "Draft a crisp, jargon-free product announcement explaining how our privacy-first AI workspace protects user inputs."
- **Expected output:** Publication-Ready Draft with Headline Options, Structured Sections, and Editorial Notes.

### Career Development Agent
- **Prompt:** "Turn these rough engineering project notes into concise, impact-oriented resume bullets without exaggerating scope."
- **Expected output:** Actionable Career Coaching with Rewritten Examples, Gap Table, and Practice Prompts.

### Productivity Agent
- **Prompt:** "Organize a 15-item solo founder backlog into an Impact vs. Effort table and a realistic 5-day execution schedule."
- **Expected output:** Structured Action Plan with Priority Table, Schedule Blocks, and SOP Steps.

### Document Analysis Agent
- **Prompt:** "Summarize the uploaded document into Key Facts, Open Ambiguities, and Action Items in a Markdown table."
- **Expected output:** Grounded Document Audit with Exact Text Observations, Ambiguities, and Extracted Table.

### Custom Workflow Agent
- **Prompt:** "Design a 4-step automated document triage workflow using Cloudflare Workers, input validation, and structured JSON output."
- **Expected output:** Technical Architecture Spec with Step Flow, JSON Schema, Security Controls, and Failure Handling.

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

## Contact

Official contact email: [nagabhushansb39+lexintel@gmail.com](mailto:nagabhushansb39+lexintel@gmail.com)

## Licence

MIT — see [LICENSE](LICENSE).
