import { GoogleGenAI, ThinkingLevel } from '@google/genai';

function sanitizeText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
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
      .map((item) => {
        const role = item?.role === 'assistant' ? 'Lexy_IA' : 'Visitante';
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
      ? `Conversación previa:\n${historyLines}\n\nVisitante: ${message}`
      : `Visitante: ${message}`;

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

    return res.status(200).json({
      reply:
        response.text?.trim() ||
        'Con gusto te ayudo con información de Chamania Studio. Puedes escribirnos a alexandra.soto.sto@gmail.com o iniciar tu cotización en la sección principal.',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Vercel chamania-concierge error]:', message);
    return res.status(500).json({
      error: 'No se pudo completar la solicitud con Gemini en este momento.',
    });
  }
}
