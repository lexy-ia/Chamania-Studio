import { useEffect, useState } from 'react';
import {
  Menu,
  X,
  ExternalLink,
  MessageCircle,
  Mail,
  Instagram,
  Sparkles,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import { CHAMANIA_CONTACT } from '../config/contact';

interface NavbarProps {
  isDark: boolean;
  onOpenBuilder: () => void;
  onOpenContact: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
}

export function Navbar({
  isDark,
  onOpenBuilder,
  onOpenContact,
  onOpenPrivacy,
  onOpenTerms,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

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
      <header className="sticky top-0 z-40 border-b border-[#C5A059]/25 bg-[#FAF7F2]/92 backdrop-blur-md dark:border-[#C5A059]/20 dark:bg-[#0D0C10]/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          {/* Brand Logo + Wordmark */}
          <a
            href="#inicio"
            className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A059]"
          >
            <span className="h-9 w-9 overflow-hidden rounded-full border border-[#C5A059]/45 bg-[#0D0C10] dark:bg-[#0D0C10] shrink-0">
              <img
                src={isDark ? CHAMANIA_CONTACT.logoDark : CHAMANIA_CONTACT.logoLight}
                alt="Emblema Chamania"
                className="h-full w-full scale-[1.08] object-cover"
              />
            </span>
            <span className="font-serif text-xl font-semibold tracking-[0.22em] text-[#8F6B24] dark:text-[#E5C67E]">
              {CHAMANIA_CONTACT.brandName}
            </span>
          </a>

          {/* Actions: Primary CTA + Hamburger Menu */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenBuilder}
              className="hidden sm:inline-flex min-h-[44px] items-center justify-center rounded-sm border border-[#C5A059] bg-[#C5A059] px-5 py-2 text-sm font-semibold text-[#0D0C10] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#E5C67E] hover:border-[#E5C67E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A059]"
            >
              Cotizar mi App
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-label="Abrir menú completo"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-sm border border-[#C5A059]/40 px-3 text-sm font-medium text-[#18161C] dark:text-[#F5EFE6] transition-colors hover:border-[#C5A059] hover:text-[#8F6B24] dark:hover:text-[#E5C67E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
              <span className="hidden sm:inline">Menú</span>
            </button>
          </div>
        </div>
      </header>

      {/* Slide-over Hamburger Menu Drawer (Case Study, Privacy, Full Contact) */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menú principal de navegación"
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-sm flex-col justify-between overflow-y-auto border-l border-[#C5A059]/30 bg-[#FAF7F2] dark:bg-[#15141B] p-6 text-[#18161C] dark:text-[#F5EFE6]"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between border-b border-[#C5A059]/20 pb-4">
                <span className="font-serif text-lg font-semibold tracking-[0.2em] text-[#8F6B24] dark:text-[#E5C67E]">
                  {CHAMANIA_CONTACT.brandName}
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Cerrar menú"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border border-[#C5A059]/30 text-[#524B42] dark:text-[#B6AFA4] hover:border-[#C5A059]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Secciones del sitio" className="mt-5 flex flex-col gap-1">
                <a
                  href="#servicios"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-sm px-3 text-base font-medium transition-colors hover:bg-[#F3EFE6] dark:hover:bg-[#161D22]"
                >
                  Qué construimos
                </a>
                <a
                  href="#case-study"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-sm px-3 text-base font-medium transition-colors hover:bg-[#F3EFE6] dark:hover:bg-[#161D22]"
                >
                  {CHAMANIA_CONTACT.caseStudyName}
                </a>
                <a
                  href="#proceso"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-sm px-3 text-base font-medium transition-colors hover:bg-[#F3EFE6] dark:hover:bg-[#161D22]"
                >
                  De la idea al lanzamiento
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenBuilder();
                  }}
                  className="flex min-h-[44px] items-center rounded-sm px-3 text-left text-base font-medium text-[#8F6B24] dark:text-[#E5C67E] transition-colors hover:bg-[#F3EFE6] dark:hover:bg-[#161D22]"
                >
                  Cotizador IA y Prototipo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenContact();
                  }}
                  className="flex min-h-[44px] items-center rounded-sm px-3 text-left text-base font-medium transition-colors hover:bg-[#F3EFE6] dark:hover:bg-[#161D22]"
                >
                  Contacto directo y redes
                </button>
              </nav>

              {/* Legal Links inside Hamburger Menu */}
              <div className="mt-6 border-t border-[#C5A059]/20 pt-5">
                <p className="px-3 text-xs font-medium text-[#524B42] dark:text-[#B6AFA4]">
                  Legal y Privacidad
                </p>
                <div className="mt-2 flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenPrivacy();
                    }}
                    className="flex min-h-[44px] items-center gap-2.5 rounded-sm px-3 text-left text-sm font-medium transition-colors hover:bg-[#F3EFE6] dark:hover:bg-[#161D22]"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#1A756D] dark:text-[#48CFCB]" aria-hidden="true" />
                    <span>Aviso de Privacidad</span>
                  </button>
                  <a
                    href={CHAMANIA_CONTACT.privacyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] items-center justify-between rounded-sm px-3 text-sm text-[#524B42] dark:text-[#B6AFA4] transition-colors hover:bg-[#F3EFE6] dark:hover:bg-[#161D22]"
                  >
                    <span>Documento /privacidad.html</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenTerms();
                    }}
                    className="flex min-h-[44px] items-center gap-2.5 rounded-sm px-3 text-left text-sm font-medium transition-colors hover:bg-[#F3EFE6] dark:hover:bg-[#161D22]"
                  >
                    <FileText className="h-4 w-4 text-[#8F6B24] dark:text-[#C5A059]" aria-hidden="true" />
                    <span>Términos de Uso</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Complete Contact Channels inside Hamburger Menu */}
            <div className="mt-6 border-t border-[#C5A059]/20 pt-5">
              <p className="text-xs font-medium text-[#524B42] dark:text-[#B6AFA4]">
                Canales directos
              </p>
              <div className="mt-3 space-y-2 text-sm">
                <a
                  href={`https://wa.me/${CHAMANIA_CONTACT.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[40px] items-center gap-2.5 text-[#18161C] dark:text-[#F5EFE6] hover:text-[#8F6B24] dark:hover:text-[#E5C67E]"
                >
                  <MessageCircle className="h-4 w-4 text-[#1A756D] dark:text-[#48CFCB]" aria-hidden="true" />
                  <span>{CHAMANIA_CONTACT.whatsappDisplay}</span>
                </a>
                <a
                  href={`mailto:${CHAMANIA_CONTACT.email}`}
                  className="flex min-h-[40px] items-center gap-2.5 text-[#18161C] dark:text-[#F5EFE6] hover:text-[#8F6B24] dark:hover:text-[#E5C67E]"
                >
                  <Mail className="h-4 w-4 text-[#8F6B24] dark:text-[#C5A059]" aria-hidden="true" />
                  <span>{CHAMANIA_CONTACT.email}</span>
                </a>
                <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-[#524B42] dark:text-[#B6AFA4]">
                  <a
                    href={CHAMANIA_CONTACT.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 py-1 hover:text-[#18161C] dark:hover:text-[#F5EFE6]"
                  >
                    <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Instagram</span>
                  </a>
                  <a
                    href={CHAMANIA_CONTACT.tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 py-1 hover:text-[#18161C] dark:hover:text-[#F5EFE6]"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>TikTok</span>
                  </a>
                  <a
                    href={CHAMANIA_CONTACT.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 py-1 hover:text-[#18161C] dark:hover:text-[#F5EFE6]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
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
