import { useEffect, useState, type FormEvent } from 'react';
import {
  X,
  MessageCircle,
  Mail,
  Instagram,
  Sparkles,
  ExternalLink,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { CHAMANIA_CONTACT } from '../config/contact';

interface ContactDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function ContactDrawer({ open, onClose }: ContactDrawerProps) {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [projectNeed, setProjectNeed] = useState('');
  const [channel, setChannel] = useState<'whatsapp' | 'email'>('whatsapp');
  const [formError, setFormError] = useState('');
  const [preparedLink, setPreparedLink] = useState<{
    href: string;
    channelLabel: string;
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

    if (channel === 'whatsapp') {
      const waHref = `https://wa.me/${CHAMANIA_CONTACT.whatsappNumber}?text=${encodeURIComponent(
        messageText,
      )}`;
      setPreparedLink({
        href: waHref,
        channelLabel: 'Abrir mensaje en WhatsApp',
        summary: `Mensaje listo para ${CHAMANIA_CONTACT.whatsappDisplay}.`,
      });
    } else {
      const subject = `Cotización de App — ${cleanBrand}`;
      const mailHref = `mailto:${CHAMANIA_CONTACT.email}?subject=${encodeURIComponent(
        subject,
      )}&body=${encodeURIComponent(messageText)}`;
      setPreparedLink({
        href: mailHref,
        channelLabel: 'Abrir borrador en Correo',
        summary: `Correo listo para ${CHAMANIA_CONTACT.email}.`,
      });
    }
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
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-sm border border-[#C5A059]/35 bg-[#FAF7F2] dark:bg-[#15141B] p-6 sm:p-8 text-[#18161C] dark:text-[#F5EFE6]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#C5A059]/25 pb-4">
          <div>
            <p className="text-xs font-medium text-[#8F6B24] dark:text-[#C5A059]">
              Canales oficiales y cotización
            </p>
            <h2
              id="contact-drawer-title"
              className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#18161C] dark:text-[#F5EFE6]"
            >
              Contacto directo
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar contacto"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border border-[#C5A059]/30 text-[#524B42] dark:text-[#B6AFA4] transition-colors hover:border-[#C5A059] hover:text-[#18161C] dark:hover:text-[#F5EFE6]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Direct Channels */}
          <div className="lg:col-span-5">
            <p className="text-sm leading-relaxed text-[#524B42] dark:text-[#B6AFA4]">
              Escríbenos directamente por el canal que prefieras.
            </p>

            <div className="mt-4 divide-y divide-[#C5A059]/20 border-t border-b border-[#C5A059]/20">
              <a
                href={`https://wa.me/${CHAMANIA_CONTACT.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[48px] items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:text-[#8F6B24] dark:hover:text-[#E5C67E]"
              >
                <span className="flex items-center gap-2.5 text-[#4A443C] dark:text-[#D8D1C7]">
                  <MessageCircle className="h-4 w-4 text-[#1A756D] dark:text-[#48CFCB]" aria-hidden="true" />
                  <span>WhatsApp</span>
                </span>
                <span className="font-medium tabular-nums">{CHAMANIA_CONTACT.whatsappDisplay}</span>
              </a>

              <a
                href={`mailto:${CHAMANIA_CONTACT.email}`}
                className="flex min-h-[48px] items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:text-[#8F6B24] dark:hover:text-[#E5C67E]"
              >
                <span className="flex items-center gap-2.5 text-[#4A443C] dark:text-[#D8D1C7]">
                  <Mail className="h-4 w-4 text-[#8F6B24] dark:text-[#C5A059]" aria-hidden="true" />
                  <span>Correo</span>
                </span>
                <span className="font-medium">{CHAMANIA_CONTACT.email}</span>
              </a>

              <a
                href={CHAMANIA_CONTACT.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[48px] items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:text-[#8F6B24] dark:hover:text-[#E5C67E]"
              >
                <span className="flex items-center gap-2.5 text-[#4A443C] dark:text-[#D8D1C7]">
                  <Instagram className="h-4 w-4 text-[#8F6B24] dark:text-[#C5A059]" aria-hidden="true" />
                  <span>Instagram</span>
                </span>
                <span className="font-medium">{CHAMANIA_CONTACT.instagramHandle}</span>
              </a>

              <a
                href={CHAMANIA_CONTACT.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[48px] items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:text-[#8F6B24] dark:hover:text-[#E5C67E]"
              >
                <span className="flex items-center gap-2.5 text-[#4A443C] dark:text-[#D8D1C7]">
                  <Sparkles className="h-4 w-4 text-[#1A756D] dark:text-[#48CFCB]" aria-hidden="true" />
                  <span>TikTok</span>
                </span>
                <span className="font-medium">{CHAMANIA_CONTACT.tiktokHandle}</span>
              </a>

              <a
                href={CHAMANIA_CONTACT.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[48px] items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:text-[#8F6B24] dark:hover:text-[#E5C67E]"
              >
                <span className="flex items-center gap-2.5 text-[#4A443C] dark:text-[#D8D1C7]">
                  <ExternalLink className="h-4 w-4 text-[#8F6B24] dark:text-[#C5A059]" aria-hidden="true" />
                  <span>Facebook</span>
                </span>
                <span className="font-medium">{CHAMANIA_CONTACT.facebookName}</span>
              </a>
            </div>
          </div>

          {/* Quick Quote Form */}
          <form onSubmit={handleContactSubmit} noValidate className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="drawer-name"
                  className="block text-sm font-medium text-[#4A443C] dark:text-[#D8D1C7]"
                >
                  Tu nombre
                </label>
                <input
                  id="drawer-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Valeria Mendoza"
                  className="mt-1.5 min-h-[44px] w-full rounded-sm border border-[#C5A059]/30 bg-white dark:bg-[#0D0C10] px-3.5 py-2 text-sm text-[#18161C] dark:text-[#F5EFE6] placeholder:text-[#8B847A] focus:border-[#C5A059] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="drawer-brand"
                  className="block text-sm font-medium text-[#4A443C] dark:text-[#D8D1C7]"
                >
                  Marca o giro
                </label>
                <input
                  id="drawer-brand"
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Ej. Clínica / Tienda / Bienestar"
                  className="mt-1.5 min-h-[44px] w-full rounded-sm border border-[#C5A059]/30 bg-white dark:bg-[#0D0C10] px-3.5 py-2 text-sm text-[#18161C] dark:text-[#F5EFE6] placeholder:text-[#8B847A] focus:border-[#C5A059] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="drawer-need"
                className="block text-sm font-medium text-[#4A443C] dark:text-[#D8D1C7]"
              >
                ¿Qué app necesitas?
              </label>
              <textarea
                id="drawer-need"
                rows={3}
                value={projectNeed}
                onChange={(e) => setProjectNeed(e.target.value)}
                placeholder="Cuéntanos brevemente tu idea."
                className="mt-1.5 w-full rounded-sm border border-[#C5A059]/30 bg-white dark:bg-[#0D0C10] px-3.5 py-2.5 text-sm text-[#18161C] dark:text-[#F5EFE6] placeholder:text-[#8B847A] focus:border-[#C5A059] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex rounded-sm border border-[#C5A059]/30 bg-white dark:bg-[#0D0C10] p-1">
                <button
                  type="button"
                  onClick={() => setChannel('whatsapp')}
                  className={`min-h-[40px] rounded-sm px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    channel === 'whatsapp'
                      ? 'bg-[#C5A059] text-[#0D0C10]'
                      : 'text-[#524B42] dark:text-[#B6AFA4]'
                  }`}
                >
                  WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => setChannel('email')}
                  className={`min-h-[40px] rounded-sm px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    channel === 'email'
                      ? 'bg-[#C5A059] text-[#0D0C10]'
                      : 'text-[#524B42] dark:text-[#B6AFA4]'
                  }`}
                >
                  Correo
                </button>
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm bg-[#C5A059] px-5 py-2 text-sm font-semibold text-[#0D0C10] transition-colors hover:bg-[#E5C67E]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{channel === 'whatsapp' ? 'Preparar WhatsApp' : 'Preparar Correo'}</span>
              </button>
            </div>

            {formError && (
              <p role="alert" className="text-sm font-medium text-[#8F6B24] dark:text-[#E5C67E]">
                {formError}
              </p>
            )}

            {preparedLink && (
              <div
                role="status"
                className="rounded-sm border border-[#1A756D]/35 dark:border-[#48CFCB]/35 bg-[#F3EFE6] dark:bg-[#161D22] p-4"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#1A756D] dark:text-[#48CFCB]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-medium">{preparedLink.summary}</p>
                    <a
                      href={preparedLink.href}
                      target={channel === 'whatsapp' ? '_blank' : undefined}
                      rel={channel === 'whatsapp' ? 'noopener noreferrer' : undefined}
                      className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[#1A756D] dark:bg-[#48CFCB] px-4 py-2 text-sm font-semibold text-white dark:text-[#0D0C10]"
                    >
                      <span>{preparedLink.channelLabel}</span>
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
