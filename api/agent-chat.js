import { GoogleGenAI, ThinkingLevel } from '@google/genai';

global.paidFolios = global.paidFolios || new Map();
global.quoteStore = global.quoteStore || new Map();
global.agentUsageStore = global.agentUsageStore || new Map();

const MAX_DEMO_AGENT_MESSAGES = 10;
const PEY_TRANSACTION_BASE_URL = 'https://api.pey.mx/transaction';
const PAID_STATUS_SET = new Set([
  'PAID',
  'PAGADO',
  'LIQUIDADO',
  'LIQUIDATED',
  'SETTLED',
  'COMPLETED',
  'APPROVED',
]);

function sanitizeText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function verifyPeyTransactionPaid(transactionId, folio) {
  const peyApiKey = process.env.PEY_API_KEY
    ?.trim()
    .replace(/^["']|["']$/g, '')
    .replace(/^Bearer\s+/i, '')
    .trim();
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
    const data = await res.json().catch(() => ({}));
    const rawStatus =
      (typeof data?.status === 'string' && data.status.trim()) ||
      (typeof data?.data?.status === 'string' && data.data.status.trim()) ||
      (typeof data?.state === 'string' && data.state.trim()) ||
      '';
    const isPaid =
      PAID_STATUS_SET.has(rawStatus.toUpperCase()) ||
      Boolean(data?.datePaid || data?.data?.datePaid);
    if (isPaid) {
      global.paidFolios.set(folio, {
        folio,
        status: 'PAID',
        transactionId,
        paidAt: data?.datePaid || data?.paidAt || new Date().toISOString(),
      });
    }
    return isPaid;
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return res.status(503).json({
      error: 'Falta configurar GEMINI_API_KEY en las variables de entorno.',
    });
  }

  try {
    const folio = sanitizeText(req.body?.folio, 32).toUpperCase();
    const message = sanitizeText(req.body?.message, 600);
    const transactionId = sanitizeText(req.body?.transactionId, 80);
    if (!folio || !message) {
      return res.status(400).json({ error: 'Falta el folio o el mensaje.' });
    }

    let payment = global.paidFolios.get(folio);
    if (!payment || payment.status !== 'PAID') {
      const verifiedLive = transactionId
        ? await verifyPeyTransactionPaid(transactionId, folio)
        : false;
      if (!verifiedLive) {
        return res.status(403).json({
          error: 'Activa tu prototipo vía CoDi para probar el agente de IA en vivo.',
        });
      }
      payment = global.paidFolios.get(folio);
    }

    const usedCount = global.agentUsageStore.get(folio) ?? 0;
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

    const quoteRecord = global.quoteStore.get(folio);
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
      .map((item) => {
        const role = item?.role === 'assistant' ? 'Asistente' : 'Cliente';
        const text = sanitizeText(item?.text, 400);
        return text ? `${role}: ${text}` : '';
      })
      .filter(Boolean)
      .join('\n');

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
        timeout: 15000,
      },
    });

    const contents = historyLines
      ? `Conversación previa:\n${historyLines}\n\nCliente: ${message}`
      : `Cliente: ${message}`;

    let response;
    try {
      response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        },
      });
    } catch (firstErr) {
      const msg = firstErr instanceof Error ? firstErr.message : String(firstErr);
      if (/\b(400|403)\b|API_KEY_INVALID|PERMISSION_DENIED/i.test(msg)) {
        throw firstErr;
      }
      response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
    }

    const nextCount = usedCount + 1;
    global.agentUsageStore.set(folio, nextCount);

    return res.status(200).json({
      reply:
        response.text?.trim() ||
        'Con gusto te ayudo. Puedes continuar con tu reserva o pago directo vía CoDi.',
      usedMessages: nextCount,
      remainingMessages: Math.max(0, MAX_DEMO_AGENT_MESSAGES - nextCount),
      limit: MAX_DEMO_AGENT_MESSAGES,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Vercel agent-chat error]:', message);
    return res.status(500).json({
      error: 'No se pudo completar la solicitud con Gemini en este momento.',
    });
  }
}
