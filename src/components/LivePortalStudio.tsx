import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Send,
  ShieldCheck,
  Loader2,
  Bot,
  RotateCcw,
  ArrowRight,
  Share2,
  Download,
  ExternalLink,
  Copy,
  MessageCircle,
  QrCode,
  Smartphone,
  ChevronDown,
  ChevronUp,
  FileText,
} from 'lucide-react';
import {
  buildChamaniaWhatsappUrl,
  INDUSTRY_PRESETS,
  type IndustryPreset,
} from '../config/contact';
import {
  encodePortalConfigToQuery,
  generateStandalonePortalHtml,
  getCompanyInitials,
  resolveBoutiqueAtmosphere,
  resolveFeaturePrice,
  type PortalFeatureItem,
  type SharedPortalConfig,
} from '../utils/portalExport';
import { detectBusinessNiche, getNicheDisplayLabel } from '../utils/nicheSvg';
import { NicheIllustration } from './NicheIllustration';

interface QuotePayload {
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
    features: PortalFeatureItem[];
    ctaLabel: string;
    codiServiceLabel: string;
    codiSampleAmountMxn: string;
    statLabel: string;
    statValue: string;
    scheduleText?: string;
    locationText?: string;
    contactText?: string;
  };
  agentPersona: {
    agentName: string;
    greeting: string;
    roleInstruction: string;
    suggestedQuestions: string[];
  };
}

interface InterviewMessage {
  id: string;
  sender: 'lexy' | 'user';
  text: string;
}

interface AgentChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
}

const MAX_DEMO_AGENT_MESSAGES = 10;

interface QuestionChoice {
  value: string;
  label: string;
  description: string;
  swatches?: [string, string, string];
}

interface QuestionSpec {
  prompt: string;
  placeholder: string;
  helperLabel?: string;
  choices: QuestionChoice[];
}

const BASE_QUESTIONS: QuestionSpec[] = [
  {
    prompt: '1. ¿Cuál es el nombre y giro de tu empresa o negocio?',
    placeholder: 'Ej. Clínica Dental Aurora · Odontología integral',
    choices: [],
  },
  {
    prompt: '2. ¿Cuál es el problema principal que buscas resolver o automatizar?',
    placeholder: 'Ej. Confirmar citas y recibir anticipos sin perder clientes en WhatsApp',
    choices: [],
  },
  {
    prompt: '3. ¿Qué tipo de solución prefieres construir?',
    placeholder: 'Elige una opción arriba o descríbela con tus palabras...',
    helperLabel: 'Menú rápido de soluciones (elige la que mejor se adapte a tu negocio):',
    choices: [
      {
        value: 'Landing & Cobro CoDi',
        label: 'Landing & Cobro CoDi',
        description:
          'Página web clara con tus servicios y botón directo para recibir pagos al instante con CoDi.',
      },
      {
        value: 'PWA + Agente de IA',
        label: 'PWA + Agente de IA',
        description:
          'Portal instalable en el celular con asistente virtual entrenado que responde dudas y agenda 24/7.',
      },
      {
        value: 'App Android Nativa',
        label: 'App Android Nativa',
        description:
          'Aplicación lista para Google Play Store diseñada para funcionar fluida e incluso sin internet.',
      },
      {
        value: 'Complemento',
        label: 'Complemento Modular',
        description:
          'Añade cobros CoDi o un asistente de IA a un sitio web que ya tienes funcionando.',
      },
    ],
  },
  {
    prompt: '4. ¿Qué estilo visual y paleta de colores prefieres para tu marca?',
    placeholder: 'Elige una paleta visual arriba o escribe tus colores preferidos...',
    helperLabel: 'Guía visual de estilo y colores (haz clic para elegir):',
    choices: [
      {
        value: 'Ejecutivo oscuro y dorado',
        label: 'Obsidiana & Oro Antiguo',
        description: 'Elegante y sobrio. Ideal para despachos, consultorías y marcas premium.',
        swatches: ['#0D0C10', '#15141B', '#C5A059'],
      },
      {
        value: 'Claro luminoso y turquesa',
        label: 'Marfil Claro & Turquesa Jade',
        description: 'Fresco, sereno y confiable. Perfecto para clínicas, salud y bienestar.',
        swatches: ['#FAF8F3', '#1A756D', '#48CFCB'],
      },
      {
        value: 'Minimalista corporativo azul y pizarra',
        label: 'Minimalista Corporativo',
        description: 'Ordenado y profesional. Transmite confianza para servicios B2B y tecnología.',
        swatches: ['#F8FAFC', '#1E293B', '#3B82F6'],
      },
      {
        value: 'Cálido artesanal en crema, cacao y arena',
        label: 'Cálido Artesanal & Tierra',
        description: 'Cercano y acogedor. Ideal para cafeterías, panaderías y comercio local.',
        swatches: ['#FBF7F0', '#4A3428', '#D4A373'],
      },
    ],
  },
  {
    prompt: '5. ¿Qué tono de comunicación debe usar tu marca y asistente?',
    placeholder: 'Elige un estilo de trato o escribe cómo hablas con tus clientes...',
    helperLabel: 'Personalidad de comunicación con tus clientes:',
    choices: [
      {
        value: 'Ejecutivo y directo',
        label: 'Ejecutivo y directo',
        description: 'Respuestas claras, formales y al punto, enfocadas en resultados.',
      },
      {
        value: 'Cercano y amable',
        label: 'Cercano y amable',
        description: 'Trato cálido y cotidiano que genera confianza desde el primer mensaje.',
      },
      {
        value: 'Clínico y empático',
        label: 'Clínico y empático',
        description: 'Tono tranquilo, cuidadoso y respetuoso para pacientes o bienestar.',
      },
    ],
  },
];

function isAiAgentSelected(solutionAnswer: string): boolean {
  return /pwa\s*\+\s*agente|agente\s*de\s*ia/i.test(solutionAnswer);
}

function getQuestionForStep(step: number, currentAnswers: string[]): QuestionSpec {
  if (step < 5) {
    return BASE_QUESTIONS[step] ?? BASE_QUESTIONS[0];
  }
  if (isAiAgentSelected(currentAnswers[2] || '')) {
    return {
      prompt:
        '6. Comparte tus horarios, servicios con precios y 2 preguntas frecuentes para entrenar ahora mismo el cerebro de tu Agente de IA.',
      placeholder:
        'Ej. Lun-Sáb 9:00 a 19:00. Valoración $450 MXN, Limpieza $850 MXN. FAQ: ¿Aceptan CoDi? Sí. ¿Requiere cita? Sí.',
      choices: [],
    };
  }
  return {
    prompt: '6. ¿Cuál es tu funcionalidad clave prioritaria?',
    placeholder: 'Elige una prioridad arriba o escríbela...',
    helperLabel: 'Función principal con la que arrancará tu portal:',
    choices: [
      {
        value: 'Cobros CoDi',
        label: 'Cobros directos con CoDi',
        description: 'Recibe pagos directos en tu cuenta bancaria al instante desde tu portal.',
      },
      {
        value: 'Catálogo',
        label: 'Catálogo de productos o servicios',
        description: 'Muestra precios, fotos y descripciones ordenadas para vender más fácil.',
      },
      {
        value: 'Agenda',
        label: 'Agenda y reserva de citas',
        description: 'Permite que tus clientes aparten horario y confirmen su cita en línea.',
      },
    ],
  };
}

function buildWhatsappHandoffUrl(quote: QuotePayload): string {
  const message = [
    'Hola Chamania Studio, quiero solicitar el arranque formal de mi proyecto.',
    `• Folio: ${quote.folio}`,
    `• Empresa: ${quote.businessName}`,
    `• Paquete elegido: ${quote.solutionType}`,
    `• Inversión estimada: ${quote.quote.totalInvestmentMxn}`,
  ].join('\n');
  return buildChamaniaWhatsappUrl(message);
}

