import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const PEY_CODI_ENDPOINT = 'https://api.pey.mx/codi/pn';
const PROTOTYPE_ACTIVATION_AMOUNT_MXN = 1;

interface QuoteRecord {
  folio: string;
  businessName: string;
  businessService: string;
  solutionType: string;
  quote: {
    recommendedArchitecture: string;
    estimatedTimeline: string;
    totalInvestmentMxn: string;
    executiveSummary: string;
  };
  mockup: {
    brandTitle: string;
    tagline: string;
    primaryColor: string;
    accentColor: string;
    heroHeadline: string;
    heroSubheadline: string;
    navItems: string[];
    features: Array<{ title: string; description: string }>;
    ctaLabel: string;
    statLabel: string;
    statValue: string;
  };
  agentPersona: {
    agentName: string;
    greeting: string;
    roleInstruction: string;
    suggestedQuestions: string[];
  };
  createdAt: number;
}

interface PaymentRecord {
  folio: string;
  phoneNumber: string;
  amount: number;
  status: 'PENDING' | 'PAID' | 'FAILED';
  transactionId: string | null;
  mode: 'live' | 'dev';
  paidAt: number | null;
}

const quoteStore = new Map<string, QuoteRecord>();
const paymentStore = new Map<string, PaymentRecord>();

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeHexColor(value: unknown, fallback: string): string {
  if (typeof value === 'string' && /^#[0-9A-Fa-f]{6}$/.test(value.trim())) {
    return value.trim();
  }
  return fallback;
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function verifyStandardWebhook(
  rawBody: string,
  headers: Record<string, string | string[] | undefined>,
  secret: string,
): boolean {
  const webhookId = Array.isArray(headers['webhook-id'])
    ? headers['webhook-id'][0]
    : headers['webhook-id'];
  const webhookTimestamp = Array.isArray(headers['webhook-timestamp'])
    ? headers['webhook-timestamp'][0]
    : headers['webhook-timestamp'];
  const webhookSignature = Array.isArray(headers['webhook-signature'])
    ? headers['webhook-signature'][0]
    : headers['webhook-signature'];

  if (!webhookId || !webhookTimestamp || !webhookSignature) {
    return false;
  }

  const tsNum = Number(webhookTimestamp);
  const nowSec = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(tsNum) || Math.abs(nowSec - tsNum) > 300) {
    return false;
  }

  const secretKey = secret.startsWith('whsec_') ? secret.slice(6) : secret;
  const keyBytes = Buffer.from(secretKey, 'base64');
  const signedPayload = `${webhookId}.${webhookTimestamp}.${rawBody}`;
  const expectedSig = crypto
    .createHmac('sha256', keyBytes)
    .update(signedPayload, 'utf8')
    .digest('base64');

  const candidates = webhookSignature.split(' ').map((part) => {
    const [, sig] = part.split(',');
    return sig ?? '';
  });

  return candidates.some((candidate) => {
    if (!candidate) return false;
    const a = Buffer.from(candidate, 'utf8');
    const b = Buffer.from(expectedSig, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  });
}

function handleGeminiError(err: unknown, res: Response) {
  const message = err instanceof Error ? err.message : String(err);
  if (message === 'GEMINI_API_KEY_MISSING') {
    return res.status(503).json({
      error:
        'Falta configurar GEMINI_API_KEY en Settings > Secrets para generar cotizaciones con Lexy_IA.',
    });
  }
  const statusMatch = message.match(/\b(400|403|404|429)\b/);
  const statusCode = statusMatch ? Number(statusMatch[1]) : 500;
  return res.status(statusCode >= 400 && statusCode < 600 ? statusCode : 500).json({
    error:
      statusCode === 403 || statusCode === 400
        ? 'Verifica tu GEMINI_API_KEY en Settings > Secrets.'
        : statusCode === 429
          ? 'Se alcanzó el límite temporal de solicitudes a Gemini. Intenta en unos segundos.'
          : 'No se pudo completar la solicitud con Gemini en este momento.',
  });
}

async function createServer() {
  const app = express();

  app.use(
    express.json({
      limit: '1mb',
      verify: (req, _res, buf) => {
        (req as Request & { rawBody?: string }).rawBody = buf.toString('utf8');
      },
    }),
  );

  // --------------------------------------------------------------------------
  // 1. GENERACIÓN DE COTIZACIÓN Y PROTOTIPO CON GEMINI (Lexy_IA)
  // --------------------------------------------------------------------------
  app.post('/api/generate-quote', async (req: Request, res: Response) => {
    try {
      const businessName = sanitizeText(req.body?.businessName, 120);
      const businessService = sanitizeText(req.body?.businessService, 300);
      const solutionType = sanitizeText(req.body?.solutionType, 100);

      if (!businessName || !businessService || !solutionType) {
        return res.status(400).json({
          error: 'Completa el nombre del negocio, el servicio que ofrece y la solución deseada.',
        });
      }

      const ai = getGeminiClient();
      const folio = `CHM-${Date.now().toString(36).toUpperCase().slice(-5)}${crypto
        .randomBytes(1)
        .toString('hex')
        .toUpperCase()}`;

      const prompt = `Eres Lexy_IA, consultora técnica senior de Chamania Studio (estudio especializado en apps web, Android/PWA y agentes de IA a la medida, con estética editorial sobria y enfoque humano).

Datos del cliente:
- Negocio o marca: "${businessName}"
- Producto o servicio que ofrece: "${businessService}"
- Solución solicitada: "${solutionType}"

Genera en español claro, objetivo y sin tecnicismos excesivos:
1. Una propuesta técnica y cotización realista en pesos mexicanos (MXN) acorde a un estudio boutique:
   - App Web enfocada: rango típico $12,000 a $22,000 MXN (2 a 3 semanas).
   - App Android / PWA a la medida: rango típico $22,000 a $38,000 MXN (4 a 6 semanas).
   - App con Agente de IA especializado: rango típico $18,000 a $35,000 MXN (3 a 6 semanas).
2. Un mockup navegable personalizado para la vista previa de su negocio (títulos claros, 3 funciones clave orientadas a su giro, 1 estadística representativa o capacidad concreta, y colores elegantes en hex).
3. La configuración de su Agente de IA personalizado para probarlo en vivo (nombre del asistente, saludo inicial amable y 3 preguntas sugeridas reales para un cliente de ese negocio).`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendedArchitecture: { type: Type.STRING },
              estimatedTimeline: { type: Type.STRING },
              totalInvestmentMxn: { type: Type.STRING },
              executiveSummary: { type: Type.STRING },
              mockup: {
                type: Type.OBJECT,
                properties: {
                  brandTitle: { type: Type.STRING },
                  tagline: { type: Type.STRING },
                  primaryColor: { type: Type.STRING },
                  accentColor: { type: Type.STRING },
                  heroHeadline: { type: Type.STRING },
                  heroSubheadline: { type: Type.STRING },
                  navItems: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  features: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        description: { type: Type.STRING },
                      },
                      required: ['title', 'description'],
                    },
                  },
                  ctaLabel: { type: Type.STRING },
                  statLabel: { type: Type.STRING },
                  statValue: { type: Type.STRING },
                },
                required: [
                  'brandTitle',
                  'tagline',
                  'primaryColor',
                  'accentColor',
                  'heroHeadline',
                  'heroSubheadline',
                  'navItems',
                  'features',
                  'ctaLabel',
                  'statLabel',
                  'statValue',
                ],
              },
              agentPersona: {
                type: Type.OBJECT,
                properties: {
                  agentName: { type: Type.STRING },
                  greeting: { type: Type.STRING },
                  roleInstruction: { type: Type.STRING },
                  suggestedQuestions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ['agentName', 'greeting', 'roleInstruction', 'suggestedQuestions'],
              },
            },
            required: [
              'recommendedArchitecture',
              'estimatedTimeline',
              'totalInvestmentMxn',
              'executiveSummary',
              'mockup',
              'agentPersona',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());

      const record: QuoteRecord = {
        folio,
        businessName,
        businessService,
        solutionType,
        quote: {
          recommendedArchitecture:
            sanitizeText(parsed.recommendedArchitecture, 180) ||
            `${solutionType} con arquitectura modular a la medida`,
          estimatedTimeline: sanitizeText(parsed.estimatedTimeline, 80) || '3 a 5 semanas',
          totalInvestmentMxn: sanitizeText(parsed.totalInvestmentMxn, 60) || '$19,500 MXN',
          executiveSummary:
            sanitizeText(parsed.executiveSummary, 500) ||
            `Solución diseñada para ${businessName} enfocada en ${businessService}.`,
        },
        mockup: {
          brandTitle: sanitizeText(parsed.mockup?.brandTitle, 60) || businessName,
          tagline: sanitizeText(parsed.mockup?.tagline, 100) || businessService,
          primaryColor: sanitizeHexColor(parsed.mockup?.primaryColor, '#C5A059'),
          accentColor: sanitizeHexColor(parsed.mockup?.accentColor, '#48CFCB'),
          heroHeadline:
            sanitizeText(parsed.mockup?.heroHeadline, 120) ||
            `Experiencia digital para ${businessName}`,
          heroSubheadline: sanitizeText(parsed.mockup?.heroSubheadline, 220) || businessService,
          navItems: Array.isArray(parsed.mockup?.navItems)
            ? parsed.mockup.navItems
                .slice(0, 3)
                .map((item: unknown) => sanitizeText(item, 24))
                .filter(Boolean)
            : ['Inicio', 'Servicios', 'Reservar'],
          features: Array.isArray(parsed.mockup?.features)
            ? parsed.mockup.features.slice(0, 3).map((f: Record<string, unknown>) => ({
                title: sanitizeText(f?.title, 60) || 'Atención directa',
                description:
                  sanitizeText(f?.description, 160) ||
                  'Flujo claro para tus clientes desde el móvil.',
              }))
            : [],
          ctaLabel: sanitizeText(parsed.mockup?.ctaLabel, 36) || 'Agendar ahora',
          statLabel: sanitizeText(parsed.mockup?.statLabel, 48) || 'Disponibilidad',
          statValue: sanitizeText(parsed.mockup?.statValue, 32) || '24/7',
        },
        agentPersona: {
          agentName: sanitizeText(parsed.agentPersona?.agentName, 50) || `Asistente ${businessName}`,
          greeting:
            sanitizeText(parsed.agentPersona?.greeting, 240) ||
            `Hola, soy el asistente virtual de ${businessName}. ¿En qué te puedo ayudar hoy?`,
          roleInstruction:
            sanitizeText(parsed.agentPersona?.roleInstruction, 400) ||
            `Eres el asistente oficial de ${businessName}, dedicado a ${businessService}.`,
          suggestedQuestions: Array.isArray(parsed.agentPersona?.suggestedQuestions)
            ? parsed.agentPersona.suggestedQuestions
                .slice(0, 3)
                .map((q: unknown) => sanitizeText(q, 90))
                .filter(Boolean)
            : ['¿Qué servicios ofrecen?', '¿Cuáles son sus horarios?', '¿Cómo agendo una cita?'],
        },
        createdAt: Date.now(),
      };

      quoteStore.set(folio, record);

      return res.json(record);
    } catch (err) {
      return handleGeminiError(err, res);
    }
  });

  // --------------------------------------------------------------------------
  // 2. MINI-CHAT CON EL AGENTE PERSONALIZADO DEL CLIENTE (PASO 3)
  // --------------------------------------------------------------------------
  app.post('/api/agent-chat', async (req: Request, res: Response) => {
    try {
      const folio = sanitizeText(req.body?.folio, 32);
      const message = sanitizeText(req.body?.message, 600);
      if (!folio || !message) {
        return res.status(400).json({ error: 'Falta el folio o el mensaje.' });
      }

      const payment = paymentStore.get(folio);
      if (!payment || payment.status !== 'PAID') {
        return res.status(403).json({
          error: 'Activa tu prototipo vía CoDi para probar el agente de IA en vivo.',
        });
      }

      const quoteRecord = quoteStore.get(folio);
      const fallbackName = sanitizeText(req.body?.businessName, 100) || 'tu negocio';
      const fallbackService = sanitizeText(req.body?.businessService, 240) || 'servicios a la medida';
      const systemInstruction = quoteRecord
        ? `${quoteRecord.agentPersona.roleInstruction}
Negocio: ${quoteRecord.businessName}. Servicio: ${quoteRecord.businessService}.
Responde siempre en español natural, amable, breve (máximo 3 o 4 líneas) y útil para un cliente real de este negocio. No inventes precios que no se mencionen; si preguntan costos exactos ofrece agendar o pedir cotización formal.`
        : `Eres el asistente virtual oficial de ${fallbackName}, especializado en ${fallbackService}. Responde en español amable y conciso (máximo 3 líneas).`;

      const historyRaw = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
      const historyLines = historyRaw
        .map((item: { role?: unknown; text?: unknown }) => {
          const role = item?.role === 'assistant' ? 'Asistente' : 'Cliente';
          const text = sanitizeText(item?.text, 400);
          return text ? `${role}: ${text}` : '';
        })
        .filter(Boolean)
        .join('\n');

      const ai = getGeminiClient();
      const contents = historyLines
        ? `Conversación previa:\n${historyLines}\n\nCliente: ${message}`
        : `Cliente: ${message}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      return res.json({
        reply:
          response.text?.trim() ||
          'Con gusto te ayudo con esa información. ¿Deseas agendar o conocer más detalles?',
      });
    } catch (err) {
      return handleGeminiError(err, res);
    }
  });

  // --------------------------------------------------------------------------
  // 3. COBRO PUSH CODI VÍA API DE PEY (/codi/pn)
  // --------------------------------------------------------------------------
  app.post('/api/pey-charge', async (req: Request, res: Response) => {
    const phoneNumber = sanitizeText(req.body?.phoneNumber, 15).replace(/\D/g, '');
    const folio = sanitizeText(req.body?.folio, 32);

    if (!/^\d{10}$/.test(phoneNumber)) {
      return res.status(400).json({
        error: 'Ingresa un número celular válido de 10 dígitos en México.',
      });
    }

    if (!/^[A-Z0-9-]{4,32}$/.test(folio)) {
      return res.status(400).json({
        error: 'Folio de cotización inválido.',
      });
    }

    const peyApiKey = process.env.PEY_API_KEY?.trim();

    if (!peyApiKey) {
      if (process.env.NODE_ENV === 'production') {
        return res.status(503).json({
          error: 'PEY_API_KEY no está configurada en el servidor.',
        });
      }

      const devRecord: PaymentRecord = {
        folio,
        phoneNumber,
        amount: PROTOTYPE_ACTIVATION_AMOUNT_MXN,
        status: 'PENDING',
        transactionId: null,
        mode: 'dev',
        paidAt: null,
      };
      paymentStore.set(folio, devRecord);
      return res.json({
        folio: devRecord.folio,
        status: devRecord.status,
        mode: devRecord.mode,
      });
    }

    try {
      const peyResponse = await fetch(PEY_CODI_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${peyApiKey}`,
        },
        body: JSON.stringify({
          amount: PROTOTYPE_ACTIVATION_AMOUNT_MXN,
          phoneNumber,
          concept: `Prototipo Chamania ${folio}`.slice(0, 40),
          expiration: 360,
          metadata: {
            folio,
            product: 'Chamania Live Prototype',
          },
        }),
      });

      const peyData = (await peyResponse.json().catch(() => ({}))) as Record<string, unknown>;

      if (!peyResponse.ok) {
        return res.status(peyResponse.status).json({
          error:
            typeof peyData.message === 'string'
              ? peyData.message
              : 'La pasarela CoDi no pudo enviar la notificación push.',
        });
      }

      const transactionId =
        typeof peyData.transactionId === 'string' ? peyData.transactionId : null;

      const record: PaymentRecord = {
        folio,
        phoneNumber,
        amount: PROTOTYPE_ACTIVATION_AMOUNT_MXN,
        status: 'PENDING',
        transactionId,
        mode: 'live',
        paidAt: null,
      };
      paymentStore.set(folio, record);

      return res.json({
        folio: record.folio,
        status: record.status,
        transactionId: record.transactionId,
        mode: record.mode,
      });
    } catch {
      return res.status(502).json({
        error: 'No se pudo conectar con la API CoDi de Pey. Intenta nuevamente.',
      });
    }
  });

  // --------------------------------------------------------------------------
  // 4. POLLING DE ESTADO DE PAGO CODI (CADA 3s DESDE EL CLIENTE)
  // --------------------------------------------------------------------------
  app.get('/api/pey-status', (req: Request, res: Response) => {
    const folio = sanitizeText(req.query?.folio, 32);
    if (!folio) {
      return res.status(400).json({ error: 'Folio requerido.' });
    }

    const record = paymentStore.get(folio);
    if (!record) {
      return res.status(404).json({ error: 'No existe un cobro activo para este folio.' });
    }

    return res.json({
      folio: record.folio,
      status: record.status,
      transactionId: record.transactionId,
      paidAt: record.paidAt,
      mode: record.mode,
    });
  });

  // --------------------------------------------------------------------------
  // 5. WEBHOOK OFICIAL DE PEY (codi.pn.payment_received)
  // --------------------------------------------------------------------------
  app.post('/api/pey-webhook', (req: Request & { rawBody?: string }, res: Response) => {
    const webhookSecret = process.env.PEY_WEBHOOK_SECRET?.trim();
    if (!webhookSecret) {
      return res.status(503).json({ error: 'Webhook secret not configured.' });
    }

    const rawBody = req.rawBody ?? JSON.stringify(req.body ?? {});
    const isValid = verifyStandardWebhook(rawBody, req.headers, webhookSecret);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid webhook signature.' });
    }

    const eventType = req.body?.type;
    if (eventType === 'codi.pn.payment_received') {
      const metadata = req.body?.metadata;
      const folio =
        sanitizeText(metadata?.externalMetadata?.folio, 32) ||
        sanitizeText(metadata?.folio, 32);
      const transactionId = sanitizeText(req.body?.transactionId, 64);

      if (folio && paymentStore.has(folio)) {
        const existing = paymentStore.get(folio)!;
        paymentStore.set(folio, {
          ...existing,
          status: 'PAID',
          transactionId: transactionId || existing.transactionId,
          paidAt: Date.now(),
        });
      } else if (transactionId) {
        for (const [key, val] of paymentStore.entries()) {
          if (val.transactionId === transactionId) {
            paymentStore.set(key, {
              ...val,
              status: 'PAID',
              paidAt: Date.now(),
            });
          }
        }
      }
    }

    return res.json({ received: true });
  });

  // --------------------------------------------------------------------------
  // 6. SIMULACIÓN DE PAGO (SOLO MODO DESARROLLO)
  // --------------------------------------------------------------------------
  app.post('/api/pey-simulate', (req: Request, res: Response) => {
    if (process.env.NODE_ENV === 'production') {
      return res.status(404).json({ error: 'Not found' });
    }

    const folio = sanitizeText(req.body?.folio, 32);
    const existing = paymentStore.get(folio);
    if (!existing) {
      return res.status(404).json({ error: 'Primero envía la solicitud CoDi para este folio.' });
    }

    const updated: PaymentRecord = {
      ...existing,
      status: 'PAID',
      transactionId:
        existing.transactionId ||
        `CODI-DEV-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      paidAt: Date.now(),
    };
    paymentStore.set(folio, updated);

    return res.json({
      folio: updated.folio,
      status: updated.status,
      transactionId: updated.transactionId,
      paidAt: updated.paidAt,
    });
  });

  // --------------------------------------------------------------------------
  // MONTAJE DE VITE EN DESARROLLO / DIST EN PRODUCCIÓN
  // --------------------------------------------------------------------------
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Chamania server running on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start Chamania server:', err);
  process.exit(1);
});
