import { useEffect, useState, type FormEvent } from 'react';
import {
  X,
  Mail,
  Instagram,
  ExternalLink,
  Send,
  CheckCircle2,
  MessageCircle,
} from 'lucide-react';
import { buildChamaniaWhatsappUrl, CHAMANIA_CONTACT } from '../config/contact';

interface ContactDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function ContactDrawer({ open, onClose }: ContactDrawerProps) {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [projectNeed, setProjectNeed] = useState('');
  const [formError, setFormError] = useState('');
  const [preparedLink, setPreparedLink] = useState<{
    href: string;
    summary: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanBrand = brand.trim();
    const cleanNeed = projectNeed.trim();

    if (!cleanName || !cleanBrand || !cleanNeed) {
      setFormError('Escribe tu nombre, tu marca y qué necesita hacer tu aplicación.');
      setPreparedLink(null);
      return;
    }

    setFormError('');
    const messageText = `Hola Chamania, soy ${cleanName} (${cleanBrand}). Me gustaría cotizar una app: ${cleanNeed}`;
    const subject = `Cotización de App — ${cleanBrand}`;
    const mailHref = `mailto:${CHAMANIA_CONTACT.email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(messageText)}`;
    setPreparedLink({
      href: mailHref,
      summary: `Borrador listo para enviarse a ${CHAMANIA_CONTACT.email}.`,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-drawer-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#C5A059]/25 bg-[#FAF8F3]/95 dark:bg-[#15141B]/95 p-6 sm:p-8 text-[#1C1917] dark:text-[#F5EFE6] backdrop-blur-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#C5A059]/20 pb-4">
          <div>
            <p className="text-xs font-medium text-[#9A6B26] dark:text-[#C5A059]">
              Canales oficiales y cotización
            </p>
            <h2
              id="contact-drawer-title"
              className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-left text-[#1C1917] dark:text-[#F5EFE6]"
            >
              Contacto directo
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar contacto"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#C5A059]/25 text-[#6B6257] dark:text-[#B6AFA4] transition-colors hover:border-[#C5A059] hover:text-[#1C1917] dark:hover:text-[#F5EFE6]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Direct Channels (Official email, Instagram & Facebook only) */}
          <div className="lg:col-span-5">
            <p className="text-xs sm:text-sm font-normal leading-relaxed text-justify text-[#6B6257] dark:text-[#B6AFA4]">
              Escríbenos directamente por WhatsApp, correo oficial o visita las redes verificadas de Chamania Studio.
            </p>

            <div className="mt-4 divide-y divide-[#C5A059]/20 border-t border-b border-[#C5A059]/20">
              <a
                href={buildChamaniaWhatsappUrl(
                  'Hola Chamania Studio, me gustaría platicar sobre un proyecto digital.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[48px] items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:text-[#9A6B26] dark:hover:text-[#E5C67E]"
              >
                <span className="flex items-center gap-2.5 text-[#4A443C] dark:text-[#D8D1C7]">
                  <MessageCircle className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                  <span>WhatsApp</span>
                </span>
                <span className="font-medium tabular-nums">{CHAMANIA_CONTACT.whatsappDisplay}</span>
              </a>

              <a
                href={`mailto:${CHAMANIA_CONTACT.email}`}
                className="flex min-h-[48px] items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:text-[#9A6B26] dark:hover:text-[#E5C67E]"
              >
                <span className="flex items-center gap-2.5 text-[#4A443C] dark:text-[#D8D1C7]">
                  <Mail className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                  <span>Correo</span>
                </span>
                <span className="font-medium truncate">{CHAMANIA_CONTACT.email}</span>
              </a>

              <a
                href={CHAMANIA_CONTACT.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[48px] items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:text-[#9A6B26] dark:hover:text-[#E5C67E]"
              >
                <span className="flex items-center gap-2.5 text-[#4A443C] dark:text-[#D8D1C7]">
                  <Instagram className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                  <span>Instagram</span>
                </span>
                <span className="font-medium">{CHAMANIA_CONTACT.instagramHandle}</span>
              </a>

              <a
                href={CHAMANIA_CONTACT.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[48px] items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:text-[#9A6B26] dark:hover:text-[#E5C67E]"
              >
                <span className="flex items-center gap-2.5 text-[#4A443C] dark:text-[#D8D1C7]">
                  <ExternalLink className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                  <span>Facebook</span>
                </span>
                <span className="font-medium">{CHAMANIA_CONTACT.facebookName}</span>
              </a>
            </div>
          </div>

          {/* Quick Email Composer */}
          <form onSubmit={handleContactSubmit} noValidate className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="drawer-name"
                  className="block text-xs sm:text-sm font-medium text-[#4A443C] dark:text-[#D8D1C7]"
                >
                  Tu nombre
                </label>
                <input
                  id="drawer-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Valeria Mendoza"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#C5A059]/25 bg-white/85 dark:bg-[#0D0C10]/80 px-3.5 py-2 text-sm text-[#1C1917] dark:text-[#F5EFE6] placeholder:text-[#8B847A] focus:border-[#C5A059] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="drawer-brand"
                  className="block text-xs sm:text-sm font-medium text-[#4A443C] dark:text-[#D8D1C7]"
                >
                  Marca o giro
                </label>
                <input
                  id="drawer-brand"
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Ej. Clínica / Tienda / Bienestar"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#C5A059]/25 bg-white/85 dark:bg-[#0D0C10]/80 px-3.5 py-2 text-sm text-[#1C1917] dark:text-[#F5EFE6] placeholder:text-[#8B847A] focus:border-[#C5A059] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="drawer-need"
                className="block text-xs sm:text-sm font-medium text-[#4A443C] dark:text-[#D8D1C7]"
              >
                ¿Qué app necesitas?
              </label>
              <textarea
                id="drawer-need"
                rows={3}
                value={projectNeed}
                onChange={(e) => setProjectNeed(e.target.value)}
                placeholder="Cuéntanos brevemente tu idea."
                className="mt-1.5 w-full rounded-xl border border-[#C5A059]/25 bg-white/85 dark:bg-[#0D0C10]/80 px-3.5 py-2.5 text-sm text-[#1C1917] dark:text-[#F5EFE6] placeholder:text-[#8B847A] focus:border-[#C5A059] focus:outline-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#C5A059] px-5 py-2 text-sm font-semibold text-[#0D0C10] transition-colors hover:bg-[#D7B673]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Preparar Correo</span>
              </button>
            </div>

            {formError && (
              <p role="alert" className="text-sm font-medium text-[#9A6B26] dark:text-[#E5C67E]">
                {formError}
              </p>
            )}

            {preparedLink && (
              <div
                role="status"
                className="rounded-xl border border-[#C5A059]/25 bg-white/75 dark:bg-[#0D0C10]/70 p-4"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#C5A059]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-medium">{preparedLink.summary}</p>
                    <a
                      href={preparedLink.href}
                      className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#C5A059] px-4 py-2 text-sm font-semibold text-[#0D0C10] transition-colors hover:bg-[#D7B673]"
                    >
                      <span>Abrir borrador en Correo</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