export function LivePortalStudio() {
  const [stepIndex, setStepIndex] = useState(0); // 0..5 for 6 questions, 6 = completed
  const [answers, setAnswers] = useState<string[]>(['', '', '', '', '', '']);
  const [answerInput, setAnswerInput] = useState('');
  const [messages, setMessages] = useState<InterviewMessage[]>([
    {
      id: 'q-0',
      sender: 'lexy',
      text: `Hola, soy Lexy_IA de Chamania. Responderemos unas preguntas breves para diseñar tu portal y asistente. ${BASE_QUESTIONS[0].prompt}`,
    },
  ]);

  const [generatingQuote, setGeneratingQuote] = useState(false);
  const [quoteError, setQuoteError] = useState('');
  const [quoteData, setQuoteData] = useState<QuotePayload | null>(null);
  const [quoteExpanded, setQuoteExpanded] = useState(false);

  // CoDi Pey State
  const [codiMethod, setCodiMethod] = useState<'push' | 'qr'>('push');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [qrImage, setQrImage] = useState<string | null>(null);
  const [codiError, setCodiError] = useState('');
  const [submittingCharge, setSubmittingCharge] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'IDLE' | 'PENDING' | 'PAID'>('IDLE');
  const [transactionId, setTransactionId] = useState<string | null>(null);

  // Delivery Studio State
  const [activeLabTab, setActiveLabTab] = useState<'mockup' | 'agent'>('mockup');
  const [sharedUrl, setSharedUrl] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const [fullScreenBlobUrl, setFullScreenBlobUrl] = useState<string | null>(null);
  const [popupBlockedNotice, setPopupBlockedNotice] = useState(false);

  // Agent Chat State (Strictly capped at 10 demo messages per folio)
  const [agentMessages, setAgentMessages] = useState<AgentChatMessage[]>([]);
  const [agentInput, setAgentInput] = useState('');
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentError, setAgentError] = useState('');
  const [remainingAgentMessages, setRemainingAgentMessages] = useState(MAX_DEMO_AGENT_MESSAGES);

  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const agentContainerRef = useRef<HTMLDivElement | null>(null);
  const activeBlobUrlRef = useRef<string | null>(null);
  const quoteAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      if (activeBlobUrlRef.current) {
        URL.revokeObjectURL(activeBlobUrlRef.current);
        activeBlobUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, generatingQuote]);

  useEffect(() => {
    if (agentContainerRef.current) {
      agentContainerRef.current.scrollTop = agentContainerRef.current.scrollHeight;
    }
  }, [agentMessages, agentLoading]);

  // 3-second polling to GET /api/check-payment?transactionId=...
  useEffect(() => {
    if (paymentStatus !== 'PENDING' || !transactionId || !quoteData?.folio) return;

    const folio = quoteData.folio;
    const currentTxId = transactionId;
    let active = true;

    const paidStatuses = new Set([
      'PAID',
      'PAGADO',
      'LIQUIDADO',
      'LIQUIDATED',
      'SETTLED',
      'COMPLETED',
      'APPROVED',
    ]);
    const terminalErrorStatuses = new Set([
      'FAILED',
      'EXPIRED',
      'CANCELLED',
      'CANCELED',
      'REJECTED',
      'RECHAZADO',
      'EXPIRADO',
      'CANCELADO',
    ]);

    const checkStatus = async () => {
      try {
        const res = await fetch(
          `/api/check-payment?transactionId=${encodeURIComponent(currentTxId)}&folio=${encodeURIComponent(folio)}`,
        );
        const rawText = await res.text();
        let data: {
          status?: string;
          normalizedStatus?: string;
          isPaid?: boolean;
          transactionId?: string | null;
          error?: string;
          message?: string;
        } = {};
        try {
          data = rawText ? (JSON.parse(rawText) as typeof data) : {};
        } catch {
          data = {};
        }

        if (!active) return;

        if (!res.ok) {
          const exactErr =
            data.error ||
            data.message ||
            rawText ||
            `Error HTTP ${res.status} al consultar el estatus en Pey.`;
          setCodiError(exactErr);
          return;
        }

        const statusUpper = String(data.normalizedStatus || data.status || '').toUpperCase();
        if (data.isPaid || paidStatuses.has(statusUpper)) {
          setCodiError('');
          setTransactionId(data.transactionId ?? currentTxId);
          setPaymentStatus('PAID');
          setRemainingAgentMessages(MAX_DEMO_AGENT_MESSAGES);
          setAgentMessages([
            {
              id: 'agent-init',
              role: 'assistant',
              text: quoteData.agentPersona.greeting,
            },
          ]);
          return;
        }

        if (terminalErrorStatuses.has(statusUpper)) {
          setCodiError(`El cobro CoDi terminó con estatus: ${data.status || statusUpper}.`);
          setPaymentStatus('IDLE');
        }
      } catch (err) {
        if (active) {
          const msg = err instanceof Error ? err.message : 'Error de red consultando Pey.';
          setCodiError(msg);
        }
      }
    };

    const intervalId = window.setInterval(checkStatus, 3000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [paymentStatus, transactionId, quoteData]);

  const resetStudio = () => {
    setStepIndex(0);
    setAnswers(['', '', '', '', '', '']);
    setAnswerInput('');
    setMessages([
      {
        id: 'q-0',
        sender: 'lexy',
        text: `Hola, soy Lexy_IA de Chamania. Responderemos unas preguntas breves para diseñar tu portal y asistente. ${BASE_QUESTIONS[0].prompt}`,
      },
    ]);
    if (quoteAbortRef.current) {
      quoteAbortRef.current.abort();
      quoteAbortRef.current = null;
    }
    setGeneratingQuote(false);
    setQuoteError('');
    setQuoteData(null);
    setQuoteExpanded(false);
    setPhoneNumber('');
    setQrImage(null);
    setCodiError('');
    setSubmittingCharge(false);
    setPaymentStatus('IDLE');
    setTransactionId(null);
    setActiveLabTab('mockup');
    setSharedUrl(null);
    setCopiedShare(false);
    if (activeBlobUrlRef.current) {
      URL.revokeObjectURL(activeBlobUrlRef.current);
      activeBlobUrlRef.current = null;
    }
    setFullScreenBlobUrl(null);
    setPopupBlockedNotice(false);
    setAgentMessages([]);
    setAgentInput('');
    setAgentError('');
    setRemainingAgentMessages(MAX_DEMO_AGENT_MESSAGES);
  };

  const cancelQuoteRequest = () => {
    if (quoteAbortRef.current) {
      quoteAbortRef.current.abort('manual');
      quoteAbortRef.current = null;
    }
    setGeneratingQuote(false);
    setQuoteError('Se detuvo la espera. Tus respuestas siguen guardadas; intenta de nuevo cuando tu conexión esté estable.');
  };

  const requestQuote = async (finalAnswers: string[]) => {
    if (quoteAbortRef.current) {
      quoteAbortRef.current.abort('superseded');
    }
    const controller = new AbortController();
    quoteAbortRef.current = controller;

    setGeneratingQuote(true);
    setQuoteError('');

    const timeoutId = window.setTimeout(() => {
      controller.abort('timeout');
    }, 35000);

    try {
      const response = await fetch('/api/generate-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          businessName: finalAnswers[0],
          mainProblem: finalAnswers[1],
          solutionType: finalAnswers[2],
          visualStyle: finalAnswers[3],
          brandTone: finalAnswers[4],
          priorityFeature: finalAnswers[5],
        }),
      });

      const rawText = await response.text();
      let payload: Partial<QuotePayload> & { error?: string } = {};
      try {
        payload = JSON.parse(rawText) as Partial<QuotePayload> & { error?: string };
      } catch {
        payload = {};
      }

      if (!response.ok || !payload.folio || !payload.quote || !payload.mockup || !payload.agentPersona) {
        setQuoteError(
          payload.error ||
            (response.status === 504
              ? 'El servidor tardó demasiado en responder (504). Presiona Reintentar.'
              : 'No se pudo generar la propuesta técnica en este momento.'),
        );
        return;
      }

      setQuoteData(payload as QuotePayload);
    } catch (err) {
      if (controller.signal.aborted) {
        if (controller.signal.reason === 'timeout') {
          setQuoteError(
            'La conexión tardó demasiado o se interrumpió el Wi-Fi. Tus respuestas siguen guardadas; presiona Reintentar.',
          );
        }
      } else {
        const msg = err instanceof Error ? err.message : '';
        setQuoteError(
          msg
            ? `Error de conexión al generar la propuesta (${msg}). Intenta nuevamente.`
            : 'Error de conexión al generar la propuesta. Intenta nuevamente.',
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (quoteAbortRef.current === controller) {
        quoteAbortRef.current = null;
        setGeneratingQuote(false);
      }
    }
  };

  const handleIndustryPreset = (preset: IndustryPreset) => {
    if (generatingQuote) return;

    const presetAnswers = [
      preset.businessName,
      preset.mainProblem,
      preset.solutionType,
      preset.visualStyle,
      preset.brandTone,
      preset.priorityFeature,
    ];

    setAnswers(presetAnswers);
    setStepIndex(6);
    setQuoteData(null);
    setQuoteExpanded(false);
    setPaymentStatus('IDLE');
    setTransactionId(null);
    setQrImage(null);
    setSharedUrl(null);
    setCodiError('');
    setRemainingAgentMessages(MAX_DEMO_AGENT_MESSAGES);
    setAgentMessages([]);
    setAgentError('');

    const q5Spec = getQuestionForStep(5, presetAnswers);
    const presetMessages: InterviewMessage[] = [
      { id: 'pq-0', sender: 'lexy', text: BASE_QUESTIONS[0].prompt },
      { id: 'pa-0', sender: 'user', text: preset.businessName },
      { id: 'pq-1', sender: 'lexy', text: BASE_QUESTIONS[1].prompt },
      { id: 'pa-1', sender: 'user', text: preset.mainProblem },
      { id: 'pq-2', sender: 'lexy', text: BASE_QUESTIONS[2].prompt },
      { id: 'pa-2', sender: 'user', text: preset.solutionType },
      { id: 'pq-3', sender: 'lexy', text: BASE_QUESTIONS[3].prompt },
      { id: 'pa-3', sender: 'user', text: preset.visualStyle },
      { id: 'pq-4', sender: 'lexy', text: BASE_QUESTIONS[4].prompt },
      { id: 'pa-4', sender: 'user', text: preset.brandTone },
      { id: 'pq-5', sender: 'lexy', text: q5Spec.prompt },
      { id: 'pa-5', sender: 'user', text: preset.priorityFeature },
      {
        id: 'pq-done',
        sender: 'lexy',
        text: `Entrevista completa para ${preset.label}. Generando propuesta técnica y arquitectura con Gemini...`,
      },
    ];

    setMessages(presetMessages);
    void requestQuote(presetAnswers);
  };

  const submitCurrentAnswer = (rawVal: string) => {
    const clean = rawVal.trim();
    if (!clean || stepIndex >= 6 || generatingQuote) return;

    const updatedAnswers = [...answers];
    updatedAnswers[stepIndex] = clean;
    setAnswers(updatedAnswers);
    setAnswerInput('');

    const nextIdx = stepIndex + 1;
    const userMsg: InterviewMessage = {
      id: `u-${stepIndex}-${Date.now()}`,
      sender: 'user',
      text: clean,
    };

    if (nextIdx < 6) {
      const nextQuestion = getQuestionForStep(nextIdx, updatedAnswers);
      setStepIndex(nextIdx);
      setMessages((prev) => [
        ...prev,
        userMsg,
        {
          id: `q-${nextIdx}`,
          sender: 'lexy',
          text: nextQuestion.prompt,
        },
      ]);
    } else {
      setStepIndex(6);
      setMessages((prev) => [
        ...prev,
        userMsg,
        {
          id: 'q-done',
          sender: 'lexy',
          text: `¡Listo! Ya capturé la esencia de ${updatedAnswers[0]}. Presiona "Enviar entrevista" para preparar tu prototipo en vivo, o "Empezar de nuevo" si quieres ajustar alguna respuesta.`,
        },
      ]);
    }
  };

  const submitCodiPayment = async (method: 'push' | 'qr') => {
    if (!quoteData || submittingCharge) return;

    const cleanPhone = phoneNumber.replace(/\D/g, '');
    if (method === 'push' && !/^\d{10}$/.test(cleanPhone)) {
      setCodiError('Ingresa un número celular válido de 10 dígitos.');
      return;
    }

    setCodiError('');
    setQrImage(null);
    setCodiMethod(method);
    setSubmittingCharge(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 20000);

    try {
      const response = await fetch('/api/create-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          paymentMethod: method,
          ...(method === 'push' ? { phoneNumber: cleanPhone } : {}),
          amount: 1,
          folio: quoteData.folio,
        }),
      });

      const rawText = await response.text();
      let data: {
        error?: string;
        message?: string;
        transactionId?: string | null;
        status?: string;
        qrImage?: string | null;
      } = {};
      try {
        data = rawText ? (JSON.parse(rawText) as typeof data) : {};
      } catch {
        data = {};
      }

      if ((response.status !== 200 && response.status !== 201) || !data.transactionId) {
        const exactError =
          data.error ||
          data.message ||
          rawText ||
          `Error HTTP ${response.status} al crear el cobro CoDi en Pey.`;
        setCodiError(exactError);
        return;
      }

      if (method === 'qr') {
        setQrImage(data.qrImage || null);
      }
      setTransactionId(data.transactionId);
      const statusUpper = String(data.status || '').toUpperCase();
      if (
        ['PAID', 'PAGADO', 'LIQUIDADO', 'LIQUIDATED', 'SETTLED', 'COMPLETED', 'APPROVED'].includes(
          statusUpper,
        )
      ) {
        setPaymentStatus('PAID');
        setRemainingAgentMessages(MAX_DEMO_AGENT_MESSAGES);
        setAgentMessages([
          {
            id: 'agent-init',
            role: 'assistant',
            text: quoteData.agentPersona.greeting,
          },
        ]);
      } else {
        setPaymentStatus('PENDING');
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setCodiError('El servidor tardó demasiado en responder al enviar el cobro a Pey. Verifica tu variable PEY_API_KEY e intenta de nuevo.');
      } else {
        const message = err instanceof Error ? err.message : 'No se pudo conectar con /api/create-payment.';
        setCodiError(message);
      }
    } finally {
      window.clearTimeout(timeoutId);
      setSubmittingCharge(false);
    }
  };

  const handlePeyCharge = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await submitCodiPayment('push');
  };

  const sendAgentMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || !quoteData || agentLoading || remainingAgentMessages <= 0) return;

    const userMsg: AgentChatMessage = {
      id: `ag-u-${Date.now()}`,
      role: 'user',
      text: clean,
    };

    const nextHistory = [...agentMessages, userMsg];
    setAgentMessages(nextHistory);
    setAgentInput('');
    setAgentError('');
    setAgentLoading(true);

    try {
      const res = await fetch('/api/agent-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          folio: quoteData.folio,
          transactionId,
          message: clean,
          businessName: quoteData.businessName,
          brandTone: quoteData.brandTone,
          priorityFeature: quoteData.priorityFeature,
          history: nextHistory.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        error?: string;
        remainingMessages?: number;
        limitReached?: boolean;
      };
      if (!res.ok) {
        if (typeof data.remainingMessages === 'number') {
          setRemainingAgentMessages(Math.max(0, data.remainingMessages));
        } else if (res.status === 429 || data.limitReached) {
          setRemainingAgentMessages(0);
        }
        setAgentError(data.error || 'No se pudo obtener respuesta del asistente.');
        return;
      }

      if (typeof data.remainingMessages === 'number') {
        setRemainingAgentMessages(Math.max(0, data.remainingMessages));
      } else {
        setRemainingAgentMessages((prev) => Math.max(0, prev - 1));
      }

      setAgentMessages((prev) => [
        ...prev,
        {
          id: `ag-a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || 'Con gusto te atiendo.',
        },
      ]);
    } catch {
      setAgentError('Error de conexión con el asistente.');
    } finally {
      setAgentLoading(false);
    }
  };

  const buildSharedConfig = (): SharedPortalConfig | null => {
    if (!quoteData) return null;
    return {
      folio: quoteData.folio,
      transactionId: transactionId ?? undefined,
      businessName: quoteData.businessName,
      solutionType: quoteData.solutionType,
      visualStyle: quoteData.visualStyle,
      priorityFeature: quoteData.priorityFeature,
      mainProblem: quoteData.mainProblem,
      mockup: quoteData.mockup,
      agentGreeting: quoteData.agentPersona.greeting,
    };
  };

  const handleSharePortal = async () => {
    const config = buildSharedConfig();
    if (!config) return;
    const encoded = encodePortalConfigToQuery(config);
    const url = `${window.location.origin}${window.location.pathname}?portal=${encoded}`;
    setSharedUrl(url);

    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 3000);
    } catch {
      setCopiedShare(false);
    }
  };

  const handleDownloadHtml = () => {
    const config = buildSharedConfig();
    if (!config) return;
    const html = generateStandalonePortalHtml(config);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const slug = config.mockup.brandTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const anchor = document.createElement('a');
    anchor.href = blobUrl;
    anchor.download = `portal-${slug || 'chamania'}.html`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
  };

  const handleOpenFullScreenPortal = () => {
    const config = buildSharedConfig();
    if (!config) return;
    if (activeBlobUrlRef.current) {
      URL.revokeObjectURL(activeBlobUrlRef.current);
      activeBlobUrlRef.current = null;
    }
    const html = generateStandalonePortalHtml(config);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    activeBlobUrlRef.current = blobUrl;
    setFullScreenBlobUrl(blobUrl);

    const openedWindow = window.open(blobUrl, '_blank', 'noopener,noreferrer');
    if (!openedWindow) {
      setPopupBlockedNotice(true);
    } else {
      setPopupBlockedNotice(false);
    }
  };

  const activeStep = paymentStatus === 'PAID' ? 3 : quoteData ? 2 : 1;

  return (
    <section
      id="pruebalo"
      className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#9A6B26] dark:text-[#C5A059]">
            Demo en Vivo · Generador Chamania
          </p>
          <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
            Crea y prueba tu portal ahora mismo
          </h2>
        </div>

        {(stepIndex > 0 || quoteData) && (
          <button
            type="button"
            onClick={resetStudio}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#C5A059]/30 px-3.5 py-2 text-xs font-medium text-[#6B6257] dark:text-[#E5C67E] transition-colors hover:border-[#C5A059] hover:text-[#1C1917] dark:hover:text-[#F5EFE6]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Empezar de nuevo</span>
          </button>
        )}
      </div>

      {/* 4-Step Indicator Strip */}
      <div className="mt-6 flex flex-col gap-1.5 border-t border-b border-[#C5A059]/20 py-3 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3 sm:gap-y-1.5 text-[#6B6257] dark:text-[#9E9689]">
        <span className={activeStep === 1 ? 'font-semibold text-[#9A6B26] dark:text-[#E5C67E]' : ''}>
          1. Entrevista con Lexy_IA
        </span>
        <span aria-hidden="true" className="hidden sm:inline text-[#C5A059]/60">·</span>
        <span className={activeStep === 2 ? 'font-semibold text-[#9A6B26] dark:text-[#E5C67E]' : ''}>
          2. Ver prototipo en vivo ($1.00 MXN)
        </span>
        <span aria-hidden="true" className="hidden sm:inline text-[#C5A059]/60">·</span>
        <span className={activeStep === 3 ? 'font-semibold text-[#9A6B26] dark:text-[#E5C67E]' : ''}>
          3. Prototipo, código HTML y cotización
        </span>
        <span aria-hidden="true" className="hidden sm:inline text-[#C5A059]/60">·</span>
        <span className={activeStep === 3 ? 'font-medium text-[#9A6B26] dark:text-[#C5A059]' : ''}>
          4. Iniciar pedido a medida
        </span>
      </div>

      {/* 4 Quick-Start Industry Buttons */}
      <div className="mt-8">
        <p className="text-xs font-normal text-[#6B6257] dark:text-[#9E9689]">
          Inicio rápido por industria (prueba con 1 clic):
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {INDUSTRY_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              disabled={generatingQuote}
              onClick={() => handleIndustryPreset(preset)}
              className="flex min-h-[46px] items-center justify-between gap-2 rounded-xl border border-[#C5A059]/25 bg-white/75 dark:bg-[#15141B]/65 px-4 py-2.5 text-left text-xs sm:text-sm font-medium text-[#1C1917] dark:text-[#F5EFE6] backdrop-blur-xs transition-colors hover:border-[#C5A059] hover:text-[#9A6B26] dark:hover:text-[#E5C67E] disabled:opacity-60"
            >
              <span className="truncate">{preset.label}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#C5A059]" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      {/* PASO 1: ENTREVISTA CON LEXY_IA */}
      <div
        id="lexy-chat-box"
        className="mt-8 scroll-mt-24 rounded-2xl border border-[#C5A059]/25 bg-white/75 dark:bg-[#15141B]/65 p-6 sm:p-8 backdrop-blur-xs"
      >
        <div className="flex items-center justify-between border-b border-[#C5A059]/20 pb-3">
          <p className="font-serif text-lg sm:text-xl font-semibold text-[#9A6B26] dark:text-[#E5C67E]">
            Lexy_IA · Consultora de Arquitectura Chamania
          </p>
          <span className="text-xs font-normal text-[#6B6257] dark:text-[#9E9689] tabular-nums">
            {stepIndex < 6 ? `Pregunta ${stepIndex + 1}` : 'Entrevista completada'}
          </span>
        </div>

        <div
          ref={chatContainerRef}
          className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#C5A059] font-medium text-[#0D0C10]'
                    : 'border border-[#C5A059]/20 bg-[#FAF8F3]/80 dark:bg-[#0D0C10]/70 text-[#1C1917] dark:text-[#F5EFE6]'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {generatingQuote && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs sm:text-sm text-[#9A6B26] dark:text-[#C5A059]">
              <div className="flex items-center gap-2.5">
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
                <span>Generando propuesta técnica, arquitectura y portal con Gemini...</span>
              </div>
              <button
                type="button"
                onClick={cancelQuoteRequest}
                className="text-xs font-medium underline underline-offset-4 text-[#6B6257] dark:text-[#A39B8E] hover:text-[#1C1917] dark:hover:text-[#F5EFE6]"
              >
                Detener espera
              </button>
            </div>
          )}
        </div>

        {stepIndex < 6 && !generatingQuote && (() => {
          const currentQuestion = getQuestionForStep(stepIndex, answers);
          return (
            <div className="mt-5 border-t border-[#C5A059]/20 pt-4">
              {currentQuestion.choices.length > 0 && (
                <div className="mb-4">
                  {currentQuestion.helperLabel && (
                    <p className="mb-2.5 text-xs font-normal text-[#6B6257] dark:text-[#9E9689]">
                      {currentQuestion.helperLabel}
                    </p>
                  )}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {currentQuestion.choices.map((choice) => (
                      <button
                        key={choice.value}
                        type="button"
                        onClick={() => submitCurrentAnswer(choice.value)}
                        className="group flex flex-col justify-between rounded-xl border border-[#C5A059]/25 bg-[#FAF8F3]/75 dark:bg-[#0D0C10]/65 p-3.5 text-left transition-colors hover:border-[#C5A059] hover:bg-white dark:hover:bg-[#1A1822] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-semibold text-[#1C1917] dark:text-[#E5C67E] group-hover:text-[#9A6B26] dark:group-hover:text-[#F5EFE6]">
                            {choice.label}
                          </span>
                          {choice.swatches ? (
                            <span
                              className="inline-flex shrink-0 items-center -space-x-1.5"
                              aria-hidden="true"
                            >
                              {choice.swatches.map((hex) => (
                                <span
                                  key={hex}
                                  className="h-5 w-5 rounded-full border border-black/15 dark:border-white/25"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </span>
                          ) : (
                            <ArrowRight
                              className="h-3.5 w-3.5 shrink-0 text-[#C5A059] opacity-70 group-hover:opacity-100"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <p className="mt-1.5 text-[11px] sm:text-xs font-normal leading-relaxed text-[#6B6257] dark:text-[#9E9689]">
                          {choice.description}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitCurrentAnswer(answerInput);
                }}
                className="flex flex-col gap-2.5 sm:flex-row"
              >
                <input
                  id="lexy-answer-input"
                  type="text"
                  value={answerInput}
                  onChange={(e) => setAnswerInput(e.target.value)}
                  placeholder={currentQuestion.placeholder}
                  className="min-h-[44px] flex-1 rounded-xl border border-[#C5A059]/25 bg-[#FAF8F3]/80 dark:bg-[#0D0C10]/70 px-4 py-2 text-sm text-[#1C1917] dark:text-[#F5EFE6] placeholder:text-[#8B847A] focus:border-[#C5A059] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#C5A059] px-6 py-2 text-sm font-semibold text-[#0D0C10] whitespace-nowrap shrink-0 transition-colors hover:bg-[#D7B673]"
                >
                  <span>Responder</span>
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          );
        })()}

        {stepIndex >= 6 && !quoteData && !generatingQuote && (
          <div className="mt-5 flex flex-col gap-3 border-t border-[#C5A059]/20 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs sm:text-sm font-normal text-[#6B6257] dark:text-[#9E9689]">
              ¿Todo listo con tus respuestas? Envíalas para preparar tu prototipo interactivo.
            </p>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={resetStudio}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#C5A059]/35 bg-transparent px-5 py-2 text-sm font-medium text-[#6B6257] dark:text-[#E5C67E] whitespace-nowrap transition-colors hover:border-[#C5A059] hover:text-[#1C1917] dark:hover:text-[#F5EFE6]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Empezar de nuevo</span>
              </button>
              <button
                type="button"
                onClick={() => void requestQuote(answers)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#C5A059] px-6 py-2 text-sm font-semibold text-[#0D0C10] whitespace-nowrap transition-colors hover:bg-[#D7B673]"
              >
                <span>Enviar entrevista</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {quoteError && (
          <div
            role="alert"
            className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#C5A059]/45 bg-[#FAF8F3] dark:bg-[#161D22] p-4 text-sm"
          >
            <p className="text-[#9A6B26] dark:text-[#E5C67E]">{quoteError}</p>
            <button
              type="button"
              onClick={() => void requestQuote(answers)}
              className="min-h-[44px] rounded-md bg-[#C5A059] px-4 py-2 text-xs font-semibold text-[#0D0C10]"
            >
              Reintentar
            </button>
          </div>
        )}
      </div>

      {/* PASO 2 (AHORA PRIMERO TRAS ENVIAR LA ENTREVISTA): VER PROTOTIPO EN VIVO ($1.00 MXN VÍA PEY) */}
      {quoteData && paymentStatus !== 'PAID' && (
        <div className="mt-8 rounded-2xl border border-[#C5A059]/35 bg-white/75 dark:bg-[#15141B]/65 p-6 sm:p-8 lg:p-10 backdrop-blur-xs">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-left text-[#9A6B26] dark:text-[#C5A059]">
                Paso 2 · Ver tu Prototipo en Vivo
              </p>
              <h3 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-left text-[#1C1917] dark:text-[#F5EFE6]">
                Mira y descarga el prototipo de {quoteData.businessName} ($1.00 MXN)
              </h3>
              <p className="mt-2.5 text-xs sm:text-sm font-normal leading-relaxed text-left text-[#6B6257] dark:text-[#A39B8E]">
                Activa tu prototipo por $1.00 MXN vía CoDi (notificación celular o QR) para abrir tu portal interactivo, descargar el código HTML listo, probar tu agente de IA y consultar tu cotización personalizada con Chamania.
              </p>
            </div>

            <div className="lg:col-span-6">
              {paymentStatus === 'IDLE' ? (
                <div>
                  <div className="mb-4 inline-flex w-full sm:w-auto rounded-xl border border-[#C5A059]/25 bg-[#FAF8F3]/80 dark:bg-[#0D0C10]/70 p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setCodiMethod('push');
                        setCodiError('');
                      }}
                      className={`min-h-[40px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                        codiMethod === 'push'
                          ? 'bg-[#C5A059] text-[#0D0C10] font-semibold'
                          : 'text-[#6B6257] dark:text-[#9E9689] hover:text-[#1C1917] dark:hover:text-[#F5EFE6]'
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Notificación celular</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCodiMethod('qr');
                        setCodiError('');
                      }}
                      className={`min-h-[40px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                        codiMethod === 'qr'
                          ? 'bg-[#C5A059] text-[#0D0C10] font-semibold'
                          : 'text-[#6B6257] dark:text-[#9E9689] hover:text-[#1C1917] dark:hover:text-[#F5EFE6]'
                      }`}
                    >
                      <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Código QR CoDi</span>
                    </button>
                  </div>

                  {codiMethod === 'push' ? (
                    <form
                      onSubmit={handlePeyCharge}
                      className="flex flex-col gap-4 sm:flex-row sm:items-end"
                    >
                      <div className="flex-1">
                        <label
                          htmlFor="inline-codi-phone"
                          className="block text-xs font-medium text-left text-[#5A5247] dark:text-[#D8D1C7]"
                        >
                          Número celular a 10 dígitos
                        </label>
                        <input
                          id="inline-codi-phone"
                          type="tel"
                          inputMode="numeric"
                          autoComplete="tel-national"
                          maxLength={10}
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                          placeholder="Ej. 5512345678"
                          className="mt-2 min-h-[46px] w-full rounded-xl border border-[#C5A059]/30 bg-[#FAF8F3]/80 dark:bg-[#0D0C10]/70 px-4 py-2 font-mono text-base text-[#1C1917] dark:text-[#F5EFE6] tabular-nums placeholder:font-sans placeholder:text-sm placeholder:text-[#8B847A] focus:border-[#C5A059] focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submittingCharge}
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#C5A059] px-6 py-2.5 text-sm font-semibold text-[#0D0C10] whitespace-nowrap shrink-0 transition-colors hover:bg-[#D7B673] disabled:opacity-60"
                      >
                        {submittingCharge ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            <span>Enviando solicitud...</span>
                          </>
                        ) : (
                          <>
                            <span>Enviar cobro CoDi</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </>
                        )}
                      </button>
                    </form>
                  ) : (
                    <div className="flex flex-col gap-3 rounded-xl border border-[#C5A059]/25 bg-[#FAF8F3]/70 dark:bg-[#0D0C10]/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs leading-relaxed text-[#6B6257] dark:text-[#A39B8E]">
                        Genera un QR de $1.00 MXN para escanearlo desde otro celular o descargarlo y abrirlo en tu app bancaria.
                      </p>
                      <button
                        type="button"
                        disabled={submittingCharge}
                        onClick={() => void submitCodiPayment('qr')}
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#C5A059] px-5 py-2.5 text-sm font-semibold text-[#0D0C10] whitespace-nowrap shrink-0 transition-colors hover:bg-[#D7B673] disabled:opacity-60"
                      >
                        {submittingCharge ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            <span>Generando QR...</span>
                          </>
                        ) : (
                          <>
                            <QrCode className="h-4 w-4" aria-hidden="true" />
                            <span>Generar QR CoDi</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-[#C5A059]/30 bg-[#FAF8F3]/75 dark:bg-[#0D0C10]/65 p-5">
                  {codiMethod === 'qr' && qrImage ? (
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                      <div className="mx-auto sm:mx-0 h-40 w-40 shrink-0 rounded-xl border border-[#C5A059]/35 bg-white p-2.5">
                        <img
                          src={qrImage}
                          alt="Código QR CoDi para activar prototipo por $1.00 MXN"
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <div className="flex-1">
                        <div className="flex items-start gap-2.5">
                          <Loader2
                            className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-[#C5A059]"
                            aria-hidden="true"
                          />
                          <div>
                            <p className="text-sm font-semibold text-left text-[#1C1917] dark:text-[#F5EFE6]">
                              Escanea el código QR desde tu app bancaria...
                            </p>
                            <p className="mt-1 text-xs text-[#6B6257] dark:text-[#9E9689] tabular-nums">
                              Transacción: {transactionId} · Monto: $1.00 MXN
                            </p>
                            <p className="mt-1.5 text-[11px] leading-relaxed text-[#6B6257] dark:text-[#9E9689]">
                              Si estás en el mismo celular, guarda la imagen del QR y ábrela desde la opción CoDi → Cargar QR de tu banco.
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2.5">
                          <a
                            href={qrImage}
                            download={`codi-${quoteData.folio}.png`}
                            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#C5A059] bg-[#C5A059] px-3.5 py-1.5 text-xs font-semibold text-[#0D0C10] whitespace-nowrap transition-colors hover:bg-[#D7B673]"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Guardar QR</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => {
                              setPaymentStatus('IDLE');
                              setTransactionId(null);
                              setQrImage(null);
                              setCodiError('');
                            }}
                            className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[#C5A059]/30 px-3.5 py-1.5 text-xs font-medium text-[#6B6257] dark:text-[#D8D1C7] whitespace-nowrap transition-colors hover:border-[#C5A059] hover:text-[#1C1917] dark:hover:text-[#F5EFE6]"
                          >
                            Cambiar método
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <Loader2
                          className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-[#C5A059]"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-sm font-semibold text-left text-[#1C1917] dark:text-[#F5EFE6]">
                            Solicitud enviada a tu app bancaria. Esperando confirmación de pago...
                          </p>
                          <p className="mt-1 text-xs text-[#6B6257] dark:text-[#9E9689] tabular-nums">
                            Celular: {phoneNumber} · Transacción: {transactionId} · Monto: $1.00 MXN
                          </p>
                          <p className="mt-1.5 text-[11px] leading-relaxed text-[#6B6257] dark:text-[#9E9689]">
                            Si no llega el aviso, puedes cambiar de método arriba y pagar escaneando el código QR CoDi.
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setPaymentStatus('IDLE');
                          setTransactionId(null);
                          setQrImage(null);
                          setCodiError('');
                        }}
                        className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[#C5A059]/30 px-3.5 py-1.5 text-xs font-medium text-[#6B6257] dark:text-[#D8D1C7] whitespace-nowrap shrink-0 transition-colors hover:border-[#C5A059] hover:text-[#1C1917] dark:hover:text-[#F5EFE6]"
                      >
                        Cambiar método
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {codiError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-[#C5A059]/45 bg-[#C5A059]/10 px-4 py-3 text-sm font-medium text-[#9A6B26] dark:text-[#E5C67E]"
            >
              {codiError}
            </div>
          )}
        </div>
      )}

      {/* PASO 3: ESTUDIO DE ENTREGA CHAMANIA (DESBLOQUEADO CON PAID) */}
      {quoteData && paymentStatus === 'PAID' && (
        <div className="mt-8 rounded-2xl border border-[#C5A059]/35 bg-white/75 dark:bg-[#15141B]/65 p-6 sm:p-8 backdrop-blur-xs">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C5A059]/20 pb-5">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#9A6B26] dark:text-[#E5C67E]">
                <ShieldCheck className="h-5 w-5 shrink-0 text-[#C5A059]" aria-hidden="true" />
                <span>Estudio de Entrega Chamania · Pago CoDi Confirmado</span>
              </div>
              <p className="mt-1 text-xs text-[#6B6257] dark:text-[#9E9689] tabular-nums">
                Transacción CoDi: {transactionId} · Folio: {quoteData.folio}
              </p>
            </div>

            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <button
                type="button"
                onClick={() => void handleSharePortal()}
                className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[#C5A059]/30 bg-transparent px-4 py-2 text-xs sm:text-sm font-medium text-[#1C1917] dark:text-[#E5C67E] whitespace-nowrap shrink-0 transition-colors hover:border-[#C5A059] hover:bg-[#C5A059]/10"
              >
                {copiedShare ? (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Enlace copiado</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    <span>Compartir enlace de mi portal</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {sharedUrl && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C5A059]/25 bg-[#FAF8F3]/75 dark:bg-[#0D0C10]/65 px-4 py-3 text-xs sm:text-sm">
              <span className="truncate text-[#1C1917] dark:text-[#F5EFE6]">
                Enlace listo para abrir en modo pantalla completa desde cualquier celular.
              </span>
              <a
                href={sharedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 font-semibold text-[#1A756D] dark:text-[#48CFCB] underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                <span>Abrir vista compartida</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          )}

          {/* Delivery Tabs */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex w-full sm:w-auto rounded-xl border border-[#C5A059]/25 bg-[#FAF8F3]/80 dark:bg-[#0D0C10]/70 p-1">
              <button
                type="button"
                onClick={() => setActiveLabTab('mockup')}
                className={`min-h-[42px] flex-1 sm:flex-initial rounded-lg px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                  activeLabTab === 'mockup'
                    ? 'bg-[#C5A059] text-[#0D0C10]'
                    : 'text-[#6B6257] dark:text-[#9E9689] hover:text-[#1C1917] dark:hover:text-[#F5EFE6]'
                }`}
              >
                Tu Portal Web en Vivo
              </button>
              <button
                type="button"
                onClick={() => setActiveLabTab('agent')}
                className={`min-h-[42px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-lg px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                  activeLabTab === 'agent'
                    ? 'bg-[#C5A059] text-[#0D0C10]'
                    : 'text-[#6B6257] dark:text-[#9E9689] hover:text-[#1C1917] dark:hover:text-[#F5EFE6]'
                }`}
              >
                <Bot className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Probar tu Agente de IA</span>
              </button>
            </div>
          </div>

          {/* Tab 1: Elegant Full-Screen Portal Summary & Launcher Card */}
          {activeLabTab === 'mockup' && (() => {
            const portalConfig = buildSharedConfig();
            if (!portalConfig) return null;
            const atm = resolveBoutiqueAtmosphere(portalConfig.visualStyle);
            const initials = getCompanyInitials(
              portalConfig.mockup.brandTitle || portalConfig.businessName,
            );
            const niche = detectBusinessNiche(
              portalConfig.businessName,
              portalConfig.mainProblem || '',
              portalConfig.solutionType || '',
              portalConfig.mockup.tagline || '',
            );
            const nicheLabel = getNicheDisplayLabel(niche);

            return (
              <div className="mt-6 rounded-2xl border border-[#C5A059]/25 bg-[#FAF8F3]/75 dark:bg-[#0D0C10]/60 p-6 sm:p-7 backdrop-blur-xs">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
                  {/* Left: Editorial Visual Badge & SVG Artwork Preview */}
                  <div className="md:col-span-5 flex flex-col items-center justify-center rounded-2xl border border-[#C5A059]/20 bg-white/80 dark:bg-[#15141B]/75 px-5 py-6 text-center">
                    <div className="mb-3 flex items-center gap-2.5">
                      <svg
                        width="32"
                        height="32"
                        viewBox="0 0 38 38"
                        fill="none"
                        aria-hidden="true"
                      >
                        <polygon
                          points="19,2 36,19 19,36 2,19"
                          stroke="#C5A059"
                          strokeWidth="1.2"
                        />
                        <rect
                          x="7"
                          y="7"
                          width="24"
                          height="24"
                          stroke="#C5A059"
                          strokeOpacity="0.45"
                          strokeWidth="0.9"
                        />
                        <text
                          x="19"
                          y="23.5"
                          textAnchor="middle"
                          fill="currentColor"
                          className="text-[#1C1917] dark:text-[#F5EFE6]"
                          fontFamily="'Playfair Display', Georgia, serif"
                          fontSize="13.5"
                          fontWeight="600"
                        >
                          {initials}
                        </text>
                      </svg>
                      <span className="font-serif text-lg font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                        {portalConfig.mockup.brandTitle}
                      </span>
                    </div>

                    <NicheIllustration
                      niche={niche}
                      gold={atm.gold}
                      accent={atm.accent}
                      size={128}
                    />

                    <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B6257] dark:text-[#9E9689]">
                      {nicheLabel}
                    </p>
                    <p className="mt-1 text-xs text-[#9A6B26] dark:text-[#C5A059]">
                      Atmósfera: {atm.label}
                    </p>
                  </div>

                  {/* Right: Portal Summary, Included Services & Full-Screen Actions */}
                  <div className="md:col-span-7 flex flex-col justify-between gap-6">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#9A6B26] dark:text-[#C5A059]">
                        Portal Autocontenido Listo · Folio {portalConfig.folio}
                      </p>
                      <h4 className="mt-2 font-serif text-xl sm:text-2xl font-semibold text-left text-[#1C1917] dark:text-[#F5EFE6]">
                        {portalConfig.mockup.heroHeadline}
                      </h4>
                      <p className="mt-2 text-xs sm:text-sm font-normal leading-relaxed text-left text-[#6B6257] dark:text-[#A39B8E]">
                        {portalConfig.mockup.heroSubheadline}
                      </p>

                      {/* Services & Prices Strip */}
                      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {portalConfig.mockup.features.slice(0, 3).map((feat, idx) => {
                          const price = resolveFeaturePrice(
                            feat,
                            idx,
                            portalConfig.mockup.codiSampleAmountMxn,
                            portalConfig.priorityFeature,
                          );
                          return (
                            <div
                              key={feat.title}
                              className="flex flex-col justify-between rounded-xl border border-[#C5A059]/20 bg-white/80 dark:bg-[#15141B]/75 p-3.5"
                            >
                              <span className="text-[11px] font-mono tracking-wider text-[#6B6257] dark:text-[#9E9689]">
                                0{idx + 1}
                              </span>
                              <p className="mt-1 text-xs font-medium text-left text-[#1C1917] dark:text-[#F5EFE6] line-clamp-2">
                                {feat.title}
                              </p>
                              <span className="mt-1.5 font-serif text-sm font-semibold tabular-nums text-[#9A6B26] dark:text-[#E5C67E]">
                                {price}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <p className="mt-4 text-xs font-normal leading-relaxed text-left text-[#6B6257] dark:text-[#9E9689]">
                        Incluye ilustraciones vectoriales SVG hechas a medida, modal interactivo de cobro CoDi, horarios, ubicación y contacto directo por WhatsApp. Ábrelo en ventana completa para navegarlo sin recortes en celular o computadora.
                      </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                      <button
                        type="button"
                        onClick={handleOpenFullScreenPortal}
                        className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[#C5A059] bg-[#C5A059] px-5 py-2.5 text-sm font-semibold text-[#0D0C10] whitespace-nowrap transition-colors hover:bg-[#D7B673]"
                      >
                        <span>Abrir Portal en Ventana Completa ↗</span>
                        <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={handleDownloadHtml}
                        className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[#C5A059]/30 bg-transparent px-5 py-2.5 text-sm font-medium text-[#1C1917] dark:text-[#E5C67E] whitespace-nowrap transition-colors hover:border-[#C5A059] hover:bg-[#C5A059]/10"
                      >
                        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Descargar Código Listo (.html)</span>
                      </button>
                    </div>

                    {popupBlockedNotice && fullScreenBlobUrl && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C5A059]/30 bg-[#C5A059]/10 px-4 py-3 text-xs sm:text-sm">
                        <span className="text-[#1C1917] dark:text-[#F5EFE6]">
                          Tu navegador bloqueó la pestaña automática. Ábrelo directamente aquí:
                        </span>
                        <a
                          href={fullScreenBlobUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[38px] items-center gap-1.5 font-semibold text-[#9A6B26] dark:text-[#E5C67E] underline underline-offset-4"
                        >
                          <span>Abrir Portal en Pestaña Nueva ↗</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Tab 2: Live Customized AI Agent Chat (Strict 10-message limit per folio) */}
          {activeLabTab === 'agent' && (
            <div className="mt-6 rounded-2xl border border-[#C5A059]/25 bg-[#FAF8F3]/75 dark:bg-[#0D0C10]/65 p-5 sm:p-6 backdrop-blur-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C5A059]/20 pb-3">
                <div>
                  <h4 className="font-serif text-lg sm:text-xl font-semibold text-left text-[#9A6B26] dark:text-[#E5C67E]">
                    {quoteData.agentPersona.agentName}
                  </h4>
                  <p className="text-xs font-normal text-[#6B6257] dark:text-[#9E9689]">
                    Asistente entrenado para {quoteData.businessName} · Tono: {quoteData.brandTone}
                  </p>
                </div>
                <span className="font-mono text-xs font-normal tabular-nums text-[#9A6B26] dark:text-[#E5C67E]">
                  {remainingAgentMessages}/{MAX_DEMO_AGENT_MESSAGES} mensajes de demostración
                </span>
              </div>

              <div
                ref={agentContainerRef}
                className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1"
              >
                {agentMessages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                        m.role === 'user'
                          ? 'bg-[#C5A059] font-medium text-[#0D0C10]'
                          : 'border border-[#C5A059]/20 bg-white/80 dark:bg-[#15141B]/75 text-[#1C1917] dark:text-[#F5EFE6]'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
                {agentLoading && (
                  <div className="flex items-center gap-2 text-xs text-[#9A6B26] dark:text-[#C5A059]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Escribiendo respuesta...</span>
                  </div>
                )}
              </div>

              {remainingAgentMessages > 0 ? (
                <>
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-[#C5A059]/20 pt-4">
                    {quoteData.agentPersona.suggestedQuestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendAgentMessage(q)}
                        disabled={agentLoading}
                        className="min-h-[40px] rounded-xl border border-[#C5A059]/25 bg-white/75 dark:bg-[#15141B]/70 px-3.5 py-1.5 text-xs font-normal text-[#1C1917] dark:text-[#D8D1C7] transition-colors hover:border-[#C5A059] hover:text-[#9A6B26] dark:hover:text-[#E5C67E] disabled:opacity-60"
                      >
                        {q}
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void sendAgentMessage(agentInput);
                    }}
                    className="mt-3 flex flex-col gap-2.5 sm:flex-row"
                  >
                    <input
                      type="text"
                      value={agentInput}
                      onChange={(e) => setAgentInput(e.target.value)}
                      placeholder={`Escribe como un cliente de ${quoteData.businessName}...`}
                      className="min-h-[44px] flex-1 rounded-xl border border-[#C5A059]/25 bg-white/85 dark:bg-[#15141B]/80 px-4 py-2 text-sm text-[#1C1917] dark:text-[#F5EFE6] placeholder:text-[#8B847A] focus:border-[#C5A059] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={agentLoading}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#C5A059] px-5 py-2 text-sm font-semibold text-[#0D0C10] whitespace-nowrap shrink-0 transition-colors hover:bg-[#D7B673] disabled:opacity-60"
                    >
                      <span>Probar</span>
                      <Send className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </form>
                </>
              ) : (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#C5A059]/30 bg-white/75 dark:bg-[#15141B]/75 p-4">
                  <div>
                    <p className="text-sm font-semibold text-left text-[#9A6B26] dark:text-[#E5C67E]">
                      Límite de demostración alcanzado (0/10 mensajes disponibles)
                    </p>
                    <p className="mt-1 text-xs font-normal leading-relaxed text-justify text-[#6B6257] dark:text-[#B6AFA4]">
                      Has completado los 10 mensajes incluidos para probar el cerebro de tu agente.
                      Activa tu versión ilimitada en producción con dominio propio y cobros CoDi reales.
                    </p>
                  </div>
                  <a
                    href={buildWhatsappHandoffUrl(quoteData)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#C5A059] px-4 py-2 text-xs font-semibold text-[#0D0C10] whitespace-nowrap shrink-0 transition-colors hover:bg-[#D7B673]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Activar versión ilimitada por WhatsApp</span>
                  </a>
                </div>
              )}

              {agentError && (
                <p role="alert" className="mt-3 text-xs font-medium text-[#9A6B26] dark:text-[#E5C67E]">
                  {agentError}
                </p>
              )}
            </div>
          )}

          {/* TWO PRIMARY NEXT-STEP BUTTONS: COTIZACIÓN CON CHAMANIA + INICIAR PEDIDO */}
          <div className="mt-8 flex flex-col gap-4 border-t border-[#C5A059]/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                ¿Listo para llevar {quoteData.businessName} a su versión final?
              </p>
              <p className="mt-0.5 text-xs text-[#6B6257] dark:text-[#9E9689]">
                Consulta tu inversión estimada o inicia tu pedido directamente por WhatsApp.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                aria-expanded={quoteExpanded}
                onClick={() => setQuoteExpanded((prev) => !prev)}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#C5A059]/45 bg-transparent px-5 py-2.5 text-xs sm:text-sm font-medium text-[#1C1917] dark:text-[#E5C67E] whitespace-nowrap transition-colors hover:border-[#C5A059] hover:bg-[#C5A059]/10"
              >
                <FileText className="h-4 w-4 shrink-0 text-[#C5A059]" aria-hidden="true" />
                <span>Cotización con Chamania</span>
                {quoteExpanded ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-[#C5A059]" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-[#C5A059]" aria-hidden="true" />
                )}
              </button>

              <a
                href={buildWhatsappHandoffUrl(quoteData)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#C5A059] bg-[#C5A059] px-6 py-2.5 text-xs sm:text-sm font-semibold text-[#0D0C10] whitespace-nowrap transition-colors hover:bg-[#D7B673]"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Iniciar pedido</span>
              </a>
            </div>
          </div>

          {/* EXPANDABLE QUOTE SECTION (PERSONALIZED & CAPTURING THE HEART OF THE BRAND) */}
          {quoteExpanded && (
            <div className="mt-6 rounded-2xl border border-[#C5A059]/30 bg-[#FAF8F3]/85 dark:bg-[#0D0C10]/70 p-6 sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#C5A059]/20 pb-4">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#9A6B26] dark:text-[#C5A059]">
                    Cotización con Chamania · {quoteData.solutionType}
                  </p>
                  <h4 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                    Diseño 100% personalizado para {quoteData.businessName}
                  </h4>
                </div>
                <div className="text-left sm:text-right">
                  <span className="block text-[11px] text-[#6B6257] dark:text-[#9E9689]">Folio único</span>
                  <span className="font-mono text-sm font-semibold text-[#9A6B26] dark:text-[#E5C67E] tabular-nums">
                    {quoteData.folio}
                  </span>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-[#C5A059]/25 bg-white/80 dark:bg-[#15141B]/75 px-5 py-4">
                <p className="text-xs sm:text-sm leading-relaxed text-[#4A443C] dark:text-[#E5DED3]">
                  En Chamania no usamos moldes ni plantillas genéricas: cada proyecto se diseña y construye{' '}
                  <strong className="font-semibold text-[#9A6B26] dark:text-[#E5C67E]">
                    100% personalizado, capturando el corazón, la esencia y la intención única de tu marca
                  </strong>{' '}
                  para que tus clientes sientan quién eres desde el primer clic.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
                <div>
                  <p className="text-xs font-normal text-[#6B6257] dark:text-[#9E9689]">Arquitectura recomendada</p>
                  <p className="mt-1 text-sm font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                    {quoteData.quote.recommendedArchitecture}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-normal text-[#6B6257] dark:text-[#9E9689]">Tiempo estimado</p>
                  <p className="mt-1 text-sm font-medium text-[#1C1917] dark:text-[#F5EFE6] tabular-nums">
                    {quoteData.quote.estimatedTimeline}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-normal text-[#6B6257] dark:text-[#9E9689]">Inversión estimada</p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-[#9A6B26] dark:text-[#E5C67E] tabular-nums">
                    {quoteData.quote.totalInvestmentMxn}
                  </p>
                </div>
              </div>

              <div className="mt-5 border-t border-[#C5A059]/15 pt-4">
                <p className="text-xs font-normal text-left text-[#6B6257] dark:text-[#9E9689]">Resumen ejecutivo</p>
                <p className="mt-1.5 max-w-4xl text-xs sm:text-sm font-normal leading-relaxed text-left text-[#5A5247] dark:text-[#B6AFA4]">
                  {quoteData.quote.executiveSummary}
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-[#C5A059]/20 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs font-normal text-[#6B6257] dark:text-[#9E9689]">
                  Afinemos juntos cada detalle visual y funcional de tu proyecto por WhatsApp.
                </p>
                <a
                  href={buildWhatsappHandoffUrl(quoteData)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[#C5A059] bg-[#C5A059] px-5 py-2 text-xs sm:text-sm font-semibold text-[#0D0C10] whitespace-nowrap shrink-0 transition-colors hover:bg-[#D7B673]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Iniciar pedido</span>
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
