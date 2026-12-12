import { useEffect, useState } from 'react';
import { ArrowRight, ExternalLink, Smartphone, Bot, X } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { LegalModal } from './components/PrivacyModal';
import { ContactDrawer } from './components/ContactDrawer';
import { LivePortalStudio } from './components/LivePortalStudio';
import { SharedPortalView } from './components/SharedPortalView';
import { LexyFloatingChat } from './components/LexyFloatingChat';
import {
  CHAMANIA_CONTACT,
  HOW_IT_WORKS_STEPS,
  SANCTUARY_HIGHLIGHTS,
  SERVICE_CARDS,
} from './config/contact';
import { decodePortalConfigFromQuery, type SharedPortalConfig } from './utils/portalExport';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [showcaseDark, setShowcaseDark] = useState(false);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [lexyChatOpen, setLexyChatOpen] = useState(false);
  const [sharedPortal, setSharedPortal] = useState<SharedPortalConfig | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const encoded = params.get('portal');
    return encoded ? decodePortalConfigFromQuery(encoded) : null;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    setShowcaseDark(isDark);
  }, [isDark]);

  const handleExitSharedPortal = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('portal');
    window.history.replaceState({}, '', url.pathname + url.search);
    setSharedPortal(null);
  };

  const handleGoToQuoteSection = () => {
    const quoteSection = document.getElementById('pruebalo');
    if (quoteSection) {
      quoteSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      const input = document.getElementById('lexy-answer-input') as HTMLInputElement | null;
      input?.focus({ preventScroll: true });
    }, 400);
  };

  const handleGoToSanctuarySection = () => {
    const sanctuarySection = document.getElementById('case-study');
    if (sanctuarySection) {
      sanctuarySection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (sharedPortal) {
    return <SharedPortalView config={sharedPortal} onExit={handleExitSharedPortal} />;
  }

  return (
    <div
      id="inicio"
      className="min-h-screen chamania-watercolor-canvas text-[#1C1917] dark:text-[#F5EFE6] transition-colors duration-200"
    >
      <Navbar
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onOpenContact={() => setContactOpen(true)}
        onOpenPrivacy={() => setLegalModal('privacy')}
        onOpenTerms={() => setLegalModal('terms')}
      />

      <main>
        {/* 1. HERO EDITORIAL ABIERTO Y RESPIRABLE (SIN LOGO REPETIDO) */}
        <section className="mx-auto max-w-6xl px-5 pt-8 pb-12 sm:px-8 sm:pt-12 sm:pb-16 lg:px-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div className="flex flex-col items-start lg:col-span-8">
              <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#9A6B26] dark:text-[#C5A059]">
                Portales Web · Apps · Asistentes con IA
              </p>

              <h1
                className="mt-3 max-w-3xl font-serif font-semibold tracking-tight text-left text-[#1C1917] dark:text-[#F5EFE6]"
                style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.65rem)', lineHeight: 1.08 }}
              >
                Tu portal web y asistente inteligente, listos en minutos.
              </h1>

              <p className="mt-5 max-w-xl text-sm sm:text-base font-normal leading-relaxed text-[#6B6257] dark:text-[#A39B8E]">
                Cotiza, activa tu prototipo por $1 MXN vía CoDi y descárgalo listo en HTML.
              </p>

              <div className="mt-8">
                <a
                  href="#pruebalo"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#C5A059] bg-[#C5A059] px-7 py-2.5 text-sm font-semibold text-[#0D0C10] whitespace-nowrap transition-colors duration-150 hover:bg-[#D7B673] hover:border-[#D7B673] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A059]"
                >
                  <span>Diseñar mi prototipo</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-4 border-t border-[#C5A059]/20 pt-5 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
              <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#9A6B26] dark:text-[#C5A059]">
                Ruta en vivo
              </p>
              <dl className="mt-4 divide-y divide-[#C5A059]/20 border-t border-b border-[#C5A059]/20 text-xs sm:text-[13px]">
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-mono text-[11px] text-[#9A6B26] dark:text-[#C5A059]">01</dt>
                  <dd className="flex-1 text-left text-[#5A5247] dark:text-[#C4BDB2]">
                    Entrevista breve con Lexy_IA sobre tu marca
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-mono text-[11px] text-[#9A6B26] dark:text-[#C5A059]">02</dt>
                  <dd className="flex-1 text-left text-[#5A5247] dark:text-[#C4BDB2]">
                    Activa y mira tu prototipo en vivo ($1 MXN)
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-mono text-[11px] text-[#9A6B26] dark:text-[#C5A059]">03</dt>
                  <dd className="flex-1 text-left text-[#5A5247] dark:text-[#C4BDB2]">
                    Descarga tu código HTML, cotiza e inicia tu pedido
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* 2. HERRAMIENTA FUNCIONAL EN VIVO (#pruebalo) */}
        <div className="border-t border-b border-[#C5A059]/20 bg-[#F3EFE6]/45 dark:bg-[#15141B]/35">
          <LivePortalStudio />
        </div>

        {/* 3. CATÁLOGO DE SOLUCIONES Y COMPLEMENTOS */}
        <section
          id="servicios"
          className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10"
        >
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-left text-[#9A6B26] dark:text-[#C5A059]">
              Catálogo Comercial
            </p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-left text-[#1C1917] dark:text-[#F5EFE6]">
              Arquitecturas y Complementos
            </h2>
            <p className="mt-2.5 text-xs sm:text-sm font-normal leading-relaxed text-[#6B6257] dark:text-[#9E9689]">
              Soluciones modulares listas para operar en México con asistentes de inteligencia artificial y cobros directos con CoDi.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 items-stretch">
            {SERVICE_CARDS.map((card) => (
              <article
                key={card.id}
                className={`flex h-full flex-col justify-between rounded-2xl border p-7 sm:p-8 backdrop-blur-xs transition-colors duration-150 ${
                  card.highlighted
                    ? 'border-[#C5A059]/50 bg-white/85 dark:bg-[#15141B]/80'
                    : 'border-[#C5A059]/25 bg-white/70 dark:bg-[#15141B]/60 hover:border-[#C5A059]/45'
                }`}
              >
                <div>
                  <p className="text-xs font-medium text-left tabular-nums text-[#9A6B26] dark:text-[#C5A059]">
                    {card.tag}
                  </p>
                  <h3 className="mt-2 font-serif text-xl sm:text-2xl font-semibold leading-snug text-left text-[#1C1917] dark:text-[#F5EFE6]">
                    {card.title}
                  </h3>
                  <p className="mt-3 text-xs sm:text-sm font-normal leading-relaxed text-left text-[#6B6257] dark:text-[#A39B8E]">
                    {card.description}
                  </p>
                </div>

                <p className="mt-6 border-t border-[#C5A059]/15 pt-4 text-xs font-medium text-left text-[#9A6B26] dark:text-[#C5A059]">
                  {card.footer}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 4. CÓMO FUNCIONA */}
        <section
          id="como-funciona"
          className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10"
        >
          <div>
            <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#9A6B26] dark:text-[#C5A059]">
              Proceso en Vivo
            </p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
              Cómo funciona
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 items-stretch">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <article
                key={step.number}
                className="flex h-full flex-col justify-between rounded-2xl border border-[#C5A059]/25 bg-white/70 dark:bg-[#15141B]/60 p-6 backdrop-blur-xs"
              >
                <div>
                  <span className="block font-serif text-2xl font-semibold text-[#9A6B26] dark:text-[#C5A059] tabular-nums">
                    {step.number}
                  </span>
                  <h3 className="mt-2.5 font-serif text-xl font-semibold leading-snug text-left text-[#1C1917] dark:text-[#F5EFE6]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-[13px] font-normal leading-relaxed text-left text-[#6B6257] dark:text-[#A39B8E]">
                    {step.description}
                  </p>
                </div>

                <p className="mt-6 border-t border-[#C5A059]/15 pt-3.5 text-[11px] font-medium text-left text-[#6B6257] dark:text-[#9E9689]">
                  {step.detail}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 5. CASO REAL — CHAMANIA · SMART SANCTUARY */}
        <section
          id="case-study"
          className="border-t border-b border-[#C5A059]/20 bg-[#F3EFE6]/45 dark:bg-[#15141B]/35 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
            <div className="rounded-2xl border border-[#C5A059]/25 bg-white/75 dark:bg-[#15141B]/65 p-6 sm:p-10 lg:p-12 backdrop-blur-xs">
              <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-center lg:gap-12">
                {/* Columna Izquierda: Marco móvil limpio sin sombras densas */}
                <div className="md:col-span-5 flex flex-col items-center">
                  <div className="w-full max-w-[240px] rounded-[28px] border border-[#C5A059]/30 bg-[#121117] p-2">
                    <div className="mx-auto mb-1.5 h-1 w-12 rounded-full bg-white/15" aria-hidden="true" />
                    <div className="aspect-[1/2] w-full overflow-hidden rounded-[20px] bg-[#0D0C10]">
                      <img
                        src={
                          showcaseDark
                            ? CHAMANIA_CONTACT.appScreenshotDark
                            : CHAMANIA_CONTACT.appScreenshotLight
                        }
                        alt={
                          showcaseDark
                            ? 'Captura de Chamania · Smart Sanctuary en Modo Obsidiana'
                            : 'Captura de Chamania · Smart Sanctuary en Modo Luz'
                        }
                        className="h-full w-full object-cover object-[50%_43%]"
                      />
                    </div>
                  </div>

                  <div className="mt-4 inline-flex items-center gap-1 rounded-xl border border-[#C5A059]/25 bg-[#FAF8F3]/80 dark:bg-[#0D0C10]/70 p-1">
                    <button
                      type="button"
                      onClick={() => setShowcaseDark(true)}
                      className={`min-h-[38px] rounded-lg px-3.5 text-xs font-medium whitespace-nowrap transition-colors ${
                        showcaseDark
                          ? 'bg-[#C5A059] text-[#0D0C10] font-semibold'
                          : 'text-[#6B6257] dark:text-[#9E9689] hover:text-[#1C1917] dark:hover:text-[#F5EFE6]'
                      }`}
                    >
                      Modo Obsidiana
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowcaseDark(false)}
                      className={`min-h-[38px] rounded-lg px-3.5 text-xs font-medium whitespace-nowrap transition-colors ${
                        !showcaseDark
                          ? 'bg-[#C5A059] text-[#0D0C10] font-semibold'
                          : 'text-[#6B6257] dark:text-[#9E9689] hover:text-[#1C1917] dark:hover:text-[#F5EFE6]'
                      }`}
                    >
                      Modo Luz
                    </button>
                  </div>
                </div>

                {/* Columna Derecha */}
                <div className="md:col-span-7 flex h-full flex-col justify-between gap-6">
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-left text-[#9A6B26] dark:text-[#C5A059]">
                      Caso Real en Producción
                    </p>
                    <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-left text-[#1C1917] dark:text-[#F5EFE6]">
                      {CHAMANIA_CONTACT.caseStudyName}
                    </h2>
                    <p className="mt-3 text-xs sm:text-sm font-normal leading-relaxed text-left text-[#6B6257] dark:text-[#A39B8E]">
                      Un santuario digital de gestión emocional, productividad consciente y
                      espiritualidad tolteca. Acompaña cada día a través de 18 santuarios ilustrados
                      para la calma, la reflexión y el enfoque, operando en privacidad total: sin
                      cuentas obligatorias, sin rastreo y sin anuncios.
                    </p>

                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 items-stretch">
                      {SANCTUARY_HIGHLIGHTS.map((item) => (
                        <article
                          key={item.title}
                          className="flex h-full flex-col justify-between rounded-2xl border border-[#C5A059]/20 bg-[#FAF8F3]/70 dark:bg-[#0D0C10]/55 p-4"
                        >
                          <h3 className="font-serif text-base font-semibold text-left text-[#9A6B26] dark:text-[#C5A059]">
                            {item.title}
                          </h3>
                          <p className="mt-1.5 text-xs font-normal leading-relaxed text-left text-[#6B6257] dark:text-[#A39B8E]">
                            {item.detail}
                          </p>
                        </article>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 border-t border-[#C5A059]/20 pt-5 sm:grid-cols-2">
                    <a
                      href={CHAMANIA_CONTACT.googlePlayUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#C5A059] bg-[#C5A059] px-4 py-2 text-xs sm:text-sm font-semibold text-[#0D0C10] whitespace-nowrap transition-colors hover:bg-[#D7B673]"
                    >
                      <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Google Play</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={() => setLegalModal('privacy')}
                      className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-[#C5A059]/30 px-4 py-2 text-xs sm:text-sm font-medium text-[#1C1917] dark:text-[#E5C67E] whitespace-nowrap transition-colors hover:border-[#C5A059] hover:bg-[#C5A059]/10"
                    >
                      Aviso de Privacidad
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 6. FOOTER SOBRIO */}
      <footer className="border-t border-[#C5A059]/20 bg-[#FAF8F3]/80 dark:bg-[#0D0C10] pt-10 pb-24 sm:pb-12">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 sm:px-8 lg:px-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="h-8 w-8 overflow-hidden rounded-full border border-[#C5A059]/35 bg-[#FAF8F3] dark:bg-[#0D0C10] shrink-0">
              <img
                src={isDark ? CHAMANIA_CONTACT.logoDark : CHAMANIA_CONTACT.logoLight}
                alt="Chamania"
                className="h-full w-full scale-[1.08] object-cover"
              />
            </span>
            <span className="font-serif text-base font-semibold tracking-[0.2em] text-[#1C1917] dark:text-[#E5C67E]">
              {CHAMANIA_CONTACT.brandName}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#6B6257] dark:text-[#9E9689]">
            <a
              href={`mailto:${CHAMANIA_CONTACT.email}`}
              className="py-1 transition-colors hover:text-[#1C1917] dark:hover:text-[#F5EFE6]"
            >
              {CHAMANIA_CONTACT.email}
            </a>
            <a
              href={CHAMANIA_CONTACT.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 transition-colors hover:text-[#1C1917] dark:hover:text-[#F5EFE6]"
            >
              Instagram
            </a>
            <a
              href={CHAMANIA_CONTACT.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 transition-colors hover:text-[#1C1917] dark:hover:text-[#F5EFE6]"
            >
              Facebook
            </a>
            <a
              href={CHAMANIA_CONTACT.studioPrivacyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 underline underline-offset-4 transition-colors hover:text-[#9A6B26] dark:hover:text-[#C5A059]"
            >
              Privacidad Sitio
            </a>
            <a
              href={CHAMANIA_CONTACT.privacyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 underline underline-offset-4 transition-colors hover:text-[#9A6B26] dark:hover:text-[#C5A059]"
            >
              Privacidad App
            </a>
          </div>
        </div>
      </footer>

      {/* Independent Floating Lexy_IA Concierge Widget & Access Button */}
      <LexyFloatingChat
        open={lexyChatOpen}
        onClose={() => setLexyChatOpen(false)}
        onGoToQuote={handleGoToQuoteSection}
        onGoToSanctuary={handleGoToSanctuarySection}
      />

      <button
        type="button"
        onClick={() => setLexyChatOpen((prev) => !prev)}
        aria-expanded={lexyChatOpen}
        aria-label={lexyChatOpen ? 'Cerrar chat con Lexy_IA' : 'Abrir chat especialista con Lexy_IA'}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C5A059]/60 bg-[#15141B]/95 px-4 py-2 text-xs sm:text-sm font-medium text-[#E5C67E] backdrop-blur-md transition-colors hover:border-[#C5A059] hover:bg-[#1D1B26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
      >
        <span className="h-2 w-2 rounded-full bg-[#48CFCB] shrink-0" aria-hidden="true" />
        {lexyChatOpen ? (
          <X className="h-4 w-4 text-[#C5A059] shrink-0" aria-hidden="true" />
        ) : (
          <Bot className="h-4 w-4 text-[#C5A059] shrink-0" aria-hidden="true" />
        )}
        <span>Lexy_IA</span>
      </button>

      <ContactDrawer open={contactOpen} onClose={() => setContactOpen(false)} />
      <LegalModal mode={legalModal} onClose={() => setLegalModal(null)} />
    </div>
  );
}
