import { useEffect, useRef, useState } from 'react';
import { Bot, X, Send, Loader2, ArrowRight, MessageCircle } from 'lucide-react';
import { CHAMANIA_CONTACT } from '../config/contact';
import {
  LEXY_QUICK_CHIPS,
  LEXY_WELCOME_MESSAGE,
  MAX_GEMINI_FALLBACK_PER_SESSION,
  buildGeneralWhatsappUrl,
  matchLexyLocalIntent,
  type LexyAction,
} from '../utils/lexyEngine';

interface ConciergeMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  action?: LexyAction;
}

interface LexyFloatingChatProps {
  open: boolean;
  onClose: () => void;
  onGoToQuote: () => void;
  onGoToSanctuary: () => void;
}

const SESSION_QUOTA_KEY = 'chamania_lexy_gemini_used_v1';

function readSessionFallbackCount(): number {
  try {
    const raw = window.sessionStorage.getItem(SESSION_QUOTA_KEY);
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 ? num : 0;
  } catch {
    return 0;
  }
}

function writeSessionFallbackCount(count: number): void {
  try {
    window.sessionStorage.setItem(SESSION_QUOTA_KEY, String(count));
  } catch {
    // Ignore storage restriction
  }
}

export function LexyFloatingChat({
  open,
  onClose,
  onGoToQuote,
  onGoToSanctuary,
}: LexyFloatingChatProps) {
  const [messages, setMessages] = useState<ConciergeMessage[]>([
    {
      id: 'concierge-welcome',
      role: 'assistant',
      text: LEXY_WELCOME_MESSAGE,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [geminiUsedCount, setGeminiUsedCount] = useState<number>(() => readSessionFallbackCount());

  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 120);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  if (!open) return null;

  const remainingGemini = Math.max(0, MAX_GEMINI_FALLBACK_PER_SESSION - geminiUsedCount);

  const handleActionClick = (action: LexyAction) => {
    if (action.type === 'scroll-quote') {
      onClose();
      onGoToQuote();
      return;
    }
    if (action.type === 'scroll-sanctuary') {
      onClose();
      onGoToSanctuary();
    }
  };

  const sendMessage = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || loading) return;

    const userMessage: ConciergeMessage = {
      id: `lc-u-${Date.now()}`,
      role: 'user',
      text: clean,
    };

    setInput('');
    setError('');

    // CAPA 1: Motor determinista local instantáneo (0ms, 0 tokens)
    const localMatch = matchLexyLocalIntent(clean);
    if (localMatch) {
      setMessages((prev) => [
        ...prev,
        userMessage,
        {
          id: `lc-local-${Date.now()}`,
          role: 'assistant',
          text: localMatch.reply,
          action: localMatch.action,
        },
      ]);
      return;
    }

    // CAPA 2: Respaldo controlado con Gemini (máximo 5 mensajes por sesión de navegador)
    if (geminiUsedCount >= MAX_GEMINI_FALLBACK_PER_SESSION) {
      setMessages((prev) => [
        ...prev,
        userMessage,
        {
          id: `lc-cap-${Date.now()}`,
          role: 'assistant',
          text: `Alcanzaste el límite de ${MAX_GEMINI_FALLBACK_PER_SESSION} consultas abiertas con IA por sesión. Puedes cotizar tu portal al instante o escribirnos a ${CHAMANIA_CONTACT.email}.`,
          action: {
            label: 'Ir al cotizador interactivo',
            type: 'scroll-quote',
          },
        },
      ]);
      return;
    }

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const response = await fetch('/api/chamania-concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const raw = await response.text();
      let data: { reply?: string; error?: string } = {};
      try {
        data = JSON.parse(raw) as { reply?: string; error?: string };
      } catch {
        data = {};
      }

      if (!response.ok) {
        setError(data.error || 'No se pudo obtener respuesta de Lexy_IA en este momento.');
        return;
      }

      const nextUsed = geminiUsedCount + 1;
      setGeminiUsedCount(nextUsed);
      writeSessionFallbackCount(nextUsed);

      setMessages((prev) => [
        ...prev,
        {
          id: `lc-a-${Date.now()}`,
          role: 'assistant',
          text:
            data.reply ||
            `Puedes diseñar tu portal en la sección principal o escribirnos a ${CHAMANIA_CONTACT.email}.`,
          action: {
            label: 'Ir al cotizador interactivo',
            type: 'scroll-quote',
          },
        },
      ]);
    } catch {
      setError('Error de conexión con Lexy_IA. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Chat especialista con Lexy_IA"
      className="fixed bottom-20 right-4 sm:bottom-22 sm:right-6 z-50 flex w-[calc(100vw-2rem)] max-w-[390px] flex-col overflow-hidden rounded-xl border border-[#C5A059]/45 bg-[#FAF8F3] dark:bg-[#15141B] text-[#1C1917] dark:text-[#F5EFE6] shadow-[0_18px_50px_rgba(0,0,0,0.3)] dark:shadow-[0_20px_56px_rgba(0,0,0,0.75)]"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#C5A059]/25 bg-white dark:bg-[#0D0C10] px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C5A059]/40 bg-[#FAF8F3] dark:bg-[#15141B] text-[#1A756D] dark:text-[#48CFCB]">
            <Bot className="h-4 w-4" aria-hidden="true" />
            <span
              className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#48CFCB] ring-2 ring-white dark:ring-[#0D0C10]"
              aria-hidden="true"
            />
          </span>
          <div className="min-w-0">
            <p className="font-serif text-base font-semibold text-[#9A6B26] dark:text-[#E5C67E] truncate">
              Lexy_IA · Chamania Studio
            </p>
            <p className="text-[11px] text-[#5A5247] dark:text-[#B6AFA4] truncate">
              Guía inmediata · Respuestas al instante
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar chat de Lexy_IA"
          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md text-[#5A5247] dark:text-[#B6AFA4] transition-colors hover:bg-black/5 dark:hover:bg-white/5 hover:text-[#1C1917] dark:hover:text-[#F5EFE6]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Messages */}
      <div
        ref={listRef}
        className="max-h-[300px] min-h-[200px] space-y-3 overflow-y-auto px-4 py-3.5"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-[#C5A059] font-medium text-[#0D0C10]'
                  : 'border border-[#C5A059]/25 bg-white dark:bg-[#0D0C10] text-[#1C1917] dark:text-[#F5EFE6]'
              }`}
            >
              <p className={msg.role === 'assistant' ? 'text-justify hyphens-auto' : ''}>
                {msg.text}
              </p>

              {msg.action && (
                <div className="mt-2.5 border-t border-[#C5A059]/15 pt-2">
                  {msg.action.type === 'whatsapp' ? (
                    <a
                      href={msg.action.href || buildGeneralWhatsappUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#1A756D] dark:border-[#48CFCB]/70 bg-[#1A756D]/10 dark:bg-[#48CFCB]/12 px-3 py-1.5 text-xs font-semibold text-[#1A756D] dark:text-[#48CFCB] transition-colors hover:bg-[#1A756D] hover:text-white dark:hover:bg-[#48CFCB] dark:hover:text-[#0D0C10]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{msg.action.label}</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleActionClick(msg.action!)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#C5A059]/50 bg-[#FAF8F3] dark:bg-[#15141B] px-3 py-1.5 text-xs font-semibold text-[#9A6B26] dark:text-[#E5C67E] transition-colors hover:bg-[#C5A059] hover:text-[#0D0C10]"
                    >
                      <span>{msg.action.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-[#1A756D] dark:text-[#48CFCB]">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            <span>Consultando asistente...</span>
          </div>
        )}
      </div>

      {/* 4 Quick-Reply Chips (Layer 1 instant 0ms) */}
      <div className="border-t border-[#C5A059]/15 bg-white/60 dark:bg-[#0D0C10]/60 px-3.5 py-2.5">
        <div className="grid grid-cols-2 gap-1.5">
          {LEXY_QUICK_CHIPS.map((topic) => (
            <button
              key={topic}
              type="button"
              disabled={loading}
              onClick={() => void sendMessage(topic)}
              className="rounded-md border border-[#C5A059]/30 bg-white dark:bg-[#15141B] px-2.5 py-1.5 text-left text-[11px] font-medium text-[#5A5247] dark:text-[#D8D1C7] transition-colors hover:border-[#C5A059] hover:text-[#9A6B26] dark:hover:text-[#E5C67E] disabled:opacity-50"
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      {/* Input & Quote Shortcut */}
      <div className="border-t border-[#C5A059]/20 bg-white dark:bg-[#0D0C10] p-3">
        {error && (
          <p role="alert" className="mb-2 text-xs font-medium text-[#9A6B26] dark:text-[#E5C67E]">
            {error}
          </p>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Escribe tu duda (precios, CoDi, tiempos)..."
            className="min-h-[42px] flex-1 rounded-md border border-[#C5A059]/35 bg-[#FAF8F3] dark:bg-[#15141B] px-3 py-1.5 text-xs sm:text-sm text-[#1C1917] dark:text-[#F5EFE6] placeholder:text-[#8B847A] focus:border-[#C5A059] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Enviar pregunta"
            className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-md bg-[#C5A059] text-[#0D0C10] transition-colors hover:bg-[#D7B673] disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
          <span className="text-[#5A5247] dark:text-[#B6AFA4] tabular-nums">
            Consultas IA abiertas: {remainingGemini}/{MAX_GEMINI_FALLBACK_PER_SESSION}
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onGoToQuote();
            }}
            className="inline-flex items-center gap-1 font-medium text-[#1A756D] dark:text-[#48CFCB] hover:underline"
          >
            <span>Cotizador</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
