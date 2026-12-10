import crypto from 'node:crypto';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

global.quoteStore = global.quoteStore || new Map();

function sanitizeHexColor(value, fallback) {
  if (typeof value === 'string' && /^#[0-9A-Fa-f]{6}$/.test(value.trim())) {
    return value.trim();
  }
  return fallback;
}

function sanitizeText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function parseGeminiJson(rawText) {
  const cleaned = (rawText ?? '{}')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned || '{}');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return res.status(503).json({
      error: 'Falta configurar GEMINI_API_KEY en las variables de entorno para generar propuestas con Lexy_IA.',
    });
  }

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

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    const folio = `CHM-2026-${suffix}`;

    const prompt = `Eres Lexy_IA, arquitecta de soluciones B2B de Chamania Studio (ingeniería de portales web, apps Android/PWA, agentes de IA y cobros CoDi sin comisiones en México).

Catálogo oficial de referencia Chamania Studio:
- "Landing & Cobro CoDi": Desde $8,500 MXN (sitio web responsivo, catálogo de servicios y cobros CoDi vía Pey).
- "PWA + Agente de IA": Desde $24,500 MXN (app web instalable, agente de IA entrenado con precios/horarios y automatización de citas/cobros).
- "App Android Nativa": Desde $32,000 MXN (empaquetado nativo listo para Google Play con arquitectura offline/local-first).
- "Complementos Modulares": Desde $5,500 MXN (integración de pasarela CoDi, agente IA o panel administrativo para sitios existentes).

Respuestas del cliente:
1. Empresa y giro: "${businessName}"
2. Problema principal a resolver/automatizar: "${mainProblem}"
3. Solución elegida: "${solutionType}"
4. Estilo visual y paleta deseada: "${visualStyle}"
5. Tono de marca y asistente: "${brandTone}"
6. Entrenamiento / prioridad operativa: "${priorityFeature}"

Genera en español ejecutivo, claro y listo para demo en vivo:
1. Propuesta Técnica y Cotización realista en MXN coherente con "${solutionType}", con arquitectura recomendada, tiempo estimado (en semanas) y resumen ejecutivo orientado a retorno de inversión.
2. Configuración completa de un micro-portal boutique personalizado para "${businessName}" con colores primaryColor y accentColor en #RRGGBB acordes a "${visualStyle}", titular editorial, propuesta de valor en heroSubheadline, 3 elementos de navegación, 3 tarjetas de servicios/productos con precio en MXN (priceMxn), botón CTA principal, concepto de cobro vía CoDi (codiServiceLabel y codiSampleAmountMxn), métrica clave, y datos reales de horario (scheduleText), ubicación/cobertura (locationText) y contacto directo (contactText) sin inventar teléfonos ni direcciones ficticias.
3. Configuración del Agente de IA entrenado con el tono "${brandTone}" y los datos "${priorityFeature}". Incluye 3 preguntas sugeridas relevantes.`;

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
                navItems: { type: Type.ARRAY, items: { type: Type.STRING } },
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
                suggestedQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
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

    const parsed = parseGeminiJson(response.text);
    const record = {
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
        totalInvestmentMxn: sanitizeText(parsed.totalInvestmentMxn, 60) || '$19,500 MXN',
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
          ? parsed.mockup.navItems.slice(0, 3).map((item) => sanitizeText(item, 24)).filter(Boolean)
          : ['Inicio', 'Servicios', 'Contacto'],
        features: Array.isArray(parsed.mockup?.features)
          ? parsed.mockup.features.slice(0, 3).map((f, idx) => ({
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
          'Confirmación directa vía WhatsApp y pagos CoDi sin comisiones',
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
              .map((q) => sanitizeText(q, 90))
              .filter(Boolean)
          : ['¿Qué servicios manejan?', '¿Puedo pagar vía CoDi?', '¿Cómo agendo?'],
      },
      createdAt: Date.now(),
    };

    global.quoteStore.set(folio, record);
    return res.status(200).json(record);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Vercel generate-quote error]:', message);
    return res.status(500).json({
      error: 'No se pudo completar la solicitud con Gemini en este momento.',
    });
  }
}
