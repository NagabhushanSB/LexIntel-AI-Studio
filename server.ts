import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { AGENT_MAP, GLOBAL_SAFETY_POLICY } from './src/shared/agents.ts';
import {
  buildUntrustedDocumentBlock,
  validateChatPayload,
  validateContactPayload,
  validateCustomRequestPayload,
  validateSafeExternalEndpoint,
} from './src/shared/validation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const NODE_ENV = process.env.NODE_ENV || 'development';
const AI_PROVIDER = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen';
const AI_MODEL = process.env.AI_MODEL || DEFAULT_GEMINI_MODEL;
const AI_ENDPOINT_URL = process.env.AI_ENDPOINT_URL || '';
const AI_API_KEY = process.env.AI_API_KEY || '';
const RATE_LIMIT_WINDOW_MS = Math.max(10_000, Number(process.env.RATE_LIMIT_WINDOW_MS || 60_000));
const RATE_LIMIT_MAX_REQUESTS = Math.max(1, Number(process.env.RATE_LIMIT_MAX_REQUESTS || 20));

let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return geminiClient;
}

interface RateBucket {
  timestamps: number[];
}

const rateBuckets = new Map<string, RateBucket>();

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(key: string, maxRequests: number, windowMs: number): { allowed: boolean; remaining: number; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const existing = rateBuckets.get(key) || { timestamps: [] };
  const recent = existing.timestamps.filter((ts) => ts > cutoff);

  if (recent.length >= maxRequests) {
    const oldest = recent[0] || now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateBuckets.set(key, { timestamps: recent });
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  recent.push(now);
  rateBuckets.set(key, { timestamps: recent });

  // Opportunistic cleanup to keep memory bounded
  if (rateBuckets.size > 5000) {
    for (const [bucketKey, bucket] of rateBuckets.entries()) {
      if (bucket.timestamps.every((ts) => ts <= cutoff)) {
        rateBuckets.delete(bucketKey);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - recent.length),
    retryAfterSec: 0,
  };
}

function rateLimitMiddleware(maxRequests: number, scope: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = getClientIp(req);
    const result = checkRateLimit(`${scope}:${ip}`, maxRequests, RATE_LIMIT_WINDOW_MS);
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(result.remaining));
    if (!result.allowed) {
      res.setHeader('Retry-After', String(result.retryAfterSec));
      res.status(429).json({
        code: 'RATE_LIMITED',
        error: `Rate limit exceeded. Please wait ${result.retryAfterSec} seconds before sending another request.`,
        retryAfterSec: result.retryAfterSec,
      });
      return;
    }
    next();
  };
}

function classifyProviderError(err: unknown): { status: number; code: string; message: string } {
  const errObj = err as { status?: number; code?: string | number; message?: string } | undefined;
  const rawMessage = errObj?.message || 'The AI service could not complete the request.';
  const upper = rawMessage.toUpperCase();
  const statusCode = typeof errObj?.status === 'number' ? errObj.status : 0;

  if (statusCode === 429 || upper.includes('RESOURCE_EXHAUSTED') || upper.includes('QUOTA') || upper.includes('RATE')) {
    return {
      status: 429,
      code: 'QUOTA_EXHAUSTED',
      message: 'The configured AI service quota is temporarily exhausted or rate-limited. Please retry shortly.',
    };
  }
  if (statusCode === 401 || statusCode === 403 || upper.includes('PERMISSION_DENIED') || upper.includes('API_KEY_INVALID')) {
    return {
      status: 503,
      code: 'AI_AUTH_UNAVAILABLE',
      message: 'The server-side AI credential is invalid or lacks permission. Please verify the server configuration.',
    };
  }
  if (statusCode === 404 || upper.includes('NOT_FOUND')) {
    return {
      status: 502,
      code: 'MODEL_UNAVAILABLE',
      message: 'The configured AI model or endpoint could not be found.',
    };
  }
  if (statusCode === 400 || upper.includes('INVALID_ARGUMENT')) {
    return {
      status: 400,
      code: 'UPSTREAM_INVALID_REQUEST',
      message: 'The AI service rejected the request format or input length.',
    };
  }
  return {
    status: 502,
    code: 'AI_SERVICE_UNAVAILABLE',
    message: 'The AI service is currently unavailable. Please try again in a moment.',
  };
}

