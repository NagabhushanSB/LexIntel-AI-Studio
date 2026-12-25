# LexIntel Agents — Architecture & Free-Tier Deployment Guide

**LexIntel Agents** (*Intelligent Agents. Limitless Possibilities.*) is a publicly accessible, zero-cost AI assistance platform founded by **Nagabhushan S B** under **LexIntel AI Studio**.

---

## 1. Architecture & Zero-Billing Compliance

- **Frontend (`/src`)**: React 19 + TypeScript + Tailwind CSS v4 static SPA (`dist/`). Zero API keys, zero payment SDKs, and zero analytics trackers in browser code.
- **Shared Validation & Safety (`/src/shared`)**:
  - `agents.ts`: Instructions, capabilities, and safety guardrails for all 8 agents.
  - `validation.ts`: Input length checks (`<= 8,000` prompt chars, `<= 30,000` document chars, `<= 20` turns), SSRF URL filtering, and `<untrusted_document_data>` isolation.
- **Separated Backends**:
  1. **Cloudflare Pages Functions (`/functions/api/[[path]].ts`)**: Serverless edge API compatible with Cloudflare Pages & Workers AI free tier.
  2. **Node / Express Server (`/server.ts`)**: Local/self-hosted API proxy + static file server (`256 KB` payload limit, IP sliding-window rate limiting).

---

## 2. API Dependencies & Billing Matrix

| Integration | Billing Requirement | Free-Tier Availability | Notes |
| --- | --- | --- | --- |
| **Cloudflare Pages + Functions** | None required | Unlimited static bandwidth + 100,000 Functions requests/day | No credit card required for free tier |
| **Cloudflare Workers AI (`workers-ai`)** | None required | 10,000 Neurons/day free allocation | Zero external API keys needed via `[ai]` binding |
| **Google Gemini API (`gemini`)** | Free tier available | Free tier via Google AI Studio API key | Requires `GEMINI_API_KEY` secret; subject to free-tier RPM/RPD quota |
| **Custom OpenAI-Compatible Endpoint** | Depends on chosen provider | Supports free/self-hosted endpoints | Configured via `AI_ENDPOINT_URL` + `AI_API_KEY` |

---

## 3. Deploying on Cloudflare Pages & Workers AI (Zero-Key Free Tier)

1. Build the static frontend:
   ```bash
   npm install
   npm run build
   ```
2. Edit `wrangler.toml` to enable Workers AI:
   ```toml
   [vars]
   AI_PROVIDER = "workers-ai"
   AI_MODEL = "@cf/meta/llama-3.1-8b-instruct"
   RATE_LIMIT_MAX_REQUESTS = "20"
   RATE_LIMIT_WINDOW_MS = "60000"

   [ai]
   binding = "AI"
   ```
3. Deploy to Cloudflare Pages (no paid plan or external API key required):
   ```bash
   npx wrangler login
   npx wrangler pages deploy dist --project-name=lexintel-agents
   ```

---

## 4. Deploying on Cloudflare Pages with Gemini Free-Tier Key

Keep `AI_PROVIDER = "gemini"` in `wrangler.toml`, then store your server-side secret:

```bash
npx wrangler pages secret put GEMINI_API_KEY --project-name=lexintel-agents
npx wrangler pages deploy dist --project-name=lexintel-agents
```

---

## 5. Recommended Cloudflare Edge Rate Limiting

In the Cloudflare Dashboard under **Security > WAF > Rate limiting rules**, add a free-tier rule protecting `/api/agent/chat` (e.g., 20 requests per minute per IP) alongside the built-in isolate rate limiter.

---

## 6. Running Locally with Node.js

```bash
npm install
cp .env.example .env
# Set GEMINI_API_KEY in .env (or AI_PROVIDER=openai-compatible + AI_ENDPOINT_URL + AI_API_KEY)
npm run dev
```

Production Node start:
```bash
npm run build
NODE_ENV=production npm start
```

---

## 7. Environment Variables (`.env.example`)

Copy `.env.example` to `.env` for local Node runs (`cp .env.example .env`), or set the same names as Cloudflare Pages variables/secrets for edge deploys. Values below are safe placeholders only — never commit real keys, and never put a key in frontend code; every variable here is read server-side only (`server.ts` / `functions/api/[[path]].ts`).

