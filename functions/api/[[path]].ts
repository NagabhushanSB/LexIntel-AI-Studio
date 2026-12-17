import { AGENT_MAP, GLOBAL_SAFETY_POLICY } from '../../src/shared/agents';
import {
  buildUntrustedDocumentBlock,
  validateChatPayload,
  validateContactPayload,
  validateCustomRequestPayload,
  validateSafeExternalEndpoint,
} from '../../src/shared/validation';

interface WorkersAiBinding {
  run: (
    model: string,
    inputs: {
      messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
      max_tokens?: number;
    }
  ) => Promise<{ response?: string } | ReadableStream>;
}

interface Env {
  AI?: WorkersAiBinding;
  GEMINI_API_KEY?: string;
  AI_PROVIDER?: string;
  AI_MODEL?: string;
  AI_ENDPOINT_URL?: string;
  AI_API_KEY?: string;
  RATE_LIMIT_MAX_REQUESTS?: string;
  RATE_LIMIT_WINDOW_MS?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen';
const DEFAULT_WORKERS_AI_MODEL = '@cf/meta/llama-3.1-8b-instruct';
const MAX_BODY_BYTES = 256 * 1024;

// Per-isolate sliding window rate limiter (complement with Cloudflare WAF rate limit rules in production)
const isolateRateBuckets = new Map<string, number[]>();

function checkIsolateRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; remaining: number; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const recent = (isolateRateBuckets.get(key) || []).filter((ts) => ts > cutoff);

  if (recent.length >= maxRequests) {
    const oldest = recent[0] || now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    isolateRateBuckets.set(key, recent);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  recent.push(now);
  isolateRateBuckets.set(key, recent);

  if (isolateRateBuckets.size > 2000) {
    for (const [bucketKey, timestamps] of isolateRateBuckets.entries()) {
      if (timestamps.every((ts) => ts <= cutoff)) {
        isolateRateBuckets.delete(bucketKey);
      }
    }
  }

  return { allowed: true, remaining: Math.max(0, maxRequests - recent.length), retryAfterSec: 0 };
}

function jsonResponse(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      ...extraHeaders,
    },
  });
}

async function parseBoundedJson(request: Request): Promise<
  | { ok: true; body: unknown }
  | { ok: false; response: Response }
> {
  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader && Number(contentLengthHeader) > MAX_BODY_BYTES) {
    return {
      ok: false,
      response: jsonResponse(
        { code: 'PAYLOAD_TOO_LARGE', error: 'Request payload exceeds the 256 KB limit.' },
        413
      ),
    };
  }

  const rawText = await request.text();
  if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
    return {
      ok: false,
      response: jsonResponse(
        { code: 'PAYLOAD_TOO_LARGE', error: 'Request payload exceeds the 256 KB limit.' },
        413
      ),
    };
  }

  try {
    return { ok: true, body: JSON.parse(rawText) };
  } catch {
    return {
      ok: false,
      response: jsonResponse({ code: 'MALFORMED_JSON', error: 'Malformed JSON body.' }, 400),
    };
  }
}

