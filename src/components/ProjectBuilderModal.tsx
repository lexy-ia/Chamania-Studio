import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  X,
  Send,
  ShieldCheck,
  Loader2,
  Printer,
  Monitor,
  Smartphone,
  Bot,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { CHAMANIA_CONTACT } from '../config/contact';

interface ProjectBuilderModalProps {
  open: boolean;
  isDark: boolean;
  onClose: () => void;
}

interface QuotePayload {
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

const SOLUTION_OPTIONS = ['App Web', 'App Android', 'Agente de IA'] as const;

export function ProjectBuilderModal({ open, isDark, onClose }: ProjectBuilderModalProps) {
  // Step 1: Interview & Gemini Quote
  const [questionIndex, setQuestionIndex] = useState<0 | 1 | 2 | 3>(0);
  const [businessName, setBusinessName] = useState('');
  const [businessService, setBusinessService] = useState('');
  const [solutionType, setSolutionType] = useState('');
  const [answerInput, setAnswerInput] = useState('');
  const [messages, setMessages] = useState<InterviewMessage[]>([
    {
      id: 'q0',
      sender: 'lexy',
      text: 'Hola, soy Lexy_IA de Chamania. Te haré 3 preguntas rápidas para armar tu cotización. ¿Cómo se llama tu negocio o marca?',
    },
  ]);
  const [generatingQuote, setGeneratingQuote] = useState(false);
  const [quoteError, setQuoteError] = useState('');
  const [quoteData, setQuoteData] = useState<QuotePayload | null>(null);

  // Step 2: CoDi (Pey) Activation
  const [phoneNumber, setPhoneNumber] = useState('');
  const [codiError, setCodiError] = useState('');
  const [submittingCharge, setSubmittingCharge] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'IDLE' | 'PENDING' | 'PAID'>('IDLE');
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [simulatingPay, setSimulatingPay] = useState(false);

  // Step 3: Live Preview Laboratory
  const [activeLabTab, setActiveLabTab] = useState<'mockup' | 'agent'>('mockup');
  const [deviceFrame, setDeviceFrame] = useState<'desktop' | 'mobile'>('desktop');
  const [mockupSectionIdx, setMockupSectionIdx] = useState(0);
  const [mockupCtaClicked, setMockupCtaClicked] = useState(false);

  // Step 3 Agent Mini-Chat
  const [agentMessages, setAgentMessages] = useState<AgentChatMessage[]>([]);
  const [agentInput, setAgentInput] = useState('');
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentError, setAgentError] = useState('');

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const agentEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, generatingQuote, quoteData]);

  useEffect(() => {
    agentEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [agentMessages, agentLoading]);

  // Step 2 -> Poll /api/pey-status every 3 seconds while PENDING
  useEffect(() => {
    if (!open || paymentStatus !== 'PENDING' || !quoteData?.folio) return;

    const folio = quoteData.folio;
    let active = true;

    const checkStatus = async () => {
      try {
        const res = await fetch(`/api/pey-status?folio=${encodeURIComponent(folio)}`);
        if (!res.ok) return;
        const data = (await res.json()) as {
          status?: string;
          transactionId?: string | null;
        };
        if (active && data.status === 'PAID') {
          setTransactionId(data.transactionId ?? `CODI-${folio}`);
          setPaymentStatus('PAID');
          setAgentMessages([
            {
              id: 'agent-greeting',
              role: 'assistant',
              text: quoteData.agentPersona.greeting,
            },
          ]);
        }
      } catch {
        // Keep polling on transient network blip
      }
    };

    const intervalId = window.setInterval(checkStatus, 3000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [open, paymentStatus, quoteData]);

  if (!open) return null;

  const resetBuilder = () => {
    setQuestionIndex(0);
    setBusinessName('');
    setBusinessService('');
    setSolutionType('');
    setAnswerInput('');
    setMessages([
      {
        id: 'q0',
        sender: 'lexy',
        text: 'Hola, soy Lexy_IA de Chamania. Te haré 3 preguntas rápidas para armar tu cotización. ¿Cómo se llama tu negocio o marca?',
      },
    ]);
    setGeneratingQuote(false);
    setQuoteError('');
    setQuoteData(null);
    setPhoneNumber('');
    setCodiError('');
    setSubmittingCharge(false);
    setPaymentStatus('IDLE');
    setTransactionId(null);
    setActiveLabTab('mockup');
    setMockupSectionIdx(0);
    setMockupCtaClicked(false);
    setAgentMessages([]);
    setAgentInput('');
    setAgentError('');
  };

  const requestGeminiQuote = async (nameVal: string, serviceVal: string, solVal: string) => {
    setGeneratingQuote(true);
    setQuoteError('');

    try {
      const response = await fetch('/api/generate-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: nameVal,
          businessService: serviceVal,
          solutionType: solVal,
        }),
      });

      const payload = (await response.json()) as QuotePayload & { error?: string };
      if (!response.ok) {
        setQuoteError(payload.error || 'No se pudo generar la cotización en este momento.');
        return;
      }

      setQuoteData(payload);
    } catch {
      setQuoteError('Error de conexión al generar tu propuesta. Intenta nuevamente.');
    } finally {
      setGeneratingQuote(false);
    }
  };

  const submitAnswer = (value: string) => {
    const clean = value.trim();
    if (!clean || generatingQuote) return;

    const userMsg: InterviewMessage = {
      id: `u-${questionIndex}-${Date.now()}`,
      sender: 'user',
      text: clean,
    };

    if (questionIndex === 0) {
      setBusinessName(clean);
      setAnswerInput('');
      setQuestionIndex(1);
      setMessages((prev) => [
        ...prev,
        userMsg,
        {
          id: 'q1',
          sender: 'lexy',
          text: `Excelente. ¿Qué producto o servicio principal ofrece ${clean}?`,
        },
      ]);
      return;
    }

    if (questionIndex === 1) {
      setBusinessService(clean);
      setAnswerInput('');
      setQuestionIndex(2);
      setMessages((prev) => [
        ...prev,
        userMsg,
        {
          id: 'q2',
          sender: 'lexy',
          text: '¿Qué solución buscas construir hoy? Elige una opción o escríbela:',
        },
      ]);
      return;
    }

    if (questionIndex === 2) {
      setSolutionType(clean);
      setAnswerInput('');
      setQuestionIndex(3);
      setMessages((prev) => [
        ...prev,
        userMsg,
        {
          id: 'q3',
          sender: 'lexy',
          text: `Listo. Preparando la arquitectura recomendada y cotización para ${businessName}...`,
        },
      ]);
      void requestGeminiQuote(businessName, businessService, clean);
    }
  };

  const handleInterviewForm = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submitAnswer(answerInput);
  };

  const handlePeyCharge = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!quoteData) return;

    const cleanPhone = phoneNumber.replace(/\D/g, '');
    if (!/^\d{10}$/.test(cleanPhone)) {
      setCodiError('Ingresa un número celular válido de 10 dígitos.');
      return;
    }

    setCodiError('');
    setSubmittingCharge(true);

    try {
      const response = await fetch('/api/pey-charge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: cleanPhone,
          folio: quoteData.folio,
        }),
      });

      const data = (await response.json()) as { status?: string; error?: string };
      if (!response.ok) {
        setCodiError(data.error || 'No se pudo enviar la solicitud CoDi.');
        return;
      }

      setPaymentStatus('PENDING');
    } catch {
      setCodiError('No se pudo conectar con el servicio de cobro CoDi.');
    } finally {
      setSubmittingCharge(false);
    }
  };

  const handleSimulatePayment = async () => {
    if (!quoteData || simulatingPay) return;
    setSimulatingPay(true);
    setCodiError('');

    try {
      const response = await fetch('/api/pey-simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folio: quoteData.folio }),
      });

      const data = (await response.json()) as {
        status?: string;
        transactionId?: string;
        error?: string;
      };
      if (!response.ok) {
        setCodiError(data.error || 'No se pudo simular el pago.');
        return;
      }

      if (data.status === 'PAID') {
        setTransactionId(data.transactionId ?? `CODI-DEV-${quoteData.folio}`);
        setPaymentStatus('PAID');
        setAgentMessages([
          {
            id: 'agent-greeting',
            role: 'assistant',
            text: quoteData.agentPersona.greeting,
          },
        ]);
      }
    } catch {
      setCodiError('No se pudo confirmar la simulación.');
    } finally {
      setSimulatingPay(false);
    }
  };

  const sendAgentMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || !quoteData || agentLoading) return;

    const userMessage: AgentChatMessage = {
      id: `ag-u-${Date.now()}`,
      role: 'user',
      text: clean,
    };

    const nextHistory = [...agentMessages, userMessage];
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
          message: clean,
          businessName: quoteData.businessName,
          businessService: quoteData.businessService,
          history: nextHistory.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok) {
        setAgentError(data.error || 'El asistente no pudo responder en este momento.');
        return;
      }

      setAgentMessages((prev) => [
        ...prev,
        {
          id: `ag-a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || 'Con gusto te atiendo. ¿En qué más te puedo ayudar?',
        },
      ]);
    } catch {
      setAgentError('Error de conexión con el asistente.');
    } finally {
      setAgentLoading(false);
    }
  };

  const currentStep = paymentStatus === 'PAID' ? 3 : quoteData ? 2 : 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="builder-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-3 sm:p-5 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-sm border border-[#C5A059]/35 bg-[#FAF7F2] dark:bg-[#0D0C10] text-[#18161C] dark:text-[#F5EFE6]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C5A059]/25 bg-white/80 dark:bg-[#15141B] px-5 py-4 sm:px-7">
          <div className="flex items-center gap-3">
            <span className="h-9 w-9 overflow-hidden rounded-full border border-[#C5A059]/50 bg-[#0D0C10] shrink-0">
              <img
                src={isDark ? CHAMANIA_CONTACT.logoDark : CHAMANIA_CONTACT.logoLight}
                alt="Chamania"
                className="h-full w-full scale-[1.08] object-cover"
              />
            </span>
            <div>
              <h2
                id="builder-modal-title"
                className="font-serif text-xl sm:text-2xl font-semibold text-[#18161C] dark:text-[#F5EFE6]"
              >
                Cotizador IA y Laboratorio Chamania
              </h2>
              <p className="text-xs text-[#524B42] dark:text-[#B6AFA4]">
                <span className={currentStep === 1 ? 'font-semibold text-[#8F6B24] dark:text-[#E5C67E]' : ''}>
                  1. Entrevista Lexy_IA
                </span>
                <span aria-hidden="true" className="mx-2 text-[#C5A059]">·</span>
                <span className={currentStep === 2 ? 'font-semibold text-[#8F6B24] dark:text-[#E5C67E]' : ''}>
                  2. Activación CoDi
                </span>
                <span aria-hidden="true" className="mx-2 text-[#C5A059]">·</span>
                <span className={currentStep === 3 ? 'font-semibold text-[#1A756D] dark:text-[#48CFCB]' : ''}>
                  3. Vista Previa en Vivo
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {(questionIndex > 0 || quoteData) && (
              <button
                type="button"
                onClick={resetBuilder}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border border-[#C5A059]/30 px-3 text-xs font-medium text-[#524B42] dark:text-[#B6AFA4] transition-colors hover:border-[#C5A059] hover:text-[#18161C] dark:hover:text-[#F5EFE6]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Nueva cotización</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar cotizador"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border border-[#C5A059]/30 text-[#524B42] dark:text-[#B6AFA4] transition-colors hover:border-[#C5A059] hover:text-[#18161C] dark:hover:text-[#F5EFE6]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-8">
          {/* ================================================================
              PASO 1: ENTREVISTA GUIADA CON LEXY_IA Y PROPUESTA GEMINI
             ================================================================ */}
          <section aria-label="Entrevista y cotización con Lexy_IA">
            <div className="rounded-sm border border-[#C5A059]/25 bg-white dark:bg-[#15141B] p-4 sm:p-6">
              <div className="flex items-center justify-between border-b border-[#C5A059]/15 pb-3">
                <p className="font-serif text-lg font-semibold text-[#8F6B24] dark:text-[#E5C67E]">
                  Consultor Chamania · Lexy_IA
                </p>
                <span className="text-xs text-[#524B42] dark:text-[#B6AFA4] tabular-nums">
                  Pregunta {Math.min(questionIndex + 1, 3)} de 3
                </span>
              </div>

              <div className="mt-4 max-h-60 space-y-3 overflow-y-auto pr-1">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-sm px-4 py-2.5 text-sm leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-[#C5A059] font-medium text-[#0D0C10]'
                          : 'border border-[#C5A059]/20 bg-[#FAF7F2] dark:bg-[#0D0C10] text-[#18161C] dark:text-[#F5EFE6]'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}

                {generatingQuote && (
                  <div className="flex items-center gap-2.5 pt-2 text-sm text-[#1A756D] dark:text-[#48CFCB]">
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Diseñando tu arquitectura y propuesta económica...</span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Guided Input */}
              {questionIndex < 3 && !generatingQuote && (
                <div className="mt-4 border-t border-[#C5A059]/15 pt-4">
                  {questionIndex === 2 && (
                    <div className="mb-3 flex flex-wrap gap-2">
                      {SOLUTION_OPTIONS.map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => submitAnswer(option)}
                          className="inline-flex min-h-[44px] items-center rounded-sm border border-[#C5A059]/45 bg-[#FAF7F2] dark:bg-[#0D0C10] px-4 py-2 text-sm font-medium text-[#18161C] dark:text-[#E5C67E] whitespace-nowrap shrink-0 transition-colors hover:border-[#C5A059] hover:bg-[#C5A059] hover:text-[#0D0C10]"
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleInterviewForm} className="flex gap-2.5">
                    <input
                      type="text"
                      value={answerInput}
                      onChange={(e) => setAnswerInput(e.target.value)}
                      placeholder={
                        questionIndex === 0
                          ? 'Ej. Estudio Dental Aurora'
                          : questionIndex === 1
                            ? 'Ej. Limpiezas, ortodoncia y agenda de pacientes'
                            : 'O escribe otra solución específica...'
                      }
                      className="min-h-[44px] flex-1 rounded-sm border border-[#C5A059]/30 bg-[#FAF7F2] dark:bg-[#0D0C10] px-4 py-2 text-sm text-[#18161C] dark:text-[#F5EFE6] placeholder:text-[#8B847A] focus:border-[#C5A059] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm bg-[#C5A059] px-5 py-2 text-sm font-semibold text-[#0D0C10] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E5C67E]"
                    >
                      <span>Enviar</span>
                      <Send className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </form>
                </div>
              )}

              {quoteError && (
                <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#C5A059]/40 bg-[#FAF7F2] dark:bg-[#161D22] p-4 text-sm">
                  <p className="text-[#8F6B24] dark:text-[#E5C67E]">{quoteError}</p>
                  <button
                    type="button"
                    onClick={() => void requestGeminiQuote(businessName, businessService, solutionType)}
                    className="min-h-[44px] rounded-sm bg-[#C5A059] px-4 py-2 text-xs font-semibold text-[#0D0C10]"
                  >
                    Reintentar
                  </button>
                </div>
              )}
            </div>

            {/* Propuesta Técnica y Cotización */}
            {quoteData && (
              <div className="mt-6 rounded-sm border border-[#C5A059]/35 bg-white dark:bg-[#15141B] p-6 sm:p-7">
                <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#C5A059]/20 pb-4">
                  <div>
                    <p className="text-xs font-medium text-[#1A756D] dark:text-[#48CFCB]">
                      {quoteData.businessName} · {quoteData.solutionType}
                    </p>
                    <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#18161C] dark:text-[#F5EFE6]">
                      Propuesta Técnica y Cotización
                    </h3>
                  </div>
                  <div className="text-right">
                    <span className="block text-xs text-[#524B42] dark:text-[#B6AFA4]">Folio único</span>
                    <span className="font-mono text-base font-semibold text-[#8F6B24] dark:text-[#E5C67E] tabular-nums">
                      {quoteData.folio}
                    </span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
                  <div>
                    <p className="text-xs text-[#524B42] dark:text-[#B6AFA4]">Arquitectura recomendada</p>
                    <p className="mt-1 text-sm sm:text-base font-medium text-[#18161C] dark:text-[#F5EFE6]">
                      {quoteData.quote.recommendedArchitecture}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#524B42] dark:text-[#B6AFA4]">Tiempo estimado</p>
                    <p className="mt-1 text-sm sm:text-base font-medium text-[#18161C] dark:text-[#F5EFE6] tabular-nums">
                      {quoteData.quote.estimatedTimeline}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#524B42] dark:text-[#B6AFA4]">Inversión total</p>
                    <p className="mt-1 font-serif text-2xl font-semibold text-[#8F6B24] dark:text-[#E5C67E] tabular-nums">
                      {quoteData.quote.totalInvestmentMxn}
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-t border-[#C5A059]/15 pt-4">
                  <p className="text-xs text-[#524B42] dark:text-[#B6AFA4]">Resumen ejecutivo</p>
                  <p className="mt-1.5 text-sm sm:text-base leading-relaxed text-[#3D3730] dark:text-[#D8D1C7]">
                    {quoteData.quote.executiveSummary}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* ================================================================
              PASO 2: ACTIVACIÓN DE PROTOTIPO CON CODI (PEY)
             ================================================================ */}
          {quoteData && paymentStatus !== 'PAID' && (
            <section
              aria-label="Activación de prototipo vía CoDi"
              className="rounded-sm border border-[#C5A059] bg-white dark:bg-[#15141B] p-6 sm:p-7"
            >
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-[#8F6B24] dark:text-[#E5C67E]">
                  Paso 2 · Validación instantánea vía Banco de México (CoDi)
                </p>
                <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#18161C] dark:text-[#F5EFE6]">
                  Activa tu Prototipo Funcional en Vivo ($1.00 MXN vía CoDi)
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4A443C] dark:text-[#D8D1C7]">
                  Desbloquea al instante el mockup navegable de {quoteData.businessName} y prueba tu
                  propio agente de IA personalizado en vivo.
                </p>
              </div>

              {paymentStatus === 'IDLE' ? (
                <form onSubmit={handlePeyCharge} className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end">
                  <div className="flex-1 max-w-xs">
                    <label
                      htmlFor="codi-phone"
                      className="block text-sm font-medium text-[#4A443C] dark:text-[#D8D1C7]"
                    >
                      Número celular a 10 dígitos
                    </label>
                    <input
                      id="codi-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="Ej. 5512345678"
                      className="mt-2 min-h-[44px] w-full rounded-sm border border-[#C5A059]/40 bg-[#FAF7F2] dark:bg-[#0D0C10] px-4 py-2 text-base font-mono text-[#18161C] dark:text-[#F5EFE6] tabular-nums placeholder:font-sans placeholder:text-sm placeholder:text-[#8B847A] focus:border-[#C5A059] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingCharge}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm bg-[#C5A059] px-6 py-2.5 text-sm font-semibold text-[#0D0C10] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E5C67E] disabled:opacity-60"
                  >
                    {submittingCharge ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Enviando solicitud...</span>
                      </>
                    ) : (
                      <>
                        <span>Enviar cobro CoDi a mi banco</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <div className="mt-6 rounded-sm border border-[#48CFCB]/35 bg-[#F3EFE6] dark:bg-[#161D22] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <Loader2
                        className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-[#1A756D] dark:text-[#48CFCB]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm sm:text-base font-semibold text-[#18161C] dark:text-[#F5EFE6]">
                          Solicitud enviada a tu app bancaria. Esperando confirmación de pago...
                        </p>
                        <p className="mt-1 text-xs text-[#524B42] dark:text-[#B6AFA4] tabular-nums">
                          Celular: {phoneNumber} · Folio: {quoteData.folio} · Monto: $1.00 MXN
                        </p>
                      </div>
                    </div>

                    {import.meta.env.DEV && (
                      <button
                        type="button"
                        onClick={handleSimulatePayment}
                        disabled={simulatingPay}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-sm border border-[#C5A059]/45 bg-white dark:bg-[#15141B] px-4 py-2 text-xs font-medium text-[#8F6B24] dark:text-[#E5C67E] whitespace-nowrap shrink-0 transition-colors hover:border-[#C5A059]"
                      >
                        {simulatingPay ? 'Confirmando...' : 'Simular pago confirmado'}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {codiError && (
                <p role="alert" className="mt-3 text-sm font-medium text-[#8F6B24] dark:text-[#E5C67E]">
                  {codiError}
                </p>
              )}
            </section>
          )}

          {/* ================================================================
              PASO 3: LABORATORIO DE VISTA PREVIA CHAMANIA (DESBLOQUEADO)
             ================================================================ */}
          {quoteData && paymentStatus === 'PAID' && (
            <section
              aria-label="Laboratorio de Vista Previa Chamania"
              className="rounded-sm border border-[#1A756D]/40 dark:border-[#48CFCB]/40 bg-white dark:bg-[#15141B] p-6 sm:p-7"
            >
              {/* Jade Verification Seal + Print Action */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C5A059]/20 pb-5">
                <div>
                  <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#1A756D] dark:text-[#48CFCB]">
                    <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>Laboratorio de Vista Previa Chamania · Pago CoDi Confirmado</span>
                  </div>
                  <p className="mt-1 text-xs text-[#524B42] dark:text-[#B6AFA4] tabular-nums">
                    ID de transacción CoDi: {transactionId} · Folio: {quoteData.folio}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-[#C5A059]/45 px-4 py-2 text-sm font-medium text-[#18161C] dark:text-[#F5EFE6] whitespace-nowrap shrink-0 transition-colors hover:border-[#C5A059] hover:text-[#8F6B24] dark:hover:text-[#E5C67E]"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>Imprimir / Guardar cotización</span>
                </button>
              </div>

              {/* Lab Segmented Tabs */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="inline-flex rounded-sm border border-[#C5A059]/30 bg-[#FAF7F2] dark:bg-[#0D0C10] p-1">
                  <button
                    type="button"
                    onClick={() => setActiveLabTab('mockup')}
                    className={`min-h-[44px] rounded-sm px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                      activeLabTab === 'mockup'
                        ? 'bg-[#C5A059] text-[#0D0C10]'
                        : 'text-[#524B42] dark:text-[#B6AFA4] hover:text-[#18161C] dark:hover:text-[#F5EFE6]'
                    }`}
                  >
                    Mockup Web / App en Vivo
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveLabTab('agent')}
                    className={`min-h-[44px] inline-flex items-center gap-2 rounded-sm px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                      activeLabTab === 'agent'
                        ? 'bg-[#C5A059] text-[#0D0C10]'
                        : 'text-[#524B42] dark:text-[#B6AFA4] hover:text-[#18161C] dark:hover:text-[#F5EFE6]'
                    }`}
                  >
                    <Bot className="h-4 w-4" aria-hidden="true" />
                    <span>Probar tu Agente de IA</span>
                  </button>
                </div>

                {activeLabTab === 'mockup' && (
                  <div className="inline-flex rounded-sm border border-[#C5A059]/25 bg-[#FAF7F2] dark:bg-[#0D0C10] p-1">
                    <button
                      type="button"
                      onClick={() => setDeviceFrame('desktop')}
                      aria-label="Vista navegador web"
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-sm px-3 text-xs font-medium transition-colors ${
                        deviceFrame === 'desktop'
                          ? 'bg-[#161D22] text-[#48CFCB]'
                          : 'text-[#524B42] dark:text-[#B6AFA4]'
                      }`}
                    >
                      <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Web</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeviceFrame('mobile')}
                      aria-label="Vista teléfono móvil"
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-sm px-3 text-xs font-medium transition-colors ${
                        deviceFrame === 'mobile'
                          ? 'bg-[#161D22] text-[#48CFCB]'
                          : 'text-[#524B42] dark:text-[#B6AFA4]'
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Móvil</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Tab A: Live Interactive Business Mockup */}
              {activeLabTab === 'mockup' && (
                <div className="mt-6 flex justify-center">
                  <div
                    className={`w-full overflow-hidden rounded-sm border border-[#C5A059]/35 bg-[#0D0C10] text-[#F5EFE6] transition-all duration-200 ${
                      deviceFrame === 'mobile' ? 'max-w-[380px] rounded-2xl border-4 border-[#272530]' : 'w-full'
                    }`}
                  >
                    {/* Browser / Phone Top Chrome */}
                    <div className="flex items-center justify-between border-b border-white/10 bg-[#15141B] px-4 py-2.5 text-xs text-[#B6AFA4]">
                      <span className="truncate font-medium text-[#E5C67E]">
                        {quoteData.mockup.brandTitle}
                      </span>
                      <span className="truncate font-mono text-[11px] opacity-75">
                        {quoteData.solutionType}
                      </span>
                    </div>

                    {/* Interactive Mockup Nav */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
                      <span
                        className="font-serif text-lg font-semibold"
                        style={{ color: quoteData.mockup.primaryColor }}
                      >
                        {quoteData.mockup.brandTitle}
                      </span>
                      <div className="flex items-center gap-3 text-xs">
                        {quoteData.mockup.navItems.map((navLabel, idx) => (
                          <button
                            key={navLabel}
                            type="button"
                            onClick={() => setMockupSectionIdx(idx)}
                            className={`py-1 transition-colors ${
                              mockupSectionIdx === idx
                                ? 'border-b font-semibold text-[#F5EFE6]'
                                : 'text-[#B6AFA4] hover:text-[#F5EFE6]'
                            }`}
                            style={
                              mockupSectionIdx === idx
                                ? { borderColor: quoteData.mockup.accentColor }
                                : undefined
                            }
                          >
                            {navLabel}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Interactive Mockup Body */}
                    <div className="p-5 sm:p-7 space-y-6">
                      {mockupSectionIdx === 0 && (
                        <div>
                          <p
                            className="text-xs font-medium"
                            style={{ color: quoteData.mockup.accentColor }}
                          >
                            {quoteData.mockup.tagline}
                          </p>
                          <h4 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#F5EFE6]">
                            {quoteData.mockup.heroHeadline}
                          </h4>
                          <p className="mt-2.5 text-sm leading-relaxed text-[#D8D1C7]">
                            {quoteData.mockup.heroSubheadline}
                          </p>

                          <div className="mt-5 flex flex-wrap items-center gap-4">
                            <button
                              type="button"
                              onClick={() => setMockupCtaClicked((prev) => !prev)}
                              className="min-h-[44px] rounded-sm px-5 py-2 text-sm font-semibold text-[#0D0C10] transition-opacity hover:opacity-90"
                              style={{ backgroundColor: quoteData.mockup.primaryColor }}
                            >
                              {quoteData.mockup.ctaLabel}
                            </button>

                            <div className="px-2">
                              <span className="block text-[11px] text-[#B6AFA4]">
                                {quoteData.mockup.statLabel}
                              </span>
                              <span
                                className="font-serif text-lg font-semibold tabular-nums"
                                style={{ color: quoteData.mockup.accentColor }}
                              >
                                {quoteData.mockup.statValue}
                              </span>
                            </div>
                          </div>

                          {mockupCtaClicked && (
                            <p className="mt-3 flex items-center gap-2 text-xs text-[#48CFCB]">
                              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                              <span>
                                Acción interactiva probada: este botón abrirá el flujo real de{' '}
                                {quoteData.mockup.brandTitle}.
                              </span>
                            </p>
                          )}
                        </div>
                      )}

                      {mockupSectionIdx === 1 && (
                        <div className="space-y-3">
                          <p
                            className="text-xs font-medium"
                            style={{ color: quoteData.mockup.accentColor }}
                          >
                            {quoteData.mockup.navItems[1] ?? 'Servicios'} · {quoteData.mockup.brandTitle}
                          </p>
                          <h4 className="font-serif text-2xl font-semibold text-[#F5EFE6]">
                            Oferta principal para tus clientes
                          </h4>
                          <p className="text-sm leading-relaxed text-[#D8D1C7]">
                            {quoteData.businessService}
                          </p>
                        </div>
                      )}

                      {mockupSectionIdx >= 2 && (
                        <div className="space-y-4">
                          <p
                            className="text-xs font-medium"
                            style={{ color: quoteData.mockup.accentColor }}
                          >
                            {quoteData.mockup.navItems[2] ?? 'Contacto'} · {quoteData.mockup.brandTitle}
                          </p>
                          <h4 className="font-serif text-2xl font-semibold text-[#F5EFE6]">
                            Atención y seguimiento directo
                          </h4>
                          <p className="text-sm text-[#D8D1C7]">
                            Tus clientes podrán iniciar conversación con {quoteData.agentPersona.agentName} o completar su solicitud en segundos.
                          </p>
                          <button
                            type="button"
                            onClick={() => setActiveLabTab('agent')}
                            className="min-h-[44px] rounded-sm px-5 py-2 text-sm font-semibold text-[#0D0C10]"
                            style={{ backgroundColor: quoteData.mockup.accentColor }}
                          >
                            Probar asistente de {quoteData.mockup.brandTitle}
                          </button>
                        </div>
                      )}

                      {/* Mockup Feature Cards */}
                      <div
                        className={`grid gap-4 border-t border-white/10 pt-5 ${
                          deviceFrame === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'
                        }`}
                      >
                        {quoteData.mockup.features.map((feat) => (
                          <div
                            key={feat.title}
                            className="rounded-sm border border-white/10 bg-[#15141B] p-4"
                          >
                            <h5
                              className="font-serif text-lg font-semibold"
                              style={{ color: quoteData.mockup.primaryColor }}
                            >
                              {feat.title}
                            </h5>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#D8D1C7]">
                              {feat.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab B: Live Customized AI Agent Chat */}
              {activeLabTab === 'agent' && (
                <div className="mt-6 rounded-sm border border-[#C5A059]/25 bg-[#FAF7F2] dark:bg-[#0D0C10] p-4 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C5A059]/15 pb-3">
                    <div>
                      <h4 className="font-serif text-xl font-semibold text-[#8F6B24] dark:text-[#E5C67E]">
                        {quoteData.agentPersona.agentName}
                      </h4>
                      <p className="text-xs text-[#524B42] dark:text-[#B6AFA4]">
                        Asistente entrenado para {quoteData.businessName}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
                    {agentMessages.map((m) => (
                      <div
                        key={m.id}
                        className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-sm px-4 py-2.5 text-sm leading-relaxed ${
                            m.role === 'user'
                              ? 'bg-[#1A756D] dark:bg-[#48CFCB] font-medium text-white dark:text-[#0D0C10]'
                              : 'border border-[#C5A059]/20 bg-white dark:bg-[#15141B] text-[#18161C] dark:text-[#F5EFE6]'
                          }`}
                        >
                          {m.text}
                        </div>
                      </div>
                    ))}
                    {agentLoading && (
                      <div className="flex items-center gap-2 text-xs text-[#1A756D] dark:text-[#48CFCB]">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        <span>Escribiendo respuesta...</span>
                      </div>
                    )}
                    <div ref={agentEndRef} />
                  </div>

                  {/* Starter Suggested Questions */}
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-[#C5A059]/15 pt-4">
                    {quoteData.agentPersona.suggestedQuestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendAgentMessage(q)}
                        disabled={agentLoading}
                        className="min-h-[40px] rounded-sm border border-[#C5A059]/35 bg-white dark:bg-[#15141B] px-3 py-1.5 text-xs text-[#18161C] dark:text-[#D8D1C7] transition-colors hover:border-[#C5A059] hover:text-[#8F6B24] dark:hover:text-[#E5C67E]"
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
                    className="mt-3 flex gap-2.5"
                  >
                    <input
                      type="text"
                      value={agentInput}
                      onChange={(e) => setAgentInput(e.target.value)}
                      placeholder={`Escribe una pregunta como cliente de ${quoteData.businessName}...`}
                      className="min-h-[44px] flex-1 rounded-sm border border-[#C5A059]/30 bg-white dark:bg-[#15141B] px-4 py-2 text-sm text-[#18161C] dark:text-[#F5EFE6] placeholder:text-[#8B847A] focus:border-[#C5A059] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={agentLoading}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[#C5A059] px-5 py-2 text-sm font-semibold text-[#0D0C10] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E5C67E] disabled:opacity-60"
                    >
                      <span>Probar</span>
                      <Send className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </form>

                  {agentError && (
                    <p role="alert" className="mt-3 text-xs font-medium text-[#8F6B24] dark:text-[#E5C67E]">
                      {agentError}
                    </p>
                  )}
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
