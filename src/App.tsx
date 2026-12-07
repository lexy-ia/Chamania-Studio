import { useEffect, useState } from 'react';
import { ArrowRight, ExternalLink, Smartphone, ShieldCheck, Bot } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { LegalModal } from './components/PrivacyModal';
import { ContactDrawer } from './components/ContactDrawer';
import { LivePortalStudio } from './components/LivePortalStudio';
import { SharedPortalView } from './components/SharedPortalView';
import {
  CHAMANIA_CONTACT,
  HOW_IT_WORKS_STEPS,
  SANCTUARY_HIGHLIGHTS,
  SERVICE_CARDS,
} from './config/contact';
import { decodePortalConfigFromQuery, type SharedPortalConfig } from './utils/portalExport';

const HERO_FLOW_STEPS = [
  {
    step: '01',
    title: 'Entrevista de 6 preguntas con Lexy_IA',
    detail: 'Diagnóstico del giro, objetivo y funcionalidades.',
  },
  {
    step: '02',
    title: 'Cotización y arquitectura',
    detail: 'Propuesta técnica con folio único y diseño a medida.',
  },
  {
    step: '03',
    title: 'Cobro CoDi $1.00 MXN vía Pey',
    detail: 'Notificación push directa a tu app bancaria sin comisiones.',
  },
  {
    step: '04',
    title: 'Portal web + Agente IA desbloqueados al instante',
    detail: 'Vista navegable, enlace compartible y código HTML listo.',
  },
];

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [showcaseDark, setShowcaseDark] = useState(true);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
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

  const handleOpenLexyChat = () => {
    const chatBox = document.getElementById('lexy-chat-box');
    if (chatBox) {
      chatBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    window.setTimeout(() => {
      const input = document.getElementById('lexy-answer-input') as HTMLInputElement | null;
      input?.focus({ preventScroll: true });
    }, 350);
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
        {/* 1. HERO CON ALINEACIÓN ESTRICTA SOBRE EJE IZQUIERDO + CONSOLA DE FLUJO 4:5 */}
        <section className="mx-auto max-w-6xl px-4 pt-8 pb-14 sm:px-6 sm:pt-12 sm:pb-20 lg:px-8 lg:pt-14">
          <div className="grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-12 lg:items-center">
            {/* Left Vertical Axis: Logo badge -> Tagline -> H1 -> Description -> Buttons */}
            <div className="flex flex-col items-start lg:col-span-7">
              <div className="mb-5 flex items-center gap-3.5">
                <div className="h-12 w-12 overflow-hidden rounded-full border border-[#C5A059]/45 bg-[#0D0C10] shrink-0">
                  <img
                    src={isDark ? CHAMANIA_CONTACT.logoDark : CHAMANIA_CONTACT.logoLight}
                    alt="Logotipo Chamania"
                    className="h-full w-full scale-[1.08] object-cover"
                  />
                </div>
                <p className="font-serif text-lg sm:text-xl italic text-[#9A6B26] dark:text-[#E5C67E]">
                  {CHAMANIA_CONTACT.tagline}
                </p>
              </div>

              <h1
                className="max-w-xl font-serif font-semibold tracking-tight text-left text-[#1C1917] dark:text-[#F5EFE6]"
                style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.3rem)', lineHeight: 1.08 }}
              >
                Tu portal web y asistente inteligente, listos en minutos.
              </h1>

              <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-justify hyphens-auto text-[#5A5247] dark:text-[#D8D1C7]">
                Responde algunas preguntas sobre tu empresa, activa tu cotización y con un anticipo
                simbólico de $1.00 MXN vía CoDi sin comisiones, obtén al instante el prototipo de tu
                sitio listo para probar en tiempo real y descargar el código en html.
              </p>

              <div className="mt-7 flex w-full flex-col gap-3 sm:mt-8 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <a
                  href="#pruebalo"
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-md border border-[#C5A059] bg-[#C5A059] px-6 py-2.5 text-sm font-semibold text-[#0D0C10] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#D7B673] hover:border-[#D7B673] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A059]"
                >
                  <span>Diseñar mi prototipo</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <a
                  href="#case-study"
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center rounded-md border border-[#C5A059]/45 px-5 py-2.5 text-sm font-medium text-[#1C1917] dark:text-[#E5C67E] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#C5A059] hover:bg-[#C5A059]/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A059]"
                >
                  Conocer Smart Sanctuary
                </a>
              </div>
            </div>

            {/* Right Column: Live Flow Console (Fixed 4:5 aspect on desktop, fluid height on mobile) */}
            <div className="lg:col-span-5">
              <div className="mx-auto flex min-h-[400px] lg:aspect-[4/5] lg:max-h-[460px] w-full flex-col justify-between rounded-lg border border-[#C5A059]/35 bg-white dark:bg-[#15141B] p-5 sm:p-7 lg:mx-0">
                <div>
                  <div className="flex items-center justify-between border-b border-[#C5A059]/20 pb-3.5">
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#1A756D] dark:text-[#48CFCB]">
                      Vista previa del flujo Chamania
                    </p>
                    <span className="font-mono text-xs text-[#9A6B26] dark:text-[#E5C67E] tabular-nums">
                      $1.00 MXN CoDi
                    </span>
                  </div>

                  <ol className="mt-5 space-y-4">
                    {HERO_FLOW_STEPS.map((item) => (
                      <li
                        key={item.step}
                        className="flex items-start gap-3.5 border-b border-[#C5A059]/12 pb-3.5 last:border-b-0 last:pb-0"
                      >
                        <span className="font-serif text-xl font-semibold text-[#9A6B26] dark:text-[#E5C67E] tabular-nums shrink-0">
                          {item.step}
                        </span>
                        <div>
                          <p className="text-sm font-semibold leading-snug text-[#1C1917] dark:text-[#F5EFE6]">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#5A5247] dark:text-[#B6AFA4]">
                            {item.detail}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="border-t border-[#C5A059]/20 pt-4">
                  <a
                    href="#pruebalo"
                    className="inline-flex min-h-[44px] w-full items-center justify-between rounded-md border border-[#1A756D]/40 dark:border-[#48CFCB]/40 bg-[#F3EFE6] dark:bg-[#161D22] px-4 py-2 text-xs sm:text-sm font-medium text-[#1A756D] dark:text-[#48CFCB] transition-colors hover:border-[#48CFCB]"
                  >
                    <span>Iniciar demo interactiva abajo</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. HERRAMIENTA FUNCIONAL EN VIVO (#pruebalo) */}
        <div className="border-t border-b border-[#C5A059]/20 bg-[#F3EFE6]/70 dark:bg-[#15141B]/45">
          <LivePortalStudio />
        </div>

        {/* 3. CATÁLOGO DE SOLUCIONES Y COMPLEMENTOS (4 TARJETAS ALINEADAS) */}
        <section
          id="servicios"
          className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-left text-[#9A6B26] dark:text-[#C5A059]">
              Catálogo Comercial
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-left text-[#1C1917] dark:text-[#F5EFE6]">
              Arquitecturas y Complementos
            </h2>
            <p className="mt-3 text-base leading-relaxed text-justify hyphens-auto text-[#5A5247] dark:text-[#B6AFA4]">
              Soluciones modulares listas para operar en México con asistentes de inteligencia
              artificial y cobros CoDi sin comisiones.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 items-stretch">
            {SERVICE_CARDS.map((card) => (
              <article
                key={card.id}
                className={`flex h-full flex-col justify-between rounded-lg bg-white dark:bg-[#15141B] p-6 transition-colors duration-150 ${
                  card.highlighted
                    ? 'border-2 border-[#C5A059] ring-1 ring-[#C5A059]/25'
                    : 'border border-[#C5A059]/30 hover:border-[#C5A059]/60'
                }`}
              >
                <div>
                  <p className="text-xs font-semibold text-left tabular-nums text-[#1A756D] dark:text-[#48CFCB]">
                    {card.tag}
                  </p>
                  <h3 className="mt-2 min-h-[3.5rem] font-serif text-2xl font-semibold leading-tight text-left text-[#1C1917] dark:text-[#F5EFE6]">
                    {card.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-justify hyphens-auto text-[#5A5247] dark:text-[#D8D1C7]">
                    {card.description}
                  </p>
                </div>

                <p
                  className={`mt-6 border-t pt-4 text-xs font-medium text-left ${
                    card.highlighted
                      ? 'border-[#C5A059]/35 text-[#9A6B26] dark:text-[#E5C67E]'
                      : 'border-[#C5A059]/20 text-[#9A6B26] dark:text-[#E5C67E]'
                  }`}
                >
                  {card.footer}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 4. CÓMO FUNCIONA (4 TARJETAS NUMERADAS SIMÉTRICAS + VERIFICACIÓN PEY) */}
        <section
          id="como-funciona"
          className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#1A756D] dark:text-[#48CFCB]">
              Proceso en Vivo
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
              Cómo funciona
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 items-stretch">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <article
                key={step.number}
                className="flex h-full flex-col justify-between rounded-lg border border-[#C5A059]/30 bg-white dark:bg-[#15141B] p-6"
              >
                <div>
                  <span className="block font-serif text-3xl font-semibold text-[#9A6B26] dark:text-[#E5C67E] tabular-nums">
                    {step.number}
                  </span>
                  <h3 className="mt-3 min-h-[3.5rem] font-serif text-2xl font-semibold leading-tight text-left text-[#1C1917] dark:text-[#F5EFE6]">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-justify hyphens-auto text-[#5A5247] dark:text-[#D8D1C7]">
                    {step.description}
                  </p>
                </div>

                <p className="mt-6 border-t border-[#C5A059]/20 pt-4 text-xs font-medium text-left text-[#1A756D] dark:text-[#48CFCB]">
                  {step.detail}
                </p>
              </article>
            ))}
          </div>

          {/* Highlighted Verification Card: CoDi via Pey API */}
          <div className="mt-8 rounded-lg border border-[#1A756D]/40 dark:border-[#48CFCB]/40 bg-[#F3EFE6] dark:bg-[#161D22] p-6 sm:p-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-left text-[#1A756D] dark:text-[#48CFCB]">
                  <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>Integración Productiva Verificada ($1.00 MXN vía CoDi · API de Pey)</span>
                </div>
                <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-justify hyphens-auto text-[#1C1917] dark:text-[#D8D1C7]">
                  Conexión directa con el endpoint oficial <code className="font-mono text-xs">/codi/pn</code> de Pey para
                  enviar solicitudes push a la aplicación bancaria del cliente y validar eventos{' '}
                  <code className="font-mono text-xs">codi.pn.payment_received</code> mediante firma HMAC en tiempo real.
                </p>
              </div>

              <a
                href="#pruebalo"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#1A756D] dark:border-[#48CFCB] bg-[#1A756D] dark:bg-[#48CFCB] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#0D0C10] whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
              >
                <span>Probar flujo CoDi</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* 5. CASO REAL — CHAMANIA · SMART SANCTUARY (TARJETA EDITORIAL MAESTRA 2 COLUMNAS) */}
        <section
          id="case-study"
          className="border-t border-b border-[#C5A059]/20 bg-[#F3EFE6]/70 dark:bg-[#15141B]/55 py-14 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-xl border border-[#C5A059]/30 bg-white dark:bg-[#15141B] p-5 sm:p-10 lg:p-12">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
                {/* Columna Izquierda: Marco de dispositivo móvil limpio y estilizado sin doble barra de estado */}
                <div className="lg:col-span-5 flex flex-col items-center">
                  <div className="w-full max-w-[264px] rounded-[32px] border border-[#C5A059]/45 bg-[#121117] p-2.5 shadow-[0_18px_48px_rgba(0,0,0,0.22)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.6)]">
                    <div className="mx-auto mb-2 h-1 w-14 rounded-full bg-white/15" aria-hidden="true" />
                    <div className="aspect-[1/2] w-full overflow-hidden rounded-[22px] bg-[#0D0C10]">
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

                  <div className="mt-5 inline-flex items-center gap-2 rounded-md border border-[#C5A059]/25 bg-[#FAF8F3] dark:bg-[#0D0C10] p-1">
                    <button
                      type="button"
                      onClick={() => setShowcaseDark(true)}
                      className={`min-h-[40px] rounded px-4 text-xs font-medium whitespace-nowrap transition-colors ${
                        showcaseDark
                          ? 'bg-[#C5A059] text-[#0D0C10] font-semibold'
                          : 'text-[#5A5247] dark:text-[#B6AFA4] hover:text-[#1C1917] dark:hover:text-[#F5EFE6]'
                      }`}
                    >
                      Modo Obsidiana
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowcaseDark(false)}
                      className={`min-h-[40px] rounded px-4 text-xs font-medium whitespace-nowrap transition-colors ${
                        !showcaseDark
                          ? 'bg-[#C5A059] text-[#0D0C10] font-semibold'
                          : 'text-[#5A5247] dark:text-[#B6AFA4] hover:text-[#1C1917] dark:hover:text-[#F5EFE6]'
                      }`}
                    >
                      Modo Luz
                    </button>
                  </div>
                </div>

                {/* Columna Derecha: Encabezado + descripción justificada + cuadrícula simétrica 2x2 + botones alineados a lo ancho */}
                <div className="lg:col-span-7 flex h-full flex-col justify-between gap-7">
                  <div>
                    <p className="text-xs font-medium tracking-[0.18em] uppercase text-left text-[#9A6B26] dark:text-[#C5A059]">
                      Caso Real en Producción
                    </p>
                    <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-left text-[#1C1917] dark:text-[#F5EFE6]">
                      {CHAMANIA_CONTACT.caseStudyName}
                    </h2>
                    <p className="mt-4 text-sm sm:text-base leading-relaxed text-justify hyphens-auto text-[#5A5247] dark:text-[#D8D1C7]">
                      Un santuario digital de gestión emocional, productividad consciente y
                      espiritualidad tolteca. Acompaña cada día a través de 18 santuarios ilustrados
                      para la calma, la reflexión y el enfoque, operando en privacidad total: sin
                      cuentas obligatorias, sin rastreo y sin anuncios.
                    </p>

                    <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 items-stretch">
                      {SANCTUARY_HIGHLIGHTS.map((item) => (
                        <article
                          key={item.title}
                          className="flex h-full flex-col justify-between rounded-lg border border-[#C5A059]/20 bg-[#FAF8F3]/75 dark:bg-[#0D0C10]/65 p-5"
                        >
                          <h3 className="font-serif text-lg font-semibold text-left text-[#9A6B26] dark:text-[#E5C67E]">
                            {item.title}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-justify hyphens-auto text-[#5A5247] dark:text-[#D8D1C7]">
                            {item.detail}
                          </p>
                        </article>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 border-t border-[#C5A059]/20 pt-6 sm:grid-cols-2">
                    <a
                      href={CHAMANIA_CONTACT.googlePlayUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-[#1A756D] dark:border-[#48CFCB]/70 bg-[#1A756D]/10 dark:bg-[#48CFCB]/12 px-5 py-2.5 text-sm font-medium text-[#1A756D] dark:text-[#48CFCB] whitespace-nowrap transition-colors hover:bg-[#1A756D] hover:text-white dark:hover:bg-[#48CFCB] dark:hover:text-[#0D0C10] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#48CFCB]"
                    >
                      <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Descargar en Google Play</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={() => setLegalModal('privacy')}
                      className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-[#C5A059]/45 px-5 py-2.5 text-sm font-medium text-[#1C1917] dark:text-[#E5C67E] whitespace-nowrap transition-colors hover:border-[#C5A059] hover:bg-[#C5A059]/10"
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

      {/* 6. FOOTER SOBRIO CON DATOS REALES */}
      <footer className="border-t border-[#C5A059]/20 bg-white/80 dark:bg-[#0D0C10] pt-10 pb-24 sm:pb-12">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div className="flex items-center gap-3">
            <span className="h-8 w-8 overflow-hidden rounded-full border border-[#C5A059]/40 bg-[#0D0C10] shrink-0">
              <img
                src={isDark ? CHAMANIA_CONTACT.logoDark : CHAMANIA_CONTACT.logoLight}
                alt="Chamania"
                className="h-full w-full scale-[1.08] object-cover"
              />
            </span>
            <span className="font-serif text-lg font-semibold tracking-[0.2em] text-[#1C1917] dark:text-[#E5C67E]">
              {CHAMANIA_CONTACT.brandName}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#5A5247] dark:text-[#B6AFA4]">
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
              className="py-1 text-xs underline underline-offset-4 transition-colors hover:text-[#1A756D] dark:hover:text-[#48CFCB]"
            >
              Privacidad Sitio
            </a>
            <a
              href={CHAMANIA_CONTACT.privacyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 text-xs underline underline-offset-4 transition-colors hover:text-[#1A756D] dark:hover:text-[#48CFCB]"
            >
              Privacidad App
            </a>
          </div>
        </div>
      </footer>

      {/* Floating Lexy_IA Chat Access Button */}
      <button
        type="button"
        onClick={handleOpenLexyChat}
        aria-label="Abrir chat con Lexy_IA"
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C5A059]/70 bg-white/95 dark:bg-[#15141B]/95 px-4 py-2 text-xs sm:text-sm font-medium text-[#1C1917] dark:text-[#E5C67E] shadow-[0_8px_24px_rgba(0,0,0,0.22)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.6)] backdrop-blur-md transition-colors hover:border-[#C5A059] hover:bg-[#FAF8F3] dark:hover:bg-[#1D1B26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
      >
        <Bot className="h-4 w-4 text-[#1A756D] dark:text-[#48CFCB] shrink-0" aria-hidden="true" />
        <span>Lexy_IA</span>
      </button>

      <ContactDrawer open={contactOpen} onClose={() => setContactOpen(false)} />
      <LegalModal mode={legalModal} onClose={() => setLegalModal(null)} />
    </div>
  );
}
