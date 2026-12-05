import { useEffect, useState } from 'react';
import { ArrowRight, ExternalLink, Sun, Moon, Smartphone } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { LegalModal } from './components/PrivacyModal';
import { FlipServiceCard } from './components/FlipServiceCard';
import { ContactDrawer } from './components/ContactDrawer';
import { ProjectBuilderModal } from './components/ProjectBuilderModal';
import {
  CHAMANIA_CONTACT,
  PROCESS_STAGES,
  SANCTUARY_HIGHLIGHTS,
  SERVICE_CARDS,
  TIMELINE_AND_PAYMENTS,
} from './config/contact';
import heroAtelierImg from './assets/images/hero_chamania_atelier_1796161942131.jpg';
import chamaniaAppImg from './assets/images/chamania_app_showcase_1796161942200.jpg';

interface ArtworkFrameProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

function ArtworkFrame({ src, alt, fallbackTitle, className = '' }: ArtworkFrameProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#15141B] p-8 text-center ${className}`}
      >
        <svg
          width="56"
          height="56"
          viewBox="0 0 56 56"
          fill="none"
          aria-hidden="true"
          className="text-[#C5A059]"
        >
          <circle cx="28" cy="28" r="24" stroke="currentColor" strokeWidth="1" strokeOpacity="0.6" />
          <circle cx="28" cy="28" r="14" stroke="#48CFCB" strokeWidth="1" strokeOpacity="0.6" />
          <path d="M28 4V52M4 28H52" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.35" />
        </svg>
        <p className="mt-4 font-serif text-lg text-[#E5C67E]">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [builderOpen, setBuilderOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <div
      id="inicio"
      className="min-h-screen chamania-watercolor-canvas text-[#18161C] dark:text-[#F5EFE6] transition-colors duration-200"
    >
      <Navbar
        isDark={isDark}
        onOpenBuilder={() => setBuilderOpen(true)}
        onOpenContact={() => setContactOpen(true)}
        onOpenPrivacy={() => setLegalModal('privacy')}
        onOpenTerms={() => setLegalModal('terms')}
      />

      <main>
        {/* 1. HERO */}
        <section className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-14 sm:pb-20 lg:px-8 lg:pt-16">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#C5A059]/20 pb-4">
            <p className="text-sm font-medium text-[#1A756D] dark:text-[#48CFCB]">
              Estudio de Software · Web, Android y PWA a la medida
            </p>

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Cambiar a versión luz' : 'Cambiar a versión obsidiana'}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-[#C5A059]/35 bg-white/80 dark:bg-[#15141B] px-3.5 py-1.5 text-xs font-medium text-[#18161C] dark:text-[#E5C67E] transition-colors hover:border-[#C5A059]"
            >
              {isDark ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
                  <span>Ver versión luz</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#8F6B24]" aria-hidden="true" />
                  <span>Ver versión obsidiana</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-center lg:col-span-7">
              <div className="mb-5 flex items-center gap-4">
                <div className="h-16 w-16 overflow-hidden rounded-full border border-[#C5A059]/50 bg-[#0D0C10] shrink-0">
                  <img
                    src={isDark ? CHAMANIA_CONTACT.logoDark : CHAMANIA_CONTACT.logoLight}
                    alt="Logotipo Chamania"
                    className="h-full w-full scale-[1.08] object-cover"
                  />
                </div>
                <p className="font-serif text-lg italic text-[#8F6B24] dark:text-[#E5C67E]">
                  {CHAMANIA_CONTACT.tagline}
                </p>
              </div>

              <h1
                className="font-serif font-semibold tracking-tight text-[#18161C] dark:text-[#F5EFE6]"
                style={{ fontSize: 'clamp(2.35rem, 4.3vw, 3.85rem)', lineHeight: 1.08 }}
              >
                Creamos tu app a la medida, con IA o 100% privada sin internet
              </h1>

              <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-[#4A443C] dark:text-[#D8D1C7]">
                Diseñamos aplicaciones web y para Android para negocios, profesionales y marcas de
                bienestar. Tú eliges si necesitas automatización con IA o funcionamiento privado
                directo en el teléfono.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setBuilderOpen(true)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-[#C5A059] bg-[#C5A059] px-6 py-3 text-sm font-semibold text-[#0D0C10] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#E5C67E] hover:border-[#E5C67E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A059]"
                >
                  <span>Cotizar mi App</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <a
                  href="#case-study"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-sm border border-[#C5A059]/50 bg-white/75 dark:bg-[#15141B]/70 px-6 py-3 text-sm font-medium text-[#18161C] dark:text-[#F5EFE6] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#C5A059] hover:text-[#8F6B24] dark:hover:text-[#E5C67E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A059]"
                >
                  Conocer Smart Sanctuary
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-sm border border-[#C5A059]/30 bg-[#15141B]">
                <ArtworkFrame
                  src={heroAtelierImg}
                  alt="Arte editorial Chamania en obsidiana, jade y líneas doradas"
                  fallbackTitle="Chamania Studio"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0C10]/85 via-transparent to-transparent"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. QUÉ CONSTRUIMOS (TARJETAS INTERACTIVAS GIRATORIAS) */}
        <section
          id="servicios"
          className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="max-w-2xl">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#18161C] dark:text-[#F5EFE6]">
              Qué construimos
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#524B42] dark:text-[#B6AFA4]">
              Toca cada tarjeta para descubrir cómo adaptamos la tecnología a tu proyecto.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICE_CARDS.map((card) => (
              <FlipServiceCard key={card.id} card={card} />
            ))}
          </div>
        </section>

        {/* 3. CASE STUDY Y CARTA DE PRESENTACIÓN — CHAMANIA · SMART SANCTUARY */}
        <section
          id="case-study"
          className="border-t border-b border-[#C5A059]/20 bg-[#F3EFE6]/75 dark:bg-[#15141B]/55 py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
              <div className="lg:col-span-5 flex flex-col">
                <div className="relative flex-1 min-h-[300px] overflow-hidden rounded-sm border border-[#1A756D]/25 dark:border-[#48CFCB]/25 bg-[#161D22]">
                  <ArtworkFrame
                    src={chamaniaAppImg}
                    alt="Chamania · Smart Sanctuary"
                    fallbackTitle={CHAMANIA_CONTACT.caseStudyName}
                    className="h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0C10]/90 via-transparent to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p className="font-serif text-2xl font-semibold text-[#F5EFE6]">
                      {CHAMANIA_CONTACT.caseStudyName}
                    </p>
                    <p className="mt-1 text-xs text-[#48CFCB]">
                      Bienestar · Neurodiversidad · 100% Privada
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#18161C] dark:text-[#F5EFE6]">
                    {CHAMANIA_CONTACT.caseStudyName}
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-[#4A443C] dark:text-[#D8D1C7]">
                    Nuestra primera aplicación propia y muestra real de lo que diseñamos. Es un
                    espacio digital tranquilo de acompañamiento diario, pensado para cuidar tu
                    bienestar sin ruido visual, sin cuentas obligatorias y sin anuncios.
                  </p>

                  <div className="mt-7 grid grid-cols-1 gap-x-8 gap-y-5 border-t border-[#C5A059]/25 pt-6 sm:grid-cols-2">
                    {SANCTUARY_HIGHLIGHTS.map((item) => (
                      <div key={item.title}>
                        <h3 className="font-serif text-xl font-semibold text-[#8F6B24] dark:text-[#E5C67E]">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#4A443C] dark:text-[#D8D1C7]">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-[#C5A059]/20 pt-6">
                  <a
                    href={CHAMANIA_CONTACT.googlePlayUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-[#1A756D] dark:border-[#48CFCB] bg-[#1A756D] dark:bg-[#48CFCB] px-6 py-2.5 text-sm font-semibold text-white dark:text-[#0D0C10] whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#48CFCB]"
                  >
                    <Smartphone className="h-4 w-4" aria-hidden="true" />
                    <span>Descargar en Google Play</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setLegalModal('privacy')}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-sm border border-[#C5A059]/45 px-5 py-2.5 text-sm font-medium text-[#18161C] dark:text-[#F5EFE6] whitespace-nowrap shrink-0 transition-colors hover:border-[#C5A059] hover:text-[#8F6B24] dark:hover:text-[#E5C67E]"
                  >
                    Ver Aviso de Privacidad
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. DE LA IDEA AL LANZAMIENTO */}
        <section
          id="proceso"
          className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="max-w-2xl">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#18161C] dark:text-[#F5EFE6]">
              De la idea al lanzamiento
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {PROCESS_STAGES.map((stage) => (
              <div
                key={stage.title}
                className="flex flex-col border-t border-[#C5A059]/45 pt-5"
              >
                <span className="text-xs font-medium text-[#1A756D] dark:text-[#48CFCB]">
                  {stage.duration}
                </span>
                <h3 className="mt-2 font-serif text-2xl font-semibold text-[#18161C] dark:text-[#F5EFE6]">
                  {stage.title}
                </h3>
                <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#524B42] dark:text-[#B6AFA4]">
                  {stage.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 rounded-sm border border-[#C5A059]/25 bg-white dark:bg-[#15141B] p-6 sm:p-8 md:grid-cols-2">
            {TIMELINE_AND_PAYMENTS.map((item) => (
              <div key={item.label}>
                <h3 className="font-serif text-xl font-semibold text-[#8F6B24] dark:text-[#E5C67E]">
                  {item.label}
                </h3>
                <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#4A443C] dark:text-[#D8D1C7]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* 5. FOOTER SOBRIO (SOLO INSTAGRAM, FACEBOOK Y ENLACE LEGAL DISCRETO) */}
      <footer className="border-t border-[#C5A059]/20 bg-[#F3EFE6] dark:bg-[#0D0C10] py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div className="flex items-center gap-3">
            <span className="h-8 w-8 overflow-hidden rounded-full border border-[#C5A059]/40 bg-[#0D0C10] shrink-0">
              <img
                src={isDark ? CHAMANIA_CONTACT.logoDark : CHAMANIA_CONTACT.logoLight}
                alt="Chamania"
                className="h-full w-full scale-[1.08] object-cover"
              />
            </span>
            <span className="font-serif text-lg font-semibold tracking-[0.2em] text-[#8F6B24] dark:text-[#E5C67E]">
              {CHAMANIA_CONTACT.brandName}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#524B42] dark:text-[#B6AFA4]">
            <a
              href={CHAMANIA_CONTACT.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 transition-colors hover:text-[#18161C] dark:hover:text-[#F5EFE6]"
            >
              Instagram
            </a>
            <a
              href={CHAMANIA_CONTACT.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 transition-colors hover:text-[#18161C] dark:hover:text-[#F5EFE6]"
            >
              Facebook
            </a>
            <a
              href={CHAMANIA_CONTACT.privacyUrl}
              className="py-1 text-xs underline underline-offset-4 transition-colors hover:text-[#1A756D] dark:hover:text-[#48CFCB]"
            >
              Privacidad
            </a>
          </div>
        </div>
      </footer>

      <ProjectBuilderModal
        open={builderOpen}
        isDark={isDark}
        onClose={() => setBuilderOpen(false)}
      />
      <ContactDrawer open={contactOpen} onClose={() => setContactOpen(false)} />
      <LegalModal mode={legalModal} onClose={() => setLegalModal(null)} />
    </div>
  );
}
