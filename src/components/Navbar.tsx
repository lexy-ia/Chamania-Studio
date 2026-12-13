import { useEffect, useState } from 'react';
import {
  X,
  ExternalLink,
  Mail,
  Instagram,
  ShieldCheck,
  FileText,
  Sun,
  Moon,
  MessageCircle,
} from 'lucide-react';
import { buildChamaniaWhatsappUrl, CHAMANIA_CONTACT } from '../config/contact';

interface NavbarProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenContact: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
}

export function Navbar({
  isDark,
  onToggleTheme,
  onOpenContact,
  onOpenPrivacy,
  onOpenTerms,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => {
    if (menuOpen) {
      setMenuMounted(true);
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setMenuVisible(true);
        });
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        if (raf2) window.cancelAnimationFrame(raf2);
      };
    }

    setMenuVisible(false);
    const timer = window.setTimeout(() => {
      setMenuMounted(false);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#C5A059]/20 bg-[#FAF8F3]/85 backdrop-blur-md dark:bg-[#0D0C10]/85">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 sm:gap-3 px-4 py-3 sm:px-8 sm:py-3.5 lg:px-10">
          {/* Left: [Logo] CHAMANIA | Ingeniería de la intención */}
          <a
            href="#inicio"
            className="flex min-w-0 items-center gap-2.5 sm:gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A059]"
          >
            <span className="h-8 w-8 sm:h-9 sm:w-9 overflow-hidden rounded-full border border-[#C5A059]/45 bg-[#FAF8F3] dark:bg-[#0D0C10] shrink-0">
              <img
                src={isDark ? CHAMANIA_CONTACT.logoDark : CHAMANIA_CONTACT.logoLight}
                alt="Emblema Chamania"
                className="h-full w-full scale-[1.08] object-cover"
              />
            </span>
            <span className="flex min-w-0 flex-col sm:flex-row sm:items-baseline sm:gap-x-2">
              <span className="font-serif text-base sm:text-xl font-semibold tracking-[0.16em] sm:tracking-[0.2em] text-[#1C1917] dark:text-[#F5EFE6] leading-none sm:leading-normal whitespace-nowrap">
                {CHAMANIA_CONTACT.brandName}
              </span>
              <span
                aria-hidden="true"
                className="hidden sm:inline text-sm font-light text-[#C5A059]/75 select-none"
              >
                |
              </span>
              <span className="mt-0.5 sm:mt-0 text-[11px] sm:text-sm font-medium leading-tight text-[#9A6B26] dark:text-[#C5A059]">
                {CHAMANIA_CONTACT.headerSubtitle}
              </span>
            </span>
          </a>

          {/* Right: Symbol-only theme toggle + MENÚ on the same horizontal line */}
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Cambiar a versión luz' : 'Cambiar a versión obsidiana'}
              title={isDark ? 'Cambiar a versión luz' : 'Cambiar a versión obsidiana'}
              className="inline-flex min-h-[42px] min-w-[42px] sm:min-h-[44px] sm:min-w-[44px] items-center justify-center rounded-full text-[#9A6B26] dark:text-[#C5A059] transition-colors duration-200 hover:bg-black/5 dark:hover:bg-white/5 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
            >
              {isDark ? (
                <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-label="Abrir menú completo"
              className="inline-flex min-h-[42px] sm:min-h-[44px] items-center gap-2 rounded-md px-2 sm:px-3 text-xs font-medium tracking-[0.16em] text-[#9A6B26] dark:text-[#C5A059] transition-all duration-200 hover:bg-black/5 dark:hover:bg-white/5 hover:text-[#1C1917] dark:hover:text-[#F5EFE6] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
            >
              <svg width="20" height="12" viewBox="0 0 20 12" fill="none" aria-hidden="true">
                <line x1="0" y1="2" x2="20" y2="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="0" y1="10" x2="14" y2="10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <span>MENÚ</span>
            </button>
          </div>
        </div>
      </header>

      {/* Slide-over Hamburger Menu Drawer */}
      {menuMounted && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menú principal de navegación"
          className={`fixed inset-0 z-50 flex justify-end backdrop-blur-sm transition-[background-color,opacity] duration-500 ease-out ${
            menuVisible ? 'bg-black/65 opacity-100' : 'bg-black/0 opacity-0 pointer-events-none'
          }`}
          onClick={() => setMenuOpen(false)}
        >
          <div
            className={`flex h-full w-full max-w-sm flex-col justify-between overflow-y-auto overscroll-contain border-l border-[#C5A059]/25 bg-[#FAF8F3] dark:bg-[#15141B] p-6 text-[#1C1917] dark:text-[#F5EFE6] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
              menuVisible ? 'translate-x-0' : 'translate-x-full'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between border-b border-[#C5A059]/20 pb-4">
                <span className="font-serif text-lg font-semibold tracking-[0.2em] text-[#9A6B26] dark:text-[#E5C67E]">
                  {CHAMANIA_CONTACT.brandName}
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Cerrar menú"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-[#C5A059]/25 text-[#5A5247] dark:text-[#B6AFA4] hover:border-[#C5A059]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Secciones del sitio" className="mt-5 flex flex-col gap-1">
                <a
                  href="#pruebalo"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-md px-3 text-base font-medium text-[#9A6B26] dark:text-[#E5C67E] transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                >
                  Generador de Portales con IA
                </a>
                <a
                  href="#servicios"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-md px-3 text-base font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                >
                  Arquitecturas y Complementos
                </a>
                <a
                  href="#como-funciona"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-md px-3 text-base font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                >
                  Cómo funciona
                </a>
                <a
                  href="#case-study"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-md px-3 text-base font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                >
                  {CHAMANIA_CONTACT.caseStudyName}
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenContact();
                  }}
                  className="flex min-h-[44px] items-center rounded-md px-3 text-left text-base font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                >
                  Contacto directo y redes
                </button>
              </nav>

              {/* Legal Links */}
              <div className="mt-6 border-t border-[#C5A059]/20 pt-5">
                <p className="px-3 text-xs font-medium text-[#5A5247] dark:text-[#B6AFA4]">
                  Legal y Privacidad
                </p>
                <div className="mt-2 flex flex-col gap-1">
                  <a
                    href={CHAMANIA_CONTACT.studioPrivacyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] items-center justify-between gap-2.5 rounded-md px-3 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                  >
                    <span className="flex items-center gap-2.5">
                      <ShieldCheck className="h-4 w-4 text-[#1A756D] dark:text-[#48CFCB]" aria-hidden="true" />
                      <span>Privacidad · Chamania Studio</span>
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#5A5247] dark:text-[#B6AFA4]" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenPrivacy();
                    }}
                    className="flex min-h-[44px] items-center gap-2.5 rounded-md px-3 text-left text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#9A6B26] dark:text-[#C5A059]" aria-hidden="true" />
                    <span>Privacidad · Smart Sanctuary</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenTerms();
                    }}
                    className="flex min-h-[44px] items-center gap-2.5 rounded-md px-3 text-left text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                  >
                    <FileText className="h-4 w-4 text-[#9A6B26] dark:text-[#C5A059]" aria-hidden="true" />
                    <span>Términos de Uso</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Direct Contact inside Menu */}
            <div className="mt-6 border-t border-[#C5A059]/20 pt-5">
              <p className="text-xs font-medium text-[#5A5247] dark:text-[#B6AFA4]">
                Canales directos
              </p>
              <div className="mt-3 space-y-2.5 text-sm">
                <a
                  href={buildChamaniaWhatsappUrl(
                    'Hola Chamania Studio, vengo del sitio web y quiero platicar sobre mi proyecto.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[40px] items-center gap-2.5 text-[#1C1917] dark:text-[#F5EFE6] hover:text-[#9A6B26] dark:hover:text-[#C5A059]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#9A6B26] dark:text-[#C5A059]" aria-hidden="true" />
                  <span className="tabular-nums">{CHAMANIA_CONTACT.whatsappDisplay}</span>
                </a>
                <a
                  href={`mailto:${CHAMANIA_CONTACT.email}`}
                  className="flex min-h-[40px] items-center gap-2.5 text-[#1C1917] dark:text-[#F5EFE6] hover:text-[#9A6B26] dark:hover:text-[#E5C67E]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#9A6B26] dark:text-[#C5A059]" aria-hidden="true" />
                  <span className="truncate">{CHAMANIA_CONTACT.email}</span>
                </a>
                <div className="flex flex-wrap items-center gap-5 pt-1 text-xs text-[#5A5247] dark:text-[#B6AFA4]">
                  <a
                    href={CHAMANIA_CONTACT.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[36px] items-center gap-1.5 py-1 hover:text-[#1C1917] dark:hover:text-[#F5EFE6]"
                  >
                    <Instagram className="h-3.5 w-3.5 text-[#9A6B26] dark:text-[#C5A059]" aria-hidden="true" />
                    <span>Instagram</span>
                  </a>
                  <a
                    href={CHAMANIA_CONTACT.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[36px] items-center gap-1.5 py-1 hover:text-[#1C1917] dark:hover:text-[#F5EFE6]"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-[#9A6B26] dark:text-[#C5A059]" aria-hidden="true" />
                    <span>Facebook</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