| Variable | Required? | What it does | Safe placeholder example |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Required when `AI_PROVIDER=gemini` (the default); not needed for `workers-ai` or `openai-compatible` | Server-side Google Gemini API key used by the AI proxy. Store it as a secret (`.env` locally, `wrangler pages secret put` on Cloudflare), never in browser code. | `GEMINI_API_KEY=replace-with-your-gemini-key` |
| `AI_PROVIDER` | Optional (default `gemini`) | Selects the AI backend: `gemini`, `openai-compatible` (custom endpoint, see below), or `workers-ai` (Cloudflare Pages Functions only, using the `[ai]` binding). The Node server supports `gemini` and `openai-compatible`. | `AI_PROVIDER=gemini` |
| `AI_MODEL` | Optional | Model override passed to the selected provider. Defaults to `gemini-4-hydrogen` for Gemini and `@cf/meta/llama-3.1-8b-instruct` for Workers AI; for a custom endpoint it is sent as the request `model`. | `AI_MODEL=gemini-4-hydrogen` |
| `AI_ENDPOINT_URL` | Required when `AI_PROVIDER=openai-compatible`; otherwise unused | Full URL of the custom OpenAI-compatible chat endpoint (e.g. a gateway or self-hosted inference server). Must pass the server's SSRF safety validation — private/loopback hosts and URLs with embedded credentials are rejected. | `AI_ENDPOINT_URL=https://example.com/v1/chat/completions` |
| `AI_API_KEY` | Required when `AI_PROVIDER=openai-compatible`; otherwise unused | Server-side bearer key sent as `Authorization: Bearer …` to `AI_ENDPOINT_URL`. Treat it as a secret, like `GEMINI_API_KEY`. | `AI_API_KEY=replace-with-your-endpoint-key` |
| `RATE_LIMIT_WINDOW_MS` | Optional (default `60000`) | Sliding-window duration, in milliseconds, for the per-IP AI request rate limit. Values below `10000` are raised to `10000`. | `RATE_LIMIT_WINDOW_MS=60000` |
| `RATE_LIMIT_MAX_REQUESTS` | Optional (default `20`) | Maximum AI requests allowed per IP within each `RATE_LIMIT_WINDOW_MS` window before HTTP `429` responses. Minimum effective value is `1`. | `RATE_LIMIT_MAX_REQUESTS=20` |
| `APP_URL` | Optional | Public URL where the app is hosted, kept in `.env.example` for deployment reference. No server or frontend code reads it today, so leaving it blank does not change behaviour. | `APP_URL=https://example.com` |

Exactly one provider needs to be configured for live agent responses: a `GEMINI_API_KEY`, a Workers AI `[ai]` binding with `AI_PROVIDER=workers-ai`, or `AI_ENDPOINT_URL` + `AI_API_KEY` with `AI_PROVIDER=openai-compatible`. With none configured, the app still loads but agent requests return a configuration error.

---

## 8. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `npm install` fails with `ERESOLVE` / peer dependency conflict | Stale lockfile or mismatched Vite/esbuild versions | Delete `node_modules`, run `npm install` again; keep `esbuild` compatible with the installed Vite major version. |
| Agent returns a credentials/configuration error | Missing server-side API key | Set `GEMINI_API_KEY` (or `AI_ENDPOINT_URL` + `AI_API_KEY`) in `.env` locally or as a Cloudflare secret. Never put keys in frontend code. |
| HTTP `429` responses | Provider or app rate limit reached | Wait and retry; check provider quota; adjust `RATE_LIMIT_MAX_REQUESTS` only if you understand the abuse risk. |
| Document upload rejected | Document exceeds 30,000 characters | Split or summarise the document before attaching it. |
| Message rejected as too long | Message exceeds 8,000 characters | Shorten the prompt or attach long text as a document instead. |
| Build succeeds but API calls fail in production | `/api/agent/chat` not deployed | Deploy the Cloudflare Pages Function (`functions/api/[[path]].ts`) or run `server.ts`; a static-only deploy has no AI backend. |
| CORS errors from a custom endpoint | Provider does not allow your origin | Call the provider only from the server backend, or use a provider/endpoint that permits server-side requests. |

Run `npm test`, `npm run lint`, and `npm run build` before reporting a deployment bug, and include the exact error message with secrets removed.
