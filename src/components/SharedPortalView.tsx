import { useState } from 'react';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import type { SharedPortalConfig } from '../utils/portalExport';

interface SharedPortalViewProps {
  config: SharedPortalConfig;
  onExit: () => void;
}

export function SharedPortalView({ config, onExit }: SharedPortalViewProps) {
  const [sectionIdx, setSectionIdx] = useState(0);
  const [codiDemoFeedback, setCodiDemoFeedback] = useState(false);
  const { mockup } = config;

  return (
    <div className="min-h-screen bg-[#0D0C10] text-[#F5EFE6] flex flex-col justify-between">
      <div>
        <header className="border-b border-white/10 bg-[#15141B] px-4 py-4 sm:px-8">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
            <span
              className="font-serif text-2xl font-semibold"
              style={{ color: mockup.primaryColor }}
            >
              {mockup.brandTitle}
            </span>
            <nav className="flex items-center gap-6 text-sm">
              {mockup.navItems.map((item, idx) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSectionIdx(idx)}
                  className={`py-1 transition-colors ${
                    sectionIdx === idx
                      ? 'border-b font-semibold text-[#F5EFE6]'
                      : 'text-[#B6AFA4] hover:text-[#F5EFE6]'
                  }`}
                  style={sectionIdx === idx ? { borderColor: mockup.accentColor } : undefined}
                >
                  {item}
                </button>
              ))}
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-14 sm:px-8 space-y-12">
          <div>
            <p
              className="text-xs font-semibold uppercase tracking-[0.16em]"
              style={{ color: mockup.accentColor }}
            >
              {mockup.tagline}
            </p>
            <h1 className="mt-3 font-serif text-4xl sm:text-5xl font-semibold leading-tight text-[#F5EFE6]">
              {mockup.heroHeadline}
            </h1>
            <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-justify hyphens-auto text-[#D8D1C7]">
              {mockup.heroSubheadline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => setCodiDemoFeedback(true)}
                className="min-h-[44px] rounded-md px-6 py-3 text-sm font-semibold text-[#0D0C10]"
                style={{ backgroundColor: mockup.primaryColor }}
              >
                {mockup.ctaLabel}
              </button>

              <div>
                <span className="block text-xs text-[#B6AFA4]">{mockup.statLabel}</span>
                <span
                  className="font-serif text-xl font-semibold tabular-nums"
                  style={{ color: mockup.accentColor }}
                >
                  {mockup.statValue}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {mockup.features.map((feat) => (
              <article
                key={feat.title}
                className="flex h-full flex-col justify-between rounded-md border border-white/10 bg-[#15141B] p-6"
              >
                <h2
                  className="font-serif text-2xl font-semibold"
                  style={{ color: mockup.primaryColor }}
                >
                  {feat.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-justify hyphens-auto text-[#D8D1C7]">
                  {feat.description}
                </p>
              </article>
            ))}
          </div>

          <section className="rounded-md border border-white/15 bg-[#15141B] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#F5EFE6]">
                {mockup.codiServiceLabel}
              </h2>
              <p className="mt-1 text-sm text-[#B6AFA4]">
                Pago directo vía CoDi sin comisiones · {mockup.codiSampleAmountMxn}
              </p>
              {codiDemoFeedback && (
                <p className="mt-3 flex items-center gap-2 text-xs text-[#48CFCB]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Cobro CoDi preparado para {mockup.brandTitle}. Folio {config.folio}.
                  </span>
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setCodiDemoFeedback(true)}
              className="min-h-[44px] rounded-md border px-5 py-2.5 text-sm font-semibold"
              style={{ borderColor: mockup.accentColor, color: mockup.accentColor }}
            >
              Pagar vía CoDi ({mockup.codiSampleAmountMxn})
            </button>
          </section>

          <section className="rounded-md border border-white/10 bg-[#15141B] p-6">
            <p className="text-xs font-medium uppercase tracking-[0.14em]" style={{ color: mockup.primaryColor }}>
              Asistente Virtual
            </p>
            <p className="mt-2 text-sm leading-relaxed text-justify hyphens-auto text-[#D8D1C7]">{config.agentGreeting}</p>
          </section>
        </main>
      </div>

      <footer className="border-t border-white/10 px-4 py-5 sm:px-8">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 text-xs text-[#B6AFA4]">
          <span>Portal generado con Chamania Studio · Folio {config.folio}</span>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-[#E5C67E] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Volver a Chamania Studio</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
