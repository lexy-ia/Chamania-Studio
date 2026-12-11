import { useEffect } from 'react';
import { X, ExternalLink } from 'lucide-react';
import { CHAMANIA_CONTACT } from '../config/contact';

interface LegalModalProps {
  mode: 'privacy' | 'terms' | null;
  onClose: () => void;
}

export function LegalModal({ mode, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!mode) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, onClose]);

  if (!mode) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#C5A059]/25 bg-[#FAF8F3]/95 dark:bg-[#15141B]/95 p-6 sm:p-8 text-[#1C1917] dark:text-[#F5EFE6] backdrop-blur-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#C5A059]/20 pb-4">
          <div>
            <p className="text-xs font-medium text-[#9A6B26] dark:text-[#C5A059]">
              Documentación Legal · Actualización {CHAMANIA_CONTACT.legalUpdatedAt}
            </p>
            <h3
              id="legal-modal-title"
              className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F5EFE6]"
            >
              {mode === 'privacy'
                ? `Aviso de Privacidad — ${CHAMANIA_CONTACT.caseStudyName}`
                : `Términos de Uso — Chamania y ${CHAMANIA_CONTACT.caseStudyName}`}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana legal"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#C5A059]/25 text-[#6B6257] dark:text-[#B6AFA4] transition-colors hover:border-[#C5A059] hover:text-[#1C1917] dark:hover:text-[#F5EFE6]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {mode === 'privacy' ? (
          <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#4A443C] dark:text-[#D8D1C7]">
            <p>
              En <strong className="text-[#1C1917] dark:text-[#F5EFE6]">{CHAMANIA_CONTACT.caseStudyName}</strong>, toda la información del usuario permanece bajo su control directo mediante almacenamiento local.
            </p>
            <h4 className="font-serif text-lg sm:text-xl font-semibold text-[#9A6B26] dark:text-[#E5C67E]">
              1. Almacenamiento exclusivamente local
            </h4>
            <p>
              Todos los registros, diarios, hábitos, notas y configuraciones creados dentro de {CHAMANIA_CONTACT.caseStudyName} se guardan únicamente en el dispositivo. La app no usa servidores propios ni sincronización en la nube.
            </p>
            <h4 className="font-serif text-lg sm:text-xl font-semibold text-[#9A6B26] dark:text-[#E5C67E]">
              2. Cero recopilación de cuentas o datos personales
            </h4>
            <p>
              La aplicación no pide registro, no recopila correos electrónicos, nombres, teléfonos ni identificadores publicitarios, ni envía datos de comportamiento a terceros.
            </p>
            <h4 className="font-serif text-lg sm:text-xl font-semibold text-[#9A6B26] dark:text-[#E5C67E]">
              3. Candado local y respaldos manuales JSON
            </h4>
            <p>
              Puedes activar una contraseña local para proteger el acceso en tu dispositivo y descargar copias de respaldo manuales en formato JSON cuando lo necesites.
            </p>
            <h4 className="font-serif text-lg sm:text-xl font-semibold text-[#9A6B26] dark:text-[#E5C67E]">
              4. Sin publicidad y borrado inmediato
            </h4>
            <p>
              La aplicación no muestra anuncios. Puedes eliminar todos tus registros al instante desde Ajustes o desinstalando la app.
            </p>
            <h4 className="font-serif text-lg sm:text-xl font-semibold text-[#9A6B26] dark:text-[#E5C67E]">
              5. Contacto oficial de privacidad
            </h4>
            <p>
              Para consultas sobre privacidad, escribe a{' '}
              <a
                href={`mailto:${CHAMANIA_CONTACT.supportEmail}`}
                className="text-[#9A6B26] dark:text-[#E5C67E] underline underline-offset-4 hover:opacity-80"
              >
                {CHAMANIA_CONTACT.supportEmail}
              </a>
              .
            </p>
            <div className="pt-3 border-t border-[#C5A059]/20 flex flex-wrap items-center justify-between gap-4">
              <a
                href={CHAMANIA_CONTACT.privacyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#C5A059]/25 bg-white/80 dark:bg-[#0D0C10]/70 px-4 py-2 text-sm font-medium text-[#9A6B26] dark:text-[#E5C67E] transition-colors hover:border-[#C5A059]"
              >
                <span>Abrir versión estática (/privacidad.html)</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-xl bg-[#C5A059] px-5 py-2 text-sm font-semibold text-[#0D0C10] transition-colors hover:bg-[#D7B673]"
              >
                Cerrar
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#4A443C] dark:text-[#D8D1C7]">
            <p>
              Estos Términos de Uso aplican al sitio informativo de <strong className="text-[#1C1917] dark:text-[#F5EFE6]">Chamania</strong> y a la aplicación <strong className="text-[#1C1917] dark:text-[#F5EFE6]">{CHAMANIA_CONTACT.caseStudyName}</strong>.
            </p>
            <h4 className="font-serif text-lg sm:text-xl font-semibold text-[#9A6B26] dark:text-[#E5C67E]">
              1. Uso de {CHAMANIA_CONTACT.caseStudyName}
            </h4>
            <p>
              Es una herramienta de acompañamiento diario, registro personal y calma. No sustituye diagnóstico ni atención médica o psicológica profesional.
            </p>
            <h4 className="font-serif text-lg sm:text-xl font-semibold text-[#9A6B26] dark:text-[#E5C67E]">
              2. Resguardo de respaldos locales
            </h4>
            <p>
              Como la información vive únicamente en el dispositivo, la custodia de las contraseñas locales y archivos JSON exportados corresponde al usuario.
            </p>
            <h4 className="font-serif text-lg sm:text-xl font-semibold text-[#9A6B26] dark:text-[#E5C67E]">
              3. Proyectos a la medida y soporte
            </h4>
            <p>
              Cada desarrollo a la medida se acuerda mediante cotización cerrada por escrito con alcances, tiempos y entregas definidos. Para soporte escribe a{' '}
              <a
                href={`mailto:${CHAMANIA_CONTACT.supportEmail}`}
                className="text-[#9A6B26] dark:text-[#E5C67E] underline underline-offset-4 hover:opacity-80"
              >
                {CHAMANIA_CONTACT.supportEmail}
              </a>
              .
            </p>
            <div className="pt-3 border-t border-[#C5A059]/20 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-xl bg-[#C5A059] px-5 py-2 text-sm font-semibold text-[#0D0C10] transition-colors hover:bg-[#D7B673]"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
