import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import QRCode from 'qrcode';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const PEY_CODI_ENDPOINT = 'https://api.pey.mx/codi/pn';
const PEY_CODI_QR_ENDPOINT = 'https://api.pey.mx/codi/qr';
const PEY_TRANSACTION_BASE_URL = 'https://api.pey.mx/transaction';
const PROTOTYPE_ACTIVATION_AMOUNT_MXN = 1;
const PAID_STATUS_SET = new Set([
  'PAID',
  'PAGADO',
  'LIQUIDADO',
  'LIQUIDATED',
  'SETTLED',
  'COMPLETED',
  'APPROVED',
]);

interface QuoteRecord {
  folio: string;
  businessName: string;
  mainProblem: string;
  solutionType: string;
  visualStyle: string;
  brandTone: string;
  priorityFeature: string;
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
    features: Array<{ title: string; description: string; priceMxn: string }>;
    ctaLabel: string;
    codiServiceLabel: string;
    codiSampleAmountMxn: string;
    statLabel: string;
    statValue: string;
    scheduleText: string;
    locationText: string;
    contactText: string;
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
  mode: 'live' | 'demo';
  paidAt: number | null;
}

const MAX_DEMO_AGENT_MESSAGES = 10;

const quoteStore = new Map<string, QuoteRecord>();
const paymentStore = new Map<string, PaymentRecord>();
const agentUsageStore = new Map<string, number>();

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

function extractPeyError(payload: unknown, rawText: string, fallbackStatus: number): string {
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    if (typeof obj.message === 'string' && obj.message.trim()) {
      return obj.message.trim();
    }
    if (typeof obj.error === 'string' && obj.error.trim()) {
      return obj.error.trim();
    }
    if (Array.isArray(obj.message) && obj.message.length > 0) {
      return obj.message.map((item) => String(item)).join(', ');
    }
    if (typeof obj.details === 'string' && obj.details.trim()) {
      return obj.details.trim();
    }
  }
  if (typeof rawText === 'string' && rawText.trim()) {
    return rawText.trim().slice(0, 300);
  }
  return `Pey respondió con error HTTP ${fallbackStatus}.`;
}

async function verifyPeyTransactionPaid(transactionId: string, folio: string): Promise<boolean> {
  const peyApiKey = process.env.PEY_API_KEY?.trim();
  if (!peyApiKey || !/^[A-Za-z0-9_-]{4,80}$/.test(transactionId)) {
    return false;
  }
  try {
    const res = await fetch(
      `${PEY_TRANSACTION_BASE_URL}/${encodeURIComponent(transactionId)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${peyApiKey}`,
          Accept: 'application/json',
        },
      },
    );
    if (!res.ok) return false;
    const data = (await res.json().catch(() => ({}))) as Record<string, any>;
    const rawStatus =
      (typeof data?.status === 'string' && data.status.trim()) ||
      (typeof data?.data?.status === 'string' && data.data.status.trim()) ||
      (typeof data?.state === 'string' && data.state.trim()) ||
      '';
    const isPaid =
      PAID_STATUS_SET.has(rawStatus.toUpperCase()) ||
      Boolean(data?.datePaid || data?.data?.datePaid);
    if (isPaid) {
      paymentStore.set(folio, {
        folio,
        phoneNumber: typeof data?.phoneNumber === 'string' ? data.phoneNumber : '',
        amount: PROTOTYPE_ACTIVATION_AMOUNT_MXN,
        status: 'PAID',
        transactionId,
        mode: 'live',
        paidAt: Date.now(),
      });
    }
    return isPaid;
  } catch {
    return false;
  }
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

function parseGeminiJson<T = Record<string, unknown>>(rawText: string | undefined): T {
  const cleaned = (rawText ?? '{}')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned || '{}') as T;
}

async function generateContentWithRetry(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI['models']['generateContent']>[0],
) {
  try {
    return await ai.models.generateContent(params);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/\b(500|502|503|504)\b|UNAVAILABLE|overloaded|fetch failed/i.test(msg)) {
      await new Promise((resolve) => setTimeout(resolve, 650));
      return await ai.models.generateContent(params);
    }
    throw err;
  }
}