function isProviderConfigured(): boolean {
  if (AI_PROVIDER === 'openai-compatible') {
    return Boolean(AI_ENDPOINT_URL && AI_API_KEY && validateSafeExternalEndpoint(AI_ENDPOINT_URL));
  }
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

function buildConversationTurns(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  documentContext?: { name: string; content: string }
) {
  return messages.map((msg, index) => {
    let text = msg.content;
    if (documentContext && index === messages.length - 1 && msg.role === 'user') {
      text = `${buildUntrustedDocumentBlock(documentContext)}\n\nUser request:\n${msg.content}`;
    }
    if (msg.role === 'assistant') {
      return {
        type: 'model_output' as const,
        content: [{ type: 'text' as const, text }],
      };
    }
    return {
      type: 'user_input' as const,
      content: [{ type: 'text' as const, text }],
    };
  });
}

async function handleOpenAICompatibleChat(
  systemInstruction: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  documentContext: { name: string; content: string } | undefined,
  stream: boolean,
  res: Response
) {
  if (!AI_ENDPOINT_URL || !validateSafeExternalEndpoint(AI_ENDPOINT_URL)) {
    res.status(503).json({
      code: 'ENDPOINT_MISCONFIGURED',
      error: 'Custom AI_ENDPOINT_URL is missing or blocked by SSRF safety validation.',
    });
    return;
  }
  if (!AI_API_KEY) {
    res.status(503).json({
      code: 'SERVICE_UNAVAILABLE',
      error: 'Server-side AI_API_KEY is not configured for the custom AI endpoint.',
    });
    return;
  }

  const formattedMessages = [
    { role: 'system', content: systemInstruction },
    ...messages.map((m, idx) => ({
      role: m.role,
      content:
        documentContext && idx === messages.length - 1 && m.role === 'user'
          ? `${buildUntrustedDocumentBlock(documentContext)}\n\nUser request:\n${m.content}`
          : m.content,
    })),
  ];

  const upstream = await fetch(AI_ENDPOINT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${AI_API_KEY}`,
    },
    body: JSON.stringify({
      model: AI_MODEL,
      messages: formattedMessages,
      stream: false,
    }),
  });

  if (!upstream.ok) {
    const errPayload = await upstream.text().catch(() => '');
    const mapped = classifyProviderError({ status: upstream.status, message: errPayload });
    res.status(mapped.status).json({ code: mapped.code, error: mapped.message });
    return;
  }

  const data = (await upstream.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const outputText = data.choices?.[0]?.message?.content?.trim();
  if (!outputText) {
    res.status(502).json({
      code: 'EMPTY_UPSTREAM_RESPONSE',
      error: 'The AI provider returned an empty response.',
    });
    return;
  }

  if (stream) {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.write(`event: delta\ndata: ${JSON.stringify({ text: outputText })}\n\n`);
    res.write(`event: done\ndata: ${JSON.stringify({ model: AI_MODEL })}\n\n`);
    res.end();
    return;
  }

  res.json({ output: outputText, model: AI_MODEL });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Basic security headers for API and HTML responses
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      provider: AI_PROVIDER,
      configured: isProviderConfigured(),
      model: AI_MODEL,
      rateLimit: {
        maxRequests: RATE_LIMIT_MAX_REQUESTS,
        windowMs: RATE_LIMIT_WINDOW_MS,
      },
    });
  });

  app.post('/api/agent/chat', rateLimitMiddleware(RATE_LIMIT_MAX_REQUESTS, 'chat'), async (req, res) => {
    const validation = validateChatPayload(req.body);
    if (!validation.ok) {
      res.status(validation.status).json({ code: validation.code, error: validation.error });
      return;
    }

    const { agentId, messages, documentContext, stream } = validation.data;
    const agent = AGENT_MAP[agentId];
    const systemInstruction = `${agent.systemPrompt}\n\n${GLOBAL_SAFETY_POLICY}`;

    if (AI_PROVIDER === 'openai-compatible') {
      try {
        await handleOpenAICompatibleChat(systemInstruction, messages, documentContext, stream, res);
      } catch (err) {
        const mapped = classifyProviderError(err);
        if (!res.headersSent) {
          res.status(mapped.status).json({ code: mapped.code, error: mapped.message });
        }
      }
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'SERVICE_UNAVAILABLE',
        error:
          'Server-side AI service is not configured. Add GEMINI_API_KEY in your server environment secrets to enable live agent responses.',
      });
      return;
    }

    const turns = buildConversationTurns(messages, documentContext);

    if (stream) {
      try {
        const interactionStream = await ai.interactions.create({
          model: AI_MODEL,
          input: turns,
          system_instruction: systemInstruction,
          stream: true,
          store: false,
        });

        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');

        let emittedAny = false;
        for await (const event of interactionStream) {
          if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
            emittedAny = true;
            res.write(`event: delta\ndata: ${JSON.stringify({ text: event.delta.text })}\n\n`);
          }
        }

        if (!emittedAny) {
          res.write(
            `event: error\ndata: ${JSON.stringify({
              code: 'EMPTY_UPSTREAM_RESPONSE',
              error: 'The AI service completed without returning text output.',
            })}\n\n`
          );
          res.end();
          return;
        }

        res.write(`event: done\ndata: ${JSON.stringify({ model: AI_MODEL })}\n\n`);
        res.end();
      } catch (err) {
        const mapped = classifyProviderError(err);
        if (!res.headersSent) {
          res.status(mapped.status).json({ code: mapped.code, error: mapped.message });
        } else {
          res.write(
            `event: error\ndata: ${JSON.stringify({ code: mapped.code, error: mapped.message })}\n\n`
          );
          res.end();
        }
      }
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: AI_MODEL,
        input: turns,
        system_instruction: systemInstruction,
        store: false,
      });

      const outputText = interaction.output_text?.trim();
      if (!outputText) {
        res.status(502).json({
          code: 'EMPTY_UPSTREAM_RESPONSE',
          error: 'The AI service returned an empty response.',
        });
        return;
      }

      res.json({ output: outputText, model: AI_MODEL });
    } catch (err) {
      const mapped = classifyProviderError(err);
      res.status(mapped.status).json({ code: mapped.code, error: mapped.message });
    }
  });

  app.post('/api/custom-request', rateLimitMiddleware(8, 'custom-request'), (req, res) => {
    const validation = validateCustomRequestPayload(req.body);
    if (!validation.ok) {
      res.status(validation.status).json({ code: 'VALIDATION_ERROR', error: validation.error });
      return;
    }

    const referenceId = `LEX-${Date.now().toString(36).toUpperCase()}`;
    res.status(201).json({
      ok: true,
      referenceId,
      receivedAt: new Date().toISOString(),
      specification: validation.data,
      notice:
        'Your custom agent specification has been validated. Per LexIntel privacy minimization, no personal data was stored on our servers—you may download your specification JSON below.',
    });
  });

  app.post('/api/contact', rateLimitMiddleware(8, 'contact'), (req, res) => {
    const validation = validateContactPayload(req.body);
    if (!validation.ok) {
      res.status(validation.status).json({ code: 'VALIDATION_ERROR', error: validation.error });
      return;
    }

    const referenceId = `MSG-${Date.now().toString(36).toUpperCase()}`;
    res.status(201).json({
      ok: true,
      referenceId,
      receivedAt: new Date().toISOString(),
      notice:
        'Your message passed validation and was accepted. For direct studio inquiries, you can also reach LexIntel AI Studio via its official web portal.',
    });
  });

  // Catch malformed JSON and oversized payload errors cleanly
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    const typedErr = err as { type?: string; status?: number };
    if (typedErr?.type === 'entity.too.large' || typedErr?.status === 413) {
      res.status(413).json({
        code: 'PAYLOAD_TOO_LARGE',
        error: 'Request payload exceeds the 256 KB limit. Shorten your prompt or attached document.',
      });
      return;
    }
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ code: 'MALFORMED_JSON', error: 'Malformed JSON request body.' });
      return;
    }
    next(err);
  });

  if (NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LexIntel Agents server running on http://0.0.0.0:${PORT} (${NODE_ENV})`);
  });
}

startServer();