export async function onRequest(context: PagesContext): Promise<Response> {
  const { request, env } = context;
  const url = new URL(request.url);
  const path = url.pathname;
  const provider = (env.AI_PROVIDER || (env.AI ? 'workers-ai' : 'gemini')).toLowerCase();
  const model =
    env.AI_MODEL || (provider === 'workers-ai' ? DEFAULT_WORKERS_AI_MODEL : DEFAULT_GEMINI_MODEL);
  const maxRequests = Math.max(1, Number(env.RATE_LIMIT_MAX_REQUESTS || 20));
  const windowMs = Math.max(10_000, Number(env.RATE_LIMIT_WINDOW_MS || 60_000));
  const clientIp = request.headers.get('cf-connecting-ip') || 'edge-client';

  if (path === '/api/health' && request.method === 'GET') {
    let configured = false;
    if (provider === 'workers-ai') {
      configured = Boolean(env.AI);
    } else if (provider === 'openai-compatible') {
      configured = Boolean(
        env.AI_ENDPOINT_URL && env.AI_API_KEY && validateSafeExternalEndpoint(env.AI_ENDPOINT_URL)
      );
    } else {
      configured = Boolean(env.GEMINI_API_KEY?.trim());
    }

    return jsonResponse({
      status: 'ok',
      runtime: 'cloudflare-pages-functions',
      provider,
      configured,
      model,
      rateLimit: { maxRequests, windowMs },
    });
  }

  if (path === '/api/custom-request' && request.method === 'POST') {
    const rate = checkIsolateRateLimit(`custom:${clientIp}`, 8, windowMs);
    if (!rate.allowed) {
      return jsonResponse(
        {
          code: 'RATE_LIMITED',
          error: `Rate limit exceeded. Please wait ${rate.retryAfterSec} seconds before retrying.`,
        },
        429,
        { 'Retry-After': String(rate.retryAfterSec) }
      );
    }

    const parsed = await parseBoundedJson(request);
    if (!parsed.ok) return parsed.response;

    const validation = validateCustomRequestPayload(parsed.body);
    if (!validation.ok) {
      return jsonResponse({ code: 'VALIDATION_ERROR', error: validation.error }, validation.status);
    }
    return jsonResponse(
      {
        ok: true,
        referenceId: `LEX-${Date.now().toString(36).toUpperCase()}`,
        receivedAt: new Date().toISOString(),
        specification: validation.data,
        notice:
          'Custom workflow specification validated at the edge. No personal data was retained on server storage.',
      },
      201
    );
  }

  if (path === '/api/contact' && request.method === 'POST') {
    const rate = checkIsolateRateLimit(`contact:${clientIp}`, 8, windowMs);
    if (!rate.allowed) {
      return jsonResponse(
        {
          code: 'RATE_LIMITED',
          error: `Rate limit exceeded. Please wait ${rate.retryAfterSec} seconds before retrying.`,
        },
        429,
        { 'Retry-After': String(rate.retryAfterSec) }
      );
    }

    const parsed = await parseBoundedJson(request);
    if (!parsed.ok) return parsed.response;

    const validation = validateContactPayload(parsed.body);
    if (!validation.ok) {
      return jsonResponse({ code: 'VALIDATION_ERROR', error: validation.error }, validation.status);
    }
    return jsonResponse(
      {
        ok: true,
        referenceId: `MSG-${Date.now().toString(36).toUpperCase()}`,
        receivedAt: new Date().toISOString(),
        notice: 'Your inquiry passed edge validation and was accepted.',
      },
      201
    );
  }

  if (path === '/api/agent/chat' && request.method === 'POST') {
    const rate = checkIsolateRateLimit(`chat:${clientIp}`, maxRequests, windowMs);
    const rateHeaders = {
      'X-RateLimit-Limit': String(maxRequests),
      'X-RateLimit-Remaining': String(rate.remaining),
    };
    if (!rate.allowed) {
      return jsonResponse(
        {
          code: 'RATE_LIMITED',
          error: `Rate limit exceeded. Please wait ${rate.retryAfterSec} seconds before sending another request.`,
          retryAfterSec: rate.retryAfterSec,
        },
        429,
        { ...rateHeaders, 'Retry-After': String(rate.retryAfterSec) }
      );
    }

    const parsed = await parseBoundedJson(request);
    if (!parsed.ok) return parsed.response;

    const validation = validateChatPayload(parsed.body);
    if (!validation.ok) {
      return jsonResponse({ code: validation.code, error: validation.error }, validation.status, rateHeaders);
    }

    const { agentId, messages, documentContext, stream } = validation.data;
    const agent = AGENT_MAP[agentId];
    const systemInstruction = `${agent.systemPrompt}\n\n${GLOBAL_SAFETY_POLICY}`;

    // Option 1: Cloudflare Workers AI Free-Tier Native Binding (no external API key required)
    if (provider === 'workers-ai') {
      if (!env.AI) {
        return jsonResponse(
          {
            code: 'SERVICE_UNAVAILABLE',
            error: 'Cloudflare Workers AI binding (env.AI) is not configured in wrangler.toml.',
          },
          503,
          rateHeaders
        );
      }

      try {
        const aiMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
          { role: 'system', content: systemInstruction },
          ...messages.map((m, idx) => ({
            role: m.role,
            content:
              documentContext && idx === messages.length - 1 && m.role === 'user'
                ? `${buildUntrustedDocumentBlock(documentContext)}\n\nUser request:\n${m.content}`
                : m.content,
          })),
        ];

        const result = (await env.AI.run(model, {
          messages: aiMessages,
          max_tokens: 1800,
        })) as { response?: string };

        const text = result?.response?.trim();
        if (!text) {
          return jsonResponse(
            { code: 'EMPTY_UPSTREAM_RESPONSE', error: 'Workers AI returned an empty response.' },
            502,
            rateHeaders
          );
        }

        if (stream) {
          const sse = `event: delta\ndata: ${JSON.stringify({ text })}\n\nevent: done\ndata: ${JSON.stringify({ model })}\n\n`;
          return new Response(sse, {
            headers: {
              'Content-Type': 'text/event-stream; charset=utf-8',
              'Cache-Control': 'no-cache',
              ...rateHeaders,
            },
          });
        }
        return jsonResponse({ output: text, model }, 200, rateHeaders);
      } catch (err) {
        const msg = String((err as { message?: string })?.message || '').toUpperCase();
        const isQuota = msg.includes('QUOTA') || msg.includes('LIMIT') || msg.includes('429');
        return jsonResponse(
          {
            code: isQuota ? 'QUOTA_EXHAUSTED' : 'AI_SERVICE_UNAVAILABLE',
            error: isQuota
              ? 'Cloudflare Workers AI daily free-tier neuron quota is temporarily exhausted. Please retry after reset.'
              : 'Cloudflare Workers AI service is temporarily unavailable.',
          },
          isQuota ? 429 : 502,
          rateHeaders
        );
      }
    }

    // Option 2: Custom OpenAI-Compatible Endpoint (e.g. Cloudflare AI Gateway)
    if (provider === 'openai-compatible') {
      if (!env.AI_ENDPOINT_URL || !validateSafeExternalEndpoint(env.AI_ENDPOINT_URL) || !env.AI_API_KEY) {
        return jsonResponse(
          { code: 'SERVICE_UNAVAILABLE', error: 'Configured AI_ENDPOINT_URL or AI_API_KEY is missing or invalid.' },
          503,
          rateHeaders
        );
      }

      const upstream = await fetch(env.AI_ENDPOINT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.AI_API_KEY}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemInstruction },
            ...messages.map((m, idx) => ({
              role: m.role,
              content:
                documentContext && idx === messages.length - 1 && m.role === 'user'
                  ? `${buildUntrustedDocumentBlock(documentContext)}\n\nUser request:\n${m.content}`
                  : m.content,
            })),
          ],
          stream: false,
        }),
      });

      if (!upstream.ok) {
        const status = upstream.status === 429 ? 429 : 502;
        return jsonResponse(
          {
            code: status === 429 ? 'QUOTA_EXHAUSTED' : 'AI_SERVICE_UNAVAILABLE',
            error:
              status === 429
                ? 'Configured AI provider quota is exhausted or rate-limited. Please retry shortly.'
                : 'Upstream AI endpoint is temporarily unavailable.',
          },
          status,
          rateHeaders
        );
      }

      const data = (await upstream.json()) as { choices?: Array<{ message?: { content?: string } }> };
      const text = data.choices?.[0]?.message?.content?.trim();
      if (!text) {
        return jsonResponse({ code: 'EMPTY_UPSTREAM_RESPONSE', error: 'AI service returned empty content.' }, 502, rateHeaders);
      }

      if (stream) {
        const sse = `event: delta\ndata: ${JSON.stringify({ text })}\n\nevent: done\ndata: ${JSON.stringify({ model })}\n\n`;
        return new Response(sse, {
          headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache', ...rateHeaders },
        });
      }
      return jsonResponse({ output: text, model }, 200, rateHeaders);
    }

    // Option 3: Google Gemini Interactions API (Free Tier Key Supported)
    const geminiKey = env.GEMINI_API_KEY?.trim();
    if (!geminiKey) {
      return jsonResponse(
        {
          code: 'SERVICE_UNAVAILABLE',
          error:
            'No AI provider is configured. Set GEMINI_API_KEY or bind Cloudflare Workers AI ([ai] binding = "AI") in wrangler.toml.',
        },
        503,
        rateHeaders
      );
    }

    const turns = messages.map((msg, idx) => {
      const text =
        documentContext && idx === messages.length - 1 && msg.role === 'user'
          ? `${buildUntrustedDocumentBlock(documentContext)}\n\nUser request:\n${msg.content}`
          : msg.content;
      return msg.role === 'assistant'
        ? { type: 'model_output', content: [{ type: 'text', text }] }
        : { type: 'user_input', content: [{ type: 'text', text }] };
    });

    const upstream = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': geminiKey,
      },
      body: JSON.stringify({
        model,
        input: turns,
        system_instruction: systemInstruction,
        store: false,
      }),
    });

    if (!upstream.ok) {
      const status = upstream.status === 429 ? 429 : upstream.status === 401 || upstream.status === 403 ? 503 : 502;
      return jsonResponse(
        {
          code: status === 429 ? 'QUOTA_EXHAUSTED' : 'AI_SERVICE_UNAVAILABLE',
          error:
            status === 429
              ? 'AI provider quota exhausted or rate-limited. Please retry shortly.'
              : 'Configured AI service is currently unavailable.',
        },
        status,
        rateHeaders
      );
    }

    const payload = (await upstream.json()) as {
      output_text?: string;
      outputs?: Array<{ text?: string }>;
    };
    const text =
      payload.output_text?.trim() ||
      payload.outputs
        ?.map((o) => o.text || '')
        .join('')
        .trim();

    if (!text) {
      return jsonResponse({ code: 'EMPTY_UPSTREAM_RESPONSE', error: 'AI service returned no text.' }, 502, rateHeaders);
    }

    if (stream) {
      const sse = `event: delta\ndata: ${JSON.stringify({ text })}\n\nevent: done\ndata: ${JSON.stringify({ model })}\n\n`;
      return new Response(sse, {
        headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache', ...rateHeaders },
      });
    }

    return jsonResponse({ output: text, model }, 200, rateHeaders);
  }

  return jsonResponse({ code: 'NOT_FOUND', error: 'API route not found.' }, 404);
}