function handleGeminiError(err: unknown, res: Response) {
  const message = err instanceof Error ? err.message : String(err);
  console.error('[Gemini API error]:', message);
  if (message === 'GEMINI_API_KEY_MISSING') {
    return res.status(503).json({
      error:
        'Falta configurar GEMINI_API_KEY en Settings > Secrets para generar propuestas con Lexy_IA.',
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
  // 1. ENTREVISTA DE 6 PREGUNTAS -> PROPUESTA + PORTAL + AGENTE IA (GEMINI)
  // --------------------------------------------------------------------------
  app.post('/api/generate-quote', async (req: Request, res: Response) => {
    try {
      const businessName = sanitizeText(req.body?.businessName, 140);
      const mainProblem = sanitizeText(req.body?.mainProblem ?? req.body?.businessService, 320);
      const solutionType = sanitizeText(req.body?.solutionType, 100);
      const visualStyle = sanitizeText(req.body?.visualStyle, 140) || 'Editorial limpio y moderno';
      const brandTone = sanitizeText(req.body?.brandTone, 120) || 'Profesional, claro y cercano';
      const priorityFeature =
        sanitizeText(req.body?.priorityFeature, 500) || 'Cobros CoDi y agenda directa';

      if (!businessName || !mainProblem || !solutionType) {
        return res.status(400).json({
          error: 'Completa las respuestas requeridas para generar tu propuesta.',
        });
      }

      const ai = getGeminiClient();
      const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
      const folio = `CHM-2026-${suffix}`;

      const prompt = `Eres Lexy_IA, arquitecta de soluciones B2B de Chamania Studio (ingeniería de portales web, apps Android/PWA, agentes de IA y cobros CoDi sin comisiones en México).

Catálogo oficial de referencia Chamania Studio:
- "Landing & Cobro CoDi": Desde $2,500 MXN (sitio web responsivo, catálogo de servicios y cobros CoDi vía Pey).
- "PWA + Agente de IA": Desde $6,500 MXN (app web instalable, agente de IA entrenado con precios/horarios y automatización de citas/cobros).
- "App Android Nativa": Desde $12,500 MXN (empaquetado nativo listo para Google Play con arquitectura offline/local-first).
- "Complementos Modulares": Desde $1,500 MXN (integración de pasarela CoDi, agente IA o panel administrativo para sitios existentes).

Respuestas de la entrevista de 6 preguntas del cliente:
1. Empresa y giro: "${businessName}"
2. Problema principal a resolver/automatizar: "${mainProblem}"
3. Solución elegida: "${solutionType}"
4. Estilo visual y paleta deseada: "${visualStyle}"
5. Tono de marca y asistente: "${brandTone}"
6. Entrenamiento / prioridad operativa (horarios, servicios con precios, preguntas frecuentes o prioridad): "${priorityFeature}"

Genera en español ejecutivo, claro y listo para demo en vivo:
1. Propuesta Técnica y Cotización realista en MXN coherente con el paquete "${solutionType}", con arquitectura recomendada, tiempo estimado (en semanas) y resumen ejecutivo orientado a retorno de inversión.
2. Configuración completa de un micro-portal boutique personalizado para "${businessName}":
   - Colores primaryColor y accentColor en formato #RRGGBB acordes al estilo "${visualStyle}" (asegura buen contraste).
   - Titular editorial de alto impacto, propuesta de valor redactada por Lexy_IA en heroSubheadline, 3 elementos de navegación, 3 tarjetas de servicios/productos principales con precio realista en MXN en priceMxn (ej. "$450 MXN", reflejando los precios indicados en el punto 6 cuando existan), botón CTA principal, concepto de cobro vía CoDi (codiServiceLabel y codiSampleAmountMxn), métrica clave, y datos reales de horario (scheduleText), ubicación/cobertura (locationText) y contacto directo (contactText) sin inventar teléfonos ni direcciones físicas ficticias.
3. Configuración del Agente de IA del negocio entrenado estrictamente con el tono "${brandTone}" y los datos reales capturados en el punto 6 ("${priorityFeature}"). Incluye 3 preguntas sugeridas relevantes para probar ese entrenamiento.`;

      const response = await generateContentWithRetry(ai, {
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
                        priceMxn: { type: Type.STRING },
                      },
                      required: ['title', 'description', 'priceMxn'],
                    },
                  },
                  ctaLabel: { type: Type.STRING },
                  codiServiceLabel: { type: Type.STRING },
                  codiSampleAmountMxn: { type: Type.STRING },
                  statLabel: { type: Type.STRING },
                  statValue: { type: Type.STRING },
                  scheduleText: { type: Type.STRING },
                  locationText: { type: Type.STRING },
                  contactText: { type: Type.STRING },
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
                  'codiServiceLabel',
                  'codiSampleAmountMxn',
                  'statLabel',
                  'statValue',
                  'scheduleText',
                  'locationText',
                  'contactText',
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

      const parsed = parseGeminiJson<Record<string, any>>(response.text);

      const record: QuoteRecord = {
        folio,
        businessName,
        mainProblem,
        solutionType,
        visualStyle,
        brandTone,
        priorityFeature,
        quote: {
          recommendedArchitecture:
            sanitizeText(parsed.recommendedArchitecture, 180) ||
            `${solutionType} con agente IA y pasarela CoDi vía Pey`,
          estimatedTimeline: sanitizeText(parsed.estimatedTimeline, 80) || '3 a 5 semanas',
          totalInvestmentMxn: sanitizeText(parsed.totalInvestmentMxn, 60) || '$6,500 MXN',
          executiveSummary:
            sanitizeText(parsed.executiveSummary, 500) ||
            `Portal y asistente enfocado en resolver "${mainProblem}" para ${businessName}.`,
        },
        mockup: {
          brandTitle: sanitizeText(parsed.mockup?.brandTitle, 60) || businessName,
          tagline: sanitizeText(parsed.mockup?.tagline, 100) || priorityFeature,
          primaryColor: sanitizeHexColor(parsed.mockup?.primaryColor, '#C5A059'),
          accentColor: sanitizeHexColor(parsed.mockup?.accentColor, '#48CFCB'),
          heroHeadline:
            sanitizeText(parsed.mockup?.heroHeadline, 120) ||
            `Atención y servicios digitales de ${businessName}`,
          heroSubheadline: sanitizeText(parsed.mockup?.heroSubheadline, 220) || mainProblem,
          navItems: Array.isArray(parsed.mockup?.navItems)
            ? parsed.mockup.navItems
                .slice(0, 3)
                .map((item: unknown) => sanitizeText(item, 24))
                .filter(Boolean)
            : ['Inicio', 'Servicios', 'Pagar CoDi'],
          features: Array.isArray(parsed.mockup?.features)
            ? parsed.mockup.features.slice(0, 3).map((f: Record<string, unknown>, idx: number) => ({
                title: sanitizeText(f?.title, 60) || 'Atención directa',
                description:
                  sanitizeText(f?.description, 160) ||
                  'Flujo ágil para tus clientes desde cualquier dispositivo.',
                priceMxn:
                  sanitizeText(f?.priceMxn, 28) ||
                  [`$450 MXN`, `$850 MXN`, `$1,250 MXN`][idx] ||
                  '$500 MXN',
              }))
            : [],
          ctaLabel: sanitizeText(parsed.mockup?.ctaLabel, 48) || 'Reservar / Pagar con CoDi',
          codiServiceLabel:
            sanitizeText(parsed.mockup?.codiServiceLabel, 70) || `Reserva ${businessName}`,
          codiSampleAmountMxn:
            sanitizeText(parsed.mockup?.codiSampleAmountMxn, 24) || '$500 MXN',
          statLabel: sanitizeText(parsed.mockup?.statLabel, 48) || 'Tiempo de respuesta',
          statValue: sanitizeText(parsed.mockup?.statValue, 32) || '< 1 min',
          scheduleText:
            sanitizeText(parsed.mockup?.scheduleText, 140) ||
            'Lunes a sábado · Atención bajo cita previa',
          locationText:
            sanitizeText(parsed.mockup?.locationText, 140) ||
            'Atención presencial y cobertura digital en México',
          contactText:
            sanitizeText(parsed.mockup?.contactText, 140) ||
            'Confirmación directa vía WhatsApp y pagos directos con CoDi',
        },
        agentPersona: {
          agentName: sanitizeText(parsed.agentPersona?.agentName, 50) || `Asistente ${businessName}`,
          greeting:
            sanitizeText(parsed.agentPersona?.greeting, 240) ||
            `Hola, soy el asistente virtual de ${businessName}. ¿En qué puedo ayudarte hoy?`,
          roleInstruction:
            sanitizeText(parsed.agentPersona?.roleInstruction, 450) ||
            `Eres el asistente oficial de ${businessName}. Tono: ${brandTone}. Prioridad: ${priorityFeature}.`,
          suggestedQuestions: Array.isArray(parsed.agentPersona?.suggestedQuestions)
            ? parsed.agentPersona.suggestedQuestions
                .slice(0, 3)
                .map((q: unknown) => sanitizeText(q, 90))
                .filter(Boolean)
            : ['¿Qué servicios manejan?', '¿Puedo pagar vía CoDi?', '¿Cómo agendo?'],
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
  // 2. MINI-CHAT CON EL AGENTE PERSONALIZADO DEL CLIENTE
  // --------------------------------------------------------------------------
  app.post('/api/agent-chat', async (req: Request, res: Response) => {
    try {
      const folio = sanitizeText(req.body?.folio, 32).toUpperCase();
      const message = sanitizeText(req.body?.message, 600);
      const transactionId = sanitizeText(req.body?.transactionId, 80);
      if (!folio || !message) {
        return res.status(400).json({ error: 'Falta el folio o el mensaje.' });
      }

      let payment = paymentStore.get(folio);
      if (!payment || payment.status !== 'PAID') {
        const verifiedLive = transactionId
          ? await verifyPeyTransactionPaid(transactionId, folio)
          : false;
        if (!verifiedLive) {
          return res.status(403).json({
            error: 'Activa tu prototipo vía CoDi para probar el agente de IA en vivo.',
          });
        }
        payment = paymentStore.get(folio);
      }

      const usedCount = agentUsageStore.get(folio) ?? 0;
      if (usedCount >= MAX_DEMO_AGENT_MESSAGES) {
        return res.status(429).json({
          error:
            'Has alcanzado el límite de 10 mensajes de demostración para este folio. Activa tu versión ilimitada en producción.',
          usedMessages: MAX_DEMO_AGENT_MESSAGES,
          remainingMessages: 0,
          limit: MAX_DEMO_AGENT_MESSAGES,
          limitReached: true,
        });
      }

      const quoteRecord = quoteStore.get(folio);
      const fallbackName = sanitizeText(req.body?.businessName, 100) || 'tu empresa';
      const fallbackTone = sanitizeText(req.body?.brandTone, 100) || 'profesional y claro';
      const fallbackPriority =
        sanitizeText(req.body?.priorityFeature, 400) || 'atención y cobros CoDi';

      const systemInstruction = quoteRecord
        ? `${quoteRecord.agentPersona.roleInstruction}
Empresa: ${quoteRecord.businessName}.
Problema que resuelve: ${quoteRecord.mainProblem}.
Tono de marca: ${quoteRecord.brandTone}.
Horarios, precios, reglas y prioridad entrenados: ${quoteRecord.priorityFeature}.
Responde usando fielmente esos horarios, precios y reglas en español claro (máximo 3 a 4 líneas) y útil para un cliente real.`
        : `Eres el asistente oficial de ${fallbackName}. Tono: ${fallbackTone}. Reglas, horarios y precios: ${fallbackPriority}. Responde en español en máximo 3 líneas.`;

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

      const response = await generateContentWithRetry(ai, {
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const nextCount = usedCount + 1;
      agentUsageStore.set(folio, nextCount);

      return res.json({
        reply:
          response.text?.trim() ||
          'Con gusto te ayudo. Puedes continuar con tu reserva o pago directo vía CoDi.',
        usedMessages: nextCount,
        remainingMessages: Math.max(0, MAX_DEMO_AGENT_MESSAGES - nextCount),
        limit: MAX_DEMO_AGENT_MESSAGES,
      });
    } catch (err) {
      return handleGeminiError(err, res);
    }
  });

  // --------------------------------------------------------------------------
  // 2B. CHAT FLOTANTE ESPECIALISTA DE CHAMANIA STUDIO (LEXY_IA CONCIERGE)
  // --------------------------------------------------------------------------
  app.post('/api/chamania-concierge', async (req: Request, res: Response) => {
    try {
      const message = sanitizeText(req.body?.message, 600);
      if (!message) {
        return res.status(400).json({ error: 'Escribe una pregunta para Lexy_IA.' });
      }

      const systemInstruction = `Eres Lexy_IA de Chamania Studio ("Ingeniería de la intención").
Responde en español con tono sobrio, elegante y resolutivo en texto plano limpio (sin asteriscos ni Markdown), en máximo 3 líneas por respuesta.
Contexto oficial: desarrollamos portales web, PWA + Agente de IA y Apps Android en México con cobros CoDi sin comisiones vía Pey (prototipo en vivo por $1.00 MXN). Paquetes oficiales: Landing & Cobro CoDi desde $2,500 MXN, PWA + Agente de IA desde $6,500 MXN, App Android Nativa desde $12,500 MXN y Complementos Modulares desde $1,500 MXN. También somos creadores de Chamania · Smart Sanctuary (18 santuarios ilustrados, offline/local-first).
Para dudas abiertas o proyectos específicos, invita siempre a iniciar el cotizador en la página (#pruebalo) o escribir directamente a alexandra.soto.sto@gmail.com.`;

      const historyRaw = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
      const historyLines = historyRaw
        .map((item: { role?: unknown; text?: unknown }) => {
          const role = item?.role === 'assistant' ? 'Lexy_IA' : 'Visitante';
          const text = sanitizeText(item?.text, 400);
          return text ? `${role}: ${text}` : '';
        })
        .filter(Boolean)
        .join('\n');

      const ai = getGeminiClient();
      const contents = historyLines
        ? `Conversación previa:\n${historyLines}\n\nVisitante: ${message}`
        : `Visitante: ${message}`;

      const response = await generateContentWithRetry(ai, {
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
          'Con gusto te ayudo con información de Chamania Studio. Puedes escribirnos a alexandra.soto.sto@gmail.com o iniciar tu cotización en la sección principal.',
      });
    } catch (err) {
      return handleGeminiError(err, res);
    }
  });

  // --------------------------------------------------------------------------
  // 3. CREACIÓN REAL DE COBRO PUSH CODI VÍA API DE PEY (/api/create-payment)
  // --------------------------------------------------------------------------
  app.post('/api/create-payment', async (req: Request, res: Response) => {
    const peyApiKey = process.env.PEY_API_KEY
      ?.trim()
      .replace(/^["']|["']$/g, '')
      .replace(/^Bearer\s+/i, '')
      .trim();
    if (!peyApiKey) {
      return res.status(503).json({
        error: 'PEY_API_KEY no está configurada en las variables de entorno del servidor.',
      });
    }

    const paymentMethod = req.body?.paymentMethod === 'qr' ? 'qr' : 'push';

    let phoneNumber = '';
    if (paymentMethod === 'push') {
      const rawPhone = req.body?.phoneNumber ?? req.body?.phone;
      phoneNumber = sanitizeText(rawPhone, 15).replace(/\D/g, '');
      if (!/^\d{10}$/.test(phoneNumber)) {
        return res.status(400).json({
          error: 'Ingresa un número celular válido de 10 dígitos en México.',
        });
      }
    }

    const rawAmount = req.body?.amount ?? PROTOTYPE_ACTIVATION_AMOUNT_MXN;
    const parsedAmount = Number(rawAmount);
    if (!Number.isFinite(parsedAmount) || parsedAmount !== PROTOTYPE_ACTIVATION_AMOUNT_MXN) {
      return res.status(400).json({
        error: 'El monto autorizado para activar el prototipo es de $1.00 MXN.',
      });
    }

    const rawFolio = sanitizeText(req.body?.folio, 32).toUpperCase();
    const folio = /^[A-Z0-9-]{4,32}$/.test(rawFolio) ? rawFolio : `CHM-${Date.now()}`;

    const bankAccountId = process.env.PEY_BANK_ACCOUNT_ID?.trim();
    const targetEndpoint = paymentMethod === 'qr' ? PEY_CODI_QR_ENDPOINT : PEY_CODI_ENDPOINT;
    const concept = `Anticipo Chamania ${folio}`.slice(0, 40);

    const requestPayload: Record<string, unknown> =
      paymentMethod === 'qr'
        ? {
            amount: PROTOTYPE_ACTIVATION_AMOUNT_MXN,
            concept,
            expiration: 600,
            generateImage: true,
            ...(bankAccountId ? { bankAccountId } : {}),
          }
        : {
            amount: PROTOTYPE_ACTIVATION_AMOUNT_MXN,
            phoneNumber,
            concept,
            expiration: 360,
            ...(bankAccountId ? { bankAccountId } : {}),
          };

    try {
      const peyResponse = await fetch(targetEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${peyApiKey}`,
        },
        body: JSON.stringify(requestPayload),
        signal: AbortSignal.timeout(15000),
      });

      const rawText = await peyResponse.text();
      let peyData: Record<string, any> = {};
      try {
        peyData = rawText ? (JSON.parse(rawText) as Record<string, any>) : {};
      } catch {
        peyData = {};
      }

      if (!peyResponse.ok) {
        const exactMessage = extractPeyError(peyData, rawText, peyResponse.status);
        return res.status(peyResponse.status).json({
          error: exactMessage,
          statusCode: peyResponse.status,
          details: peyData,
        });
      }

      const transactionId =
        (typeof peyData?.transactionId === 'string' && peyData.transactionId.trim()) ||
        (typeof peyData?.id === 'string' && peyData.id.trim()) ||
        (typeof peyData?.data?.transactionId === 'string' && peyData.data.transactionId.trim()) ||
        (typeof peyData?.data?.id === 'string' && peyData.data.id.trim()) ||
        null;

      if (!transactionId) {
        return res.status(502).json({
          error: 'Pey respondió correctamente pero no devolvió un ID de transacción.',
          details: peyData,
        });
      }

      const status =
        (typeof peyData?.status === 'string' && peyData.status.trim()) ||
        (typeof peyData?.data?.status === 'string' && peyData.data.status.trim()) ||
        'PENDING';

      let qrImage: string | null = null;
      let qrString: string | null = null;
      if (paymentMethod === 'qr') {
        const candidates = [
          peyData?.qrCode,
          peyData?.image,
          peyData?.qrImage,
          peyData?.data?.qrCode,
          peyData?.data?.image,
          peyData?.data?.qrImage,
        ].filter((v): v is string => typeof v === 'string' && v.trim().length > 0);

        const qrStrCandidate = [
          peyData?.qrString,
          peyData?.data?.qrString,
          peyData?.cadenaCodi,
          peyData?.qr,
        ].find((v): v is string => typeof v === 'string' && v.trim().length > 0);

        qrString = qrStrCandidate ? qrStrCandidate.trim() : null;

        for (const raw of candidates) {
          const val = raw.trim();
          if (val.startsWith('data:image/') || val.startsWith('https://') || val.startsWith('http://')) {
            qrImage = val;
            break;
          }
          if (/^[A-Za-z0-9+/=]{64,}$/.test(val) && !val.startsWith('{')) {
            qrImage = `data:image/png;base64,${val}`;
            break;
          }
          qrString = val;
          qrImage = await QRCode.toDataURL(val, {
            width: 320,
            margin: 2,
            color: { dark: '#1C1917', light: '#FFFFFF' },
          });
          break;
        }

        if (!qrImage && qrString) {
          qrImage = await QRCode.toDataURL(qrString, {
            width: 320,
            margin: 2,
            color: { dark: '#1C1917', light: '#FFFFFF' },
          });
        }

        if (!qrImage) {
          return res.status(502).json({
            error: 'Pey generó la transacción pero no devolvió el código QR CoDi.',
            details: peyData,
          });
        }
      }

      const record: PaymentRecord = {
        folio,
        phoneNumber: phoneNumber || 'QR_CODI',
        amount: PROTOTYPE_ACTIVATION_AMOUNT_MXN,
        status: PAID_STATUS_SET.has(status.toUpperCase()) ? 'PAID' : 'PENDING',
        transactionId,
        mode: 'live',
        paidAt: PAID_STATUS_SET.has(status.toUpperCase()) ? Date.now() : null,
      };
      paymentStore.set(folio, record);

      return res.status(peyResponse.status === 201 ? 201 : 200).json({
        ok: true,
        method: paymentMethod,
        folio: record.folio,
        amount: PROTOTYPE_ACTIVATION_AMOUNT_MXN,
        transactionId,
        status,
        qrImage,
        qrString,
        pey: peyData,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return res.status(502).json({
        error: `Error de conexión con la API de Pey: ${message}`,
      });
    }
  });

  // --------------------------------------------------------------------------
  // 4. CONSULTA REAL DE ESTATUS DE PAGO CODI EN PEY (/api/check-payment)
  // --------------------------------------------------------------------------
  const handleCheckPayment = async (req: Request, res: Response) => {
    const peyApiKey = process.env.PEY_API_KEY
      ?.trim()
      .replace(/^["']|["']$/g, '')
      .replace(/^Bearer\s+/i, '')
      .trim();
    if (!peyApiKey) {
      return res.status(503).json({
        error: 'PEY_API_KEY no está configurada en las variables de entorno del servidor.',
      });
    }

    const rawTxId =
      req.method === 'GET'
        ? req.query?.transactionId ?? req.query?.id
        : req.body?.transactionId ?? req.body?.id;
    const transactionId = sanitizeText(rawTxId, 80);

    if (!/^[A-Za-z0-9_-]{4,80}$/.test(transactionId)) {
      return res.status(400).json({
        error: 'Se requiere un ID de transacción válido para consultar en Pey.',
      });
    }

    const rawFolio =
      req.method === 'GET' ? req.query?.folio : req.body?.folio;
    const requestFolio = sanitizeText(rawFolio, 32).toUpperCase();

    try {
      const peyResponse = await fetch(
        `${PEY_TRANSACTION_BASE_URL}/${encodeURIComponent(transactionId)}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${peyApiKey}`,
            Accept: 'application/json',
          },
          signal: AbortSignal.timeout(12000),
        },
      );

      const rawText = await peyResponse.text();
      let peyData: Record<string, any> = {};
      try {
        peyData = rawText ? (JSON.parse(rawText) as Record<string, any>) : {};
      } catch {
        peyData = {};
      }

      if (!peyResponse.ok) {
        const exactMessage = extractPeyError(peyData, rawText, peyResponse.status);
        return res.status(peyResponse.status).json({
          error: exactMessage,
          statusCode: peyResponse.status,
          details: peyData,
        });
      }

      const rawStatus =
        (typeof peyData?.status === 'string' && peyData.status.trim()) ||
        (typeof peyData?.data?.status === 'string' && peyData.data.status.trim()) ||
        (typeof peyData?.state === 'string' && peyData.state.trim()) ||
        (peyData?.datePaid || peyData?.paidAt ? 'PAID' : 'PENDING');

      const normalizedStatus = rawStatus.toUpperCase();
      const isPaid =
        PAID_STATUS_SET.has(normalizedStatus) ||
        Boolean(peyData?.datePaid || peyData?.data?.datePaid);

      const resolvedFolio =
        sanitizeText(peyData?.metadata?.externalMetadata?.folio, 32).toUpperCase() ||
        sanitizeText(peyData?.metadata?.folio, 32).toUpperCase() ||
        (/^[A-Z0-9-]{4,32}$/.test(requestFolio) ? requestFolio : '');

      if (isPaid && resolvedFolio) {
        const existing = paymentStore.get(resolvedFolio);
        paymentStore.set(resolvedFolio, {
          folio: resolvedFolio,
          phoneNumber: existing?.phoneNumber || '',
          amount: PROTOTYPE_ACTIVATION_AMOUNT_MXN,
          status: 'PAID',
          transactionId,
          mode: 'live',
          paidAt: Date.now(),
        });
      }

      return res.json({
        ok: true,
        transactionId,
        status: rawStatus,
        normalizedStatus,
        isPaid,
        folio: resolvedFolio || undefined,
        paidAt: peyData?.datePaid ?? peyData?.paidAt ?? null,
        pey: peyData,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return res.status(502).json({
        error: `Error al consultar el estatus en Pey: ${message}`,
      });
    }
  };

  app.get('/api/check-payment', handleCheckPayment);
  app.post('/api/check-payment', handleCheckPayment);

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
    if (eventType === 'codi.pn.payment_received' || eventType === 'codi.qr.payment_received') {
      const metadata = req.body?.metadata;
      const conceptMatch =
        typeof req.body?.concept === 'string'
          ? req.body.concept.match(/CHM-[A-Z0-9-]+/i)?.[0]
          : undefined;
      const folio = (
        sanitizeText(metadata?.externalMetadata?.folio, 32) ||
        sanitizeText(metadata?.folio, 32) ||
        sanitizeText(conceptMatch, 32)
      ).toUpperCase();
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
