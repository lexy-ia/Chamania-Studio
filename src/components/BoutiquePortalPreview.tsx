import { useEffect, useMemo, useState } from 'react';
import { MessageCircle, X, QrCode, ArrowLeft } from 'lucide-react';
import {
  buildDeterministicQrMatrix,
  buildPortalWhatsappUrl,
  getCompanyInitials,
  resolveBoutiqueAtmosphere,
  resolveFeaturePrice,
  resolveScheduleLocationContact,
  type SharedPortalConfig,
} from '../utils/portalExport';
import { detectBusinessNiche, getNicheDisplayLabel } from '../utils/nicheSvg';
import { NicheIllustration, NicheSectionDivider } from './NicheIllustration';

interface BoutiquePortalPreviewProps {
  config: SharedPortalConfig;
  compactFrame?: boolean;
  onExit?: () => void;
}

interface CodiModalSelection {
  serviceTitle: string;
  amountMxn: string;
}

export function BoutiquePortalPreview({
  config,
  compactFrame = false,
  onExit,
}: BoutiquePortalPreviewProps) {
  const { mockup } = config;
  const atm = resolveBoutiqueAtmosphere(config.visualStyle);
  const initials = getCompanyInitials(mockup.brandTitle || config.businessName);
  const info = resolveScheduleLocationContact(config);
  const whatsappUrl = buildPortalWhatsappUrl(config.businessName, config.folio);
  const niche = detectBusinessNiche(
    config.businessName,
    config.mainProblem || '',
    config.solutionType || '',
    mockup.tagline || '',
  );
  const nicheLabel = getNicheDisplayLabel(niche);

  const [codiSelection, setCodiSelection] = useState<CodiModalSelection | null>(null);

  useEffect(() => {
    if (!codiSelection) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCodiSelection(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [codiSelection]);

  const qrMatrix = useMemo(() => {
    if (!codiSelection) return null;
    return buildDeterministicQrMatrix(
      `${config.folio}|${codiSelection.serviceTitle}|${codiSelection.amountMxn}`,
    );
  }, [codiSelection, config.folio]);

  const navItems = (mockup.navItems.length > 0 ? mockup.navItems : ['Inicio', 'Servicios', 'Contacto']).slice(
    0,
    3,
  );
  const navTargets = ['#portal-hero', '#portal-servicios', '#portal-contacto'];

  return (
    <div
      className="w-full font-sans antialiased transition-colors duration-200"
      style={{
        backgroundColor: atm.bg,
        color: atm.text,
      }}
    >
      {/* Authorship ribbon */}
      <div
        className="px-4 py-2 text-center text-[11px] sm:text-xs tracking-[0.06em]"
        style={{
          backgroundColor: atm.ribbonBg,
          color: atm.ribbonText,
          borderBottom: `1px solid ${atm.hairline}`,
        }}
      >
        Prototipo creado con Chamania Studio · Folio {config.folio}
      </div>

      {/* Minimalist Boutique Top Bar */}
      <header
        style={{
          backgroundColor: atm.surface,
          borderBottom: `1px solid ${atm.hairline}`,
        }}
      >
        <div
          className={`mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 ${
            compactFrame ? 'px-5 py-4' : 'px-6 py-5 sm:px-10'
          }`}
        >
          <a
            href="#portal-hero"
            className="flex items-center gap-3 min-w-0"
            style={{ color: atm.text }}
          >
            {/* Dynamic Geometric Monogram */}
            <svg
              width="38"
              height="38"
              viewBox="0 0 38 38"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <polygon points="19,2 36,19 19,36 2,19" stroke={atm.gold} strokeWidth="1.2" />
              <rect
                x="7"
                y="7"
                width="24"
                height="24"
                stroke={atm.gold}
                strokeOpacity="0.45"
                strokeWidth="0.9"
              />
              <text
                x="19"
                y="23.5"
                textAnchor="middle"
                fill="currentColor"
                fontFamily="'Cormorant Garamond', Georgia, serif"
                fontSize="13.5"
                fontWeight="600"
              >
                {initials}
              </text>
            </svg>
            <NicheIllustration
              niche={niche}
              gold={atm.gold}
              accent={atm.accent}
              size={34}
              className="shrink-0 opacity-90"
            />
            <span className="font-serif text-xl sm:text-2xl font-semibold tracking-wide truncate">
              {mockup.brandTitle}
            </span>
          </a>

          {!compactFrame && (
            <nav aria-label="Navegación del portal" className="flex items-center gap-6 text-xs sm:text-sm">
              {navItems.map((label, idx) => (
                <a
                  key={label}
                  href={navTargets[idx] ?? '#portal-servicios'}
                  className="py-1 font-medium whitespace-nowrap transition-opacity hover:opacity-80"
                  style={{ color: atm.muted }}
                >
                  {label}
                </a>
              ))}
            </nav>
          )}
        </div>
      </header>

      {/* Editorial Hero */}
      <section
        id="portal-hero"
        className={`mx-auto max-w-4xl ${compactFrame ? 'px-5 py-10' : 'px-6 py-16 sm:px-10'}`}
      >
        <div
          className={`grid items-center gap-8 ${
            compactFrame ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12'
          }`}
        >
          <div className={compactFrame ? '' : 'md:col-span-7'}>
            <p
              className="text-xs font-semibold uppercase tracking-[0.2em]"
              style={{ color: atm.goldText }}
            >
              {mockup.tagline}
            </p>

            <h1
              className={`mt-3 font-serif font-semibold leading-[1.08] tracking-tight ${
                compactFrame ? 'text-2xl' : 'text-3xl sm:text-5xl'
              }`}
              style={{ color: atm.text }}
            >
              {mockup.heroHeadline}
            </h1>

            <p
              className="mt-5 max-w-2xl text-sm sm:text-base leading-relaxed text-justify hyphens-auto"
              style={{ color: atm.muted }}
            >
              {mockup.heroSubheadline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() =>
                  setCodiSelection({
                    serviceTitle: mockup.codiServiceLabel,
                    amountMxn: mockup.codiSampleAmountMxn,
                  })
                }
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md px-6 py-2.5 text-xs sm:text-sm font-semibold transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: atm.ctaBg,
                  color: atm.ctaText,
                  border: `1px solid ${atm.ctaBg}`,
                }}
              >
                <QrCode className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Reservar / Pagar con CoDi · Sin comisiones</span>
              </button>

              <div
                className="pl-5"
                style={{ borderLeft: `1px solid ${atm.hairline}` }}
              >
                <span
                  className="block text-[11px] uppercase tracking-[0.12em]"
                  style={{ color: atm.muted }}
                >
                  {mockup.statLabel}
                </span>
                <span
                  className="font-serif text-xl font-semibold tabular-nums"
                  style={{ color: atm.goldText }}
                >
                  {mockup.statValue}
                </span>
              </div>
            </div>
          </div>

          <aside
            aria-label="Ilustración editorial del giro"
            className={`${
              compactFrame ? '' : 'md:col-span-5'
            } flex flex-col items-center justify-center gap-3 rounded-xl px-5 py-7 text-center`}
            style={{
              backgroundColor: atm.surface,
              border: `1px solid ${atm.hairline}`,
            }}
          >
            <NicheIllustration
              niche={niche}
              gold={atm.gold}
              accent={atm.accent}
              size={168}
            />
            <span
              className="text-[11px] font-medium uppercase tracking-[0.14em]"
              style={{ color: atm.muted }}
            >
              {nicheLabel}
            </span>
          </aside>
        </div>
      </section>

      {/* Symmetric 3-Card Services Grid */}
      <section
        id="portal-servicios"
        style={{ borderTop: `1px solid ${atm.hairline}` }}
      >
        <div
          className={`mx-auto max-w-4xl ${compactFrame ? 'px-5 py-10' : 'px-6 py-16 sm:px-10'}`}
        >
          <div className="mb-7">
            <NicheSectionDivider niche={niche} gold={atm.gold} accent={atm.accent} />
          </div>
          <p
            className="text-xs font-semibold uppercase tracking-[0.2em]"
            style={{ color: atm.goldText }}
          >
            Servicios y Soluciones
          </p>
          <h2
            className="mt-2 font-serif text-2xl sm:text-3xl font-semibold"
            style={{ color: atm.text }}
          >
            Selección Principal
          </h2>

          <div
            className={`mt-8 grid gap-5 items-stretch ${
              compactFrame ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
            }`}
          >
            {mockup.features.slice(0, 3).map((feat, idx) => {
              const price = resolveFeaturePrice(
                feat,
                idx,
                mockup.codiSampleAmountMxn,
                config.priorityFeature,
              );
              return (
                <article
                  key={feat.title}
                  className="flex h-full flex-col justify-between rounded-lg p-6"
                  style={{
                    backgroundColor: atm.surface,
                    border: `1px solid ${atm.hairline}`,
                  }}
                >
                  <div>
                    <div
                      className="flex items-baseline justify-between gap-2 pb-3 mb-4"
                      style={{ borderBottom: `1px solid ${atm.hairline}` }}
                    >
                      <span
                        className="text-xs tracking-[0.14em] tabular-nums"
                        style={{ color: atm.muted }}
                      >
                        0{idx + 1}
                      </span>
                      <span
                        className="font-serif text-xl font-semibold tabular-nums"
                        style={{ color: atm.goldText }}
                      >
                        {price}
                      </span>
                    </div>

                    <h3
                      className="font-serif text-xl font-semibold leading-snug text-left"
                      style={{ color: atm.text }}
                    >
                      {feat.title}
                    </h3>

                    <p
                      className="mt-2.5 text-sm leading-relaxed text-justify hyphens-auto"
                      style={{ color: atm.muted }}
                    >
                      {feat.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setCodiSelection({
                        serviceTitle: feat.title,
                        amountMxn: price,
                      })
                    }
                    className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-85"
                    style={{
                      backgroundColor: 'transparent',
                      color: atm.goldText,
                      border: `1px solid ${atm.hairline}`,
                    }}
                  >
                    <span>Cobrar vía CoDi · {price}</span>
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Schedule, Location & Direct Contact Block */}
      <section
        id="portal-contacto"
        style={{ borderTop: `1px solid ${atm.hairline}` }}
      >
        <div
          className={`mx-auto max-w-4xl ${compactFrame ? 'px-5 py-10' : 'px-6 py-16 sm:px-10'}`}
        >
          <div className="mb-7">
            <NicheSectionDivider niche={niche} gold={atm.gold} accent={atm.accent} />
          </div>
          <div
            className={`grid gap-7 rounded-lg p-6 sm:p-8 items-center ${
              compactFrame ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12'
            }`}
            style={{
              backgroundColor: atm.surface,
              border: `1px solid ${atm.hairline}`,
            }}
          >
            <div className={compactFrame ? '' : 'md:col-span-7'}>
              <p
                className="text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: atm.goldText }}
              >
                Atención Personalizada
              </p>
              <h2
                className="mt-2 font-serif text-2xl sm:text-3xl font-semibold"
                style={{ color: atm.text }}
              >
                Horarios, Ubicación y Contacto Directo
              </h2>

              <dl className="mt-5 space-y-3.5 text-sm">
                <div>
                  <dt
                    className="text-[11px] font-semibold uppercase tracking-[0.14em]"
                    style={{ color: atm.goldText }}
                  >
                    Horarios
                  </dt>
                  <dd className="mt-0.5 text-justify hyphens-auto" style={{ color: atm.text }}>
                    {info.schedule}
                  </dd>
                </div>
                <div>
                  <dt
                    className="text-[11px] font-semibold uppercase tracking-[0.14em]"
                    style={{ color: atm.goldText }}
                  >
                    Ubicación y Cobertura
                  </dt>
                  <dd className="mt-0.5 text-justify hyphens-auto" style={{ color: atm.text }}>
                    {info.location}
                  </dd>
                </div>
                <div>
                  <dt
                    className="text-[11px] font-semibold uppercase tracking-[0.14em]"
                    style={{ color: atm.goldText }}
                  >
                    Contacto Directo
                  </dt>
                  <dd className="mt-0.5 text-justify hyphens-auto" style={{ color: atm.text }}>
                    {info.contact}
                  </dd>
                </div>
              </dl>
            </div>

            <div className={`${compactFrame ? '' : 'md:col-span-5'} flex flex-col gap-3`}>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md px-5 py-2.5 text-xs sm:text-sm font-semibold transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: atm.ctaBg,
                  color: atm.ctaText,
                }}
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Escribir por WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() =>
                  setCodiSelection({
                    serviceTitle: mockup.codiServiceLabel,
                    amountMxn: mockup.codiSampleAmountMxn,
                  })
                }
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md px-5 py-2.5 text-xs sm:text-sm font-medium transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: 'transparent',
                  color: atm.text,
                  border: `1px solid ${atm.hairline}`,
                }}
              >
                <QrCode className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Generar QR CoDi ({mockup.codiSampleAmountMxn})</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="px-6 py-6 text-xs"
        style={{
          borderTop: `1px solid ${atm.hairline}`,
          color: atm.muted,
        }}
      >
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
          <span>
            Prototipo creado con Chamania Studio · Folio {config.folio} · Atmósfera {atm.label}
          </span>
          {onExit && (
            <button
              type="button"
              onClick={onExit}
              className="inline-flex min-h-[40px] items-center gap-1.5 font-medium underline underline-offset-4"
              style={{ color: atm.goldText }}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Volver a Chamania Studio</span>
            </button>
          )}
        </div>
      </footer>

      {/* Interactive CoDi Payment Modal */}
      {codiSelection && qrMatrix && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="portal-codi-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setCodiSelection(null)}
        >
          <div
            className="w-full max-w-md rounded-xl p-6 sm:p-7 shadow-2xl"
            style={{
              backgroundColor: atm.surface,
              color: atm.text,
              border: `1px solid ${atm.hairline}`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-start justify-between gap-3 pb-4"
              style={{ borderBottom: `1px solid ${atm.hairline}` }}
            >
              <div>
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.2em]"
                  style={{ color: atm.goldText }}
                >
                  Cobro Directo CoDi
                </p>
                <h3
                  id="portal-codi-modal-title"
                  className="mt-1 font-serif text-2xl font-semibold"
                  style={{ color: atm.text }}
                >
                  {mockup.brandTitle}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setCodiSelection(null)}
                aria-label="Cerrar modal de cobro CoDi"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md transition-opacity hover:opacity-80"
                style={{
                  color: atm.muted,
                  border: `1px solid ${atm.hairline}`,
                }}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div
              className="mt-4 flex items-baseline justify-between gap-3 pb-4"
              style={{ borderBottom: `1px solid ${atm.hairline}` }}
            >
              <div>
                <span
                  className="block text-[11px] uppercase tracking-[0.12em]"
                  style={{ color: atm.muted }}
                >
                  Servicio seleccionado
                </span>
                <strong className="mt-0.5 block text-sm sm:text-base">
                  {codiSelection.serviceTitle}
                </strong>
              </div>
              <div className="text-right shrink-0">
                <span
                  className="block text-[11px] uppercase tracking-[0.12em]"
                  style={{ color: atm.muted }}
                >
                  Monto exacto
                </span>
                <strong
                  className="font-serif text-2xl font-semibold tabular-nums"
                  style={{ color: atm.goldText }}
                >
                  {codiSelection.amountMxn}
                </strong>
              </div>
            </div>

            <div className="my-5 flex flex-col items-center gap-2.5">
              <svg
                viewBox="0 0 25 25"
                width="176"
                height="176"
                shapeRendering="crispEdges"
                role="img"
                aria-label="Código QR CoDi de demostración"
                className="rounded-lg"
                style={{
                  backgroundColor: atm.qrBg,
                  border: `1px solid ${atm.hairline}`,
                }}
              >
                <rect width="25" height="25" fill={atm.qrBg} />
                {qrMatrix.map((row, r) =>
                  row.map((cell, c) =>
                    cell ? (
                      <rect
                        key={`${r}-${c}`}
                        x={c + 2}
                        y={r + 2}
                        width="1"
                        height="1"
                        fill={atm.qrFg}
                      />
                    ) : null,
                  ),
                )}
              </svg>
              <span
                className="text-xs tracking-wide tabular-nums"
                style={{ color: atm.muted }}
              >
                Folio {config.folio} · Sin comisiones bancarias
              </span>
            </div>

            <p
              className="mb-5 text-xs leading-relaxed text-justify hyphens-auto"
              style={{ color: atm.muted }}
            >
              QR CoDi de demostración para mostrar a tus clientes o socios cómo funciona el cobro
              inmediato sin comisiones en tu portal en producción.
            </p>

            <button
              type="button"
              onClick={() => setCodiSelection(null)}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: atm.ctaBg,
                color: atm.ctaText,
              }}
            >
              Cerrar vista de cobro
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
