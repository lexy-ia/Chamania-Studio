import {
  detectBusinessNiche,
  getNicheDisplayLabel,
  renderNicheArtworkSvgString,
  renderNicheDividerSvgString,
} from './nicheSvg';

export interface PortalFeatureItem {
  title: string;
  description: string;
  priceMxn?: string;
}

export interface SharedPortalConfig {
  folio: string;
  transactionId?: string;
  businessName: string;
  solutionType: string;
  visualStyle?: string;
  priorityFeature?: string;
  mainProblem?: string;
  mockup: {
    brandTitle: string;
    tagline: string;
    primaryColor: string;
    accentColor: string;
    heroHeadline: string;
    heroSubheadline: string;
    navItems: string[];
    features: PortalFeatureItem[];
    ctaLabel: string;
    codiServiceLabel: string;
    codiSampleAmountMxn: string;
    statLabel: string;
    statValue: string;
    scheduleText?: string;
    locationText?: string;
    contactText?: string;
  };
  agentGreeting: string;
}

export interface BoutiqueAtmosphere {
  variant: 'obsidian' | 'ivory';
  label: string;
  bg: string;
  surface: string;
  surfaceSubtle: string;
  text: string;
  muted: string;
  gold: string;
  goldText: string;
  accent: string;
  ctaBg: string;
  ctaText: string;
  hairline: string;
  ribbonBg: string;
  ribbonText: string;
  qrFg: string;
  qrBg: string;
}

export function resolveBoutiqueAtmosphere(visualStyle?: string): BoutiqueAtmosphere {
  const isIvory = /claro|luminoso|marfil|salvia|blanco|crema|arena|corporativo/i.test(
    visualStyle || '',
  );

  if (isIvory) {
    return {
      variant: 'ivory',
      label: 'Marfil & Salvia Editorial',
      bg: '#F6F3EC',
      surface: '#FCFBF8',
      surfaceSubtle: '#EFEAE0',
      text: '#1C1B20',
      muted: '#57534E',
      gold: '#C5A059',
      goldText: '#8A6A2B',
      accent: '#3D6B66',
      ctaBg: '#3D6B66',
      ctaText: '#F6F3EC',
      hairline: 'rgba(197, 160, 89, 0.28)',
      ribbonBg: '#EFEAE0',
      ribbonText: '#1C1B20',
      qrFg: '#1C1B20',
      qrBg: '#FFFFFF',
    };
  }

  return {
    variant: 'obsidian',
    label: 'Obsidiana & Oro Viejo',
    bg: '#0D0C10',
    surface: '#15141B',
    surfaceSubtle: '#1B1923',
    text: '#F5F2EB',
    muted: '#B6AFA4',
    gold: '#C5A059',
    goldText: '#C5A059',
    accent: '#48CFCB',
    ctaBg: '#C5A059',
    ctaText: '#0D0C10',
    hairline: 'rgba(197, 160, 89, 0.28)',
    ribbonBg: '#131218',
    ribbonText: '#E5C67E',
    qrFg: '#0D0C10',
    qrBg: '#F5F2EB',
  };
}

export function getCompanyInitials(brandTitle: string): string {
  const stopWords = new Set(['y', 'e', 'de', 'del', 'la', 'las', 'el', 'los', '&', 'en']);
  const words = brandTitle
    .replace(/[·\-–—|,/]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0 && !stopWords.has(w.toLowerCase()));

  if (words.length === 0) return 'CH';
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

export function resolveFeaturePrice(
  feature: PortalFeatureItem,
  index: number,
  fallbackAmount: string,
  priorityFeature?: string,
): string {
  if (feature.priceMxn && feature.priceMxn.trim()) {
    const trimmed = feature.priceMxn.trim();
    return /mxn/i.test(trimmed) ? trimmed : `${trimmed} MXN`;
  }

  if (priorityFeature) {
    const priceMatches = priorityFeature.match(/\$[\d,.]+(?:\s*MXN)?/gi);
    if (priceMatches && priceMatches[index]) {
      const m = priceMatches[index].trim();
      return /mxn/i.test(m) ? m : `${m} MXN`;
    }
  }

  const numericBase = Number(fallbackAmount.replace(/[^\d]/g, '')) || 450;
  const multipliers = [1, 1.8, 2.5];
  const computed = Math.round((numericBase * (multipliers[index] ?? 1)) / 50) * 50 || 450;
  return `$${computed.toLocaleString('es-MX')} MXN`;
}

export function resolveScheduleLocationContact(config: SharedPortalConfig): {
  schedule: string;
  location: string;
  contact: string;
} {
  const m = config.mockup;
  const rawPriority = config.priorityFeature || '';
  const scheduleMatch = rawPriority.match(/horario[s]?:\s*([^.]+)/i);

  const schedule =
    m.scheduleText?.trim() ||
    (scheduleMatch ? scheduleMatch[1].trim() : 'Lunes a sábado · Atención bajo cita previa');

  const location =
    m.locationText?.trim() ||
    'Atención presencial y cobertura digital en México';

  const contact =
    m.contactText?.trim() ||
    'Confirmación inmediata vía WhatsApp y cobros directos CoDi sin comisiones';

  return { schedule, location, contact };
}

export function buildPortalWhatsappUrl(
  businessName: string,
  folio: string,
  serviceLabel?: string,
): string {
  const lines = [
    `Hola ${businessName}, vengo de tu portal digital (Folio ${folio}).`,
    serviceLabel
      ? `Me interesa reservar / consultar sobre: ${serviceLabel}.`
      : 'Me gustaría solicitar más información y disponibilidad.',
  ];
  return `https://wa.me/?text=${encodeURIComponent(lines.join(' '))}`;
}

export function buildDeterministicQrMatrix(seedText: string): boolean[][] {
  const size = 21;
  const matrix: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false),
  );
  const reserved: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false),
  );

  const placeFinder = (row0: number, col0: number) => {
    for (let r = -1; r <= 7; r += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const rr = row0 + r;
        const cc = col0 + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        reserved[rr][cc] = true;
        if (r === -1 || r === 7 || c === -1 || c === 7) {
          matrix[rr][cc] = false;
        } else if (
          r === 0 ||
          r === 6 ||
          c === 0 ||
          c === 6 ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4)
        ) {
          matrix[rr][cc] = true;
        } else {
          matrix[rr][cc] = false;
        }
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i += 1) {
    reserved[6][i] = true;
    matrix[6][i] = i % 2 === 0;
    reserved[i][6] = true;
    matrix[i][6] = i % 2 === 0;
  }

  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (reserved[r][c]) continue;
      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      matrix[r][c] = ((hash >>> 16) & 1) === 1 || (r + c) % 7 === 0;
    }
  }

  return matrix;
}

function sanitizeHex(value: unknown, fallback: string): string {
  if (typeof value === 'string' && /^#[0-9A-Fa-f]{6}$/.test(value.trim())) {
    return value.trim();
  }
  return fallback;
}

function cleanStr(value: unknown, maxLen: number, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLen) || fallback;
}

export function encodePortalConfigToQuery(config: SharedPortalConfig): string {
  const json = JSON.stringify(config);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodePortalConfigFromQuery(encoded: string): SharedPortalConfig | null {
  try {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Record<string, any>;
    if (!parsed || typeof parsed !== 'object' || !parsed.mockup) return null;

    const m = parsed.mockup as Record<string, any>;
    return {
      folio: cleanStr(parsed.folio, 32, 'CHM-2026-DEMO'),
      transactionId: cleanStr(parsed.transactionId, 64) || undefined,
      businessName: cleanStr(parsed.businessName, 120, 'Portal Empresarial'),
      solutionType: cleanStr(parsed.solutionType, 80, 'Portal Web'),
      visualStyle: cleanStr(parsed.visualStyle, 140) || undefined,
      priorityFeature: cleanStr(parsed.priorityFeature, 500) || undefined,
      mainProblem: cleanStr(parsed.mainProblem, 320) || undefined,
      agentGreeting: cleanStr(
        parsed.agentGreeting,
        240,
        'Hola, estoy listo para atender tus dudas o agendar tu servicio.',
      ),
      mockup: {
        brandTitle: cleanStr(m.brandTitle, 60, 'Mi Negocio'),
        tagline: cleanStr(m.tagline, 100, 'Atención directa'),
        primaryColor: sanitizeHex(m.primaryColor, '#C5A059'),
        accentColor: sanitizeHex(m.accentColor, '#48CFCB'),
        heroHeadline: cleanStr(m.heroHeadline, 120, 'Bienvenido a nuestro portal'),
        heroSubheadline: cleanStr(m.heroSubheadline, 220, 'Servicios y atención inmediata'),
        navItems: Array.isArray(m.navItems)
          ? m.navItems.slice(0, 3).map((x: unknown) => cleanStr(x, 24)).filter(Boolean)
          : ['Inicio', 'Servicios', 'Contacto'],
        features: Array.isArray(m.features)
          ? m.features.slice(0, 3).map((f: any) => ({
              title: cleanStr(f?.title, 60, 'Servicio'),
              description: cleanStr(f?.description, 160, 'Atención personalizada.'),
              priceMxn: cleanStr(f?.priceMxn, 28) || undefined,
            }))
          : [],
        ctaLabel: cleanStr(m.ctaLabel, 48, 'Reservar / Pagar con CoDi'),
        codiServiceLabel: cleanStr(m.codiServiceLabel, 70, 'Anticipo de servicio'),
        codiSampleAmountMxn: cleanStr(m.codiSampleAmountMxn, 24, '$500 MXN'),
        statLabel: cleanStr(m.statLabel, 48, 'Disponibilidad'),
        statValue: cleanStr(m.statValue, 32, '24/7'),
        scheduleText: cleanStr(m.scheduleText, 140) || undefined,
        locationText: cleanStr(m.locationText, 140) || undefined,
        contactText: cleanStr(m.contactText, 140) || undefined,
      },
    };
  } catch {
    return null;
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderQrSvgString(seedText: string, fg: string, bg: string): string {
  const matrix = buildDeterministicQrMatrix(seedText);
  const rects: string[] = [];
  for (let r = 0; r < matrix.length; r += 1) {
    for (let c = 0; c < matrix[r].length; c += 1) {
      if (matrix[r][c]) {
        rects.push(`<rect x="${c + 2}" y="${r + 2}" width="1" height="1" fill="${fg}" />`);
      }
    }
  }
  return `<svg viewBox="0 0 25 25" width="176" height="176" shape-rendering="crispEdges" role="img" aria-label="Código QR CoDi de demostración" style="display:block;border-radius:8px;background:${bg};border:1px solid rgba(197,160,89,0.35);"><rect width="25" height="25" fill="${bg}"/>${rects.join('')}</svg>`;
}

export function generateStandalonePortalHtml(config: SharedPortalConfig): string {
  const m = config.mockup;
  const atm = resolveBoutiqueAtmosphere(config.visualStyle);
  const initials = escapeHtml(getCompanyInitials(m.brandTitle || config.businessName));
  const title = escapeHtml(m.brandTitle);
  const tagline = escapeHtml(m.tagline);
  const headline = escapeHtml(m.heroHeadline);
  const subheadline = escapeHtml(m.heroSubheadline);
  const codiLabel = escapeHtml(m.codiServiceLabel);
  const codiAmount = escapeHtml(m.codiSampleAmountMxn);
  const statLabel = escapeHtml(m.statLabel);
  const statValue = escapeHtml(m.statValue);
  const folio = escapeHtml(config.folio);
  const greeting = escapeHtml(config.agentGreeting);
  const businessName = escapeHtml(config.businessName);
  const firstFeatureTitle = escapeHtml(m.features[0]?.title || codiLabel);
  const info = resolveScheduleLocationContact(config);
  const whatsappUrl = buildPortalWhatsappUrl(config.businessName, config.folio);
  const niche = detectBusinessNiche(
    config.businessName,
    config.mainProblem || '',
    config.solutionType || '',
    m.tagline || '',
  );
  const nicheLabel = escapeHtml(getNicheDisplayLabel(niche));
  const headerEmblemSvg = renderNicheArtworkSvgString(niche, atm.gold, atm.accent, 34);
  const heroArtworkSvg = renderNicheArtworkSvgString(niche, atm.gold, atm.accent, 180);
  const sectionDividerSvg = renderNicheDividerSvgString(niche, atm.gold, atm.accent);

  const navTargets = ['#inicio-portal', '#servicios', '#contacto'];
  const navHtml = (m.navItems.length > 0 ? m.navItems : ['Inicio', 'Servicios', 'Contacto'])
    .slice(0, 3)
    .map(
      (item, idx) =>
        `<a href="${navTargets[idx] || '#servicios'}" class="nav-link">${escapeHtml(item)}</a>`,
    )
    .join('');

  const featuresData = m.features.slice(0, 3).map((f, idx) => ({
    title: f.title,
    description: f.description,
    priceMxn: resolveFeaturePrice(f, idx, m.codiSampleAmountMxn, config.priorityFeature),
  }));

  const featuresHtml = featuresData
    .map(
      (f, idx) => `
      <article class="card fade-in" style="animation-delay:${idx * 70}ms;">
        <div>
          <div class="card-head">
            <span class="card-index">0${idx + 1}</span>
            <span class="card-price">${escapeHtml(f.priceMxn)}</span>
          </div>
          <h3>${escapeHtml(f.title)}</h3>
          <p class="card-desc">${escapeHtml(f.description)}</p>
        </div>
        <button
          type="button"
          class="btn btn-card codi-trigger"
          data-service="${escapeHtml(f.title)}"
          data-amount="${escapeHtml(f.priceMxn)}"
        >
          Cobrar vía CoDi · ${escapeHtml(f.priceMxn)}
        </button>
      </article>`,
    )
    .join('');

  const defaultQrSvg = renderQrSvgString(
    `${config.folio}|${m.codiServiceLabel}|${m.codiSampleAmountMxn}`,
    atm.qrFg,
    atm.qrBg,
  );

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} — Portal Boutique Oficial</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: ${atm.bg};
      --surface: ${atm.surface};
      --surface-subtle: ${atm.surfaceSubtle};
      --text: ${atm.text};
      --muted: ${atm.muted};
      --gold: ${atm.gold};
      --gold-text: ${atm.goldText};
      --accent: ${atm.accent};
      --cta-bg: ${atm.ctaBg};
      --cta-text: ${atm.ctaText};
      --hairline: ${atm.hairline};
      --ribbon-bg: ${atm.ribbonBg};
      --ribbon-text: ${atm.ribbonText};
    }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
    }
    .container { max-width: 56rem; margin: 0 auto; padding-left: 24px; padding-right: 24px; }
    .chamania-ribbon {
      background: var(--ribbon-bg);
      border-bottom: 1px solid var(--hairline);
      padding: 9px 20px;
      text-align: center;
      font-size: 0.75rem;
      letter-spacing: 0.06em;
      color: var(--ribbon-text);
    }
    header {
      border-bottom: 1px solid var(--hairline);
      background: var(--surface);
      padding: 18px 0;
    }
    .nav-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    .brand-lockup { display: flex; align-items: center; gap: 12px; text-decoration: none; color: var(--text); }
    .brand-name {
      font-family: "Cormorant Garamond", Georgia, serif;
      font-size: 1.5rem;
      font-weight: 600;
      letter-spacing: 0.03em;
      color: var(--text);
    }
    .nav-links { display: flex; gap: 24px; flex-wrap: wrap; }
    .nav-link {
      color: var(--muted);
      text-decoration: none;
      font-size: 0.88rem;
      font-weight: 500;
      padding: 6px 0;
      border-bottom: 1px solid transparent;
      transition: color 180ms ease, border-color 180ms ease;
    }
    .nav-link:hover { color: var(--text); border-bottom-color: var(--gold); }
    section.boutique-section { padding-top: 64px; padding-bottom: 64px; }
    section.boutique-divider { border-top: 1px solid var(--hairline); }
    .kicker {
      margin: 0 0 14px;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: var(--gold-text);
    }
    h1 {
      font-family: "Cormorant Garamond", Georgia, serif;
      font-size: clamp(2.25rem, 4.4vw, 3.5rem);
      font-weight: 600;
      line-height: 1.08;
      margin: 0 0 20px;
      max-width: 44rem;
      text-wrap: balance;
      color: var(--text);
    }
    .section-title {
      font-family: "Cormorant Garamond", Georgia, serif;
      font-size: clamp(1.75rem, 3vw, 2.35rem);
      font-weight: 600;
      line-height: 1.15;
      margin: 0 0 8px;
      color: var(--text);
    }
    .lead {
      color: var(--muted);
      font-size: 1.02rem;
      max-width: 40rem;
      margin: 0 0 32px;
      text-align: justify;
      hyphens: auto;
    }
    .hero-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.85fr);
      gap: 40px;
      align-items: center;
    }
    @media (max-width: 780px) {
      .hero-grid { grid-template-columns: 1fr; gap: 28px; }
    }
    .hero-visual-card {
      background: var(--surface);
      border: 1px solid var(--hairline);
      border-radius: 10px;
      padding: 28px 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 14px;
    }
    .niche-caption {
      font-size: 0.72rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--muted);
    }
    .section-ornament {
      margin: 0 0 28px;
      display: flex;
      justify-content: center;
    }
    .hero-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 24px; }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 11px 24px;
      border-radius: 6px;
      font-family: "Plus Jakarta Sans", sans-serif;
      font-weight: 600;
      font-size: 0.88rem;
      cursor: pointer;
      border: 1px solid var(--cta-bg);
      background: var(--cta-bg);
      color: var(--cta-text);
      text-decoration: none;
      transition: opacity 180ms ease, transform 180ms ease, border-color 180ms ease;
    }
    .btn:hover { opacity: 0.92; transform: translateY(-1px); }
    .btn-outline {
      background: transparent;
      color: var(--text);
      border: 1px solid var(--hairline);
    }
    .btn-outline:hover { border-color: var(--gold); }
    .btn-card {
      width: 100%;
      margin-top: 24px;
      background: transparent;
      color: var(--gold-text);
      border: 1px solid var(--hairline);
    }
    .btn-card:hover {
      background: var(--cta-bg);
      color: var(--cta-text);
      border-color: var(--cta-bg);
    }
    .stat-inline { padding-left: 20px; border-left: 1px solid var(--hairline); }
    .stat-inline small { display: block; font-size: 0.72rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
    .stat-inline strong {
      font-family: "Cormorant Garamond", serif;
      font-size: 1.55rem;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--gold-text);
    }
    .services-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 20px;
      margin-top: 32px;
      align-items: stretch;
    }
    @media (max-width: 780px) {
      .services-grid { grid-template-columns: 1fr; }
    }
    .card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: var(--surface);
      border: 1px solid var(--hairline);
      border-radius: 8px;
      padding: 26px;
    }
    .card-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 14px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--hairline);
    }
    .card-index { font-size: 0.75rem; font-variant-numeric: tabular-nums; color: var(--muted); letter-spacing: 0.14em; }
    .card-price {
      font-family: "Cormorant Garamond", serif;
      font-size: 1.35rem;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--gold-text);
    }
    .card h3 {
      font-family: "Cormorant Garamond", serif;
      font-size: 1.45rem;
      font-weight: 600;
      line-height: 1.2;
      margin: 0 0 10px;
      color: var(--text);
    }
    .card-desc {
      margin: 0;
      font-size: 0.9rem;
      color: var(--muted);
      text-align: justify;
      hyphens: auto;
    }
    .contact-panel {
      background: var(--surface);
      border: 1px solid var(--hairline);
      border-radius: 8px;
      padding: 32px;
      display: grid;
      grid-template-columns: 1.4fr 1fr;
      gap: 28px;
      align-items: center;
    }
    @media (max-width: 720px) {
      .contact-panel { grid-template-columns: 1fr; padding: 24px; }
    }
    .info-list { display: grid; gap: 14px; margin-top: 18px; }
    .info-item small {
      display: block;
      font-size: 0.72rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--gold-text);
    }
    .info-item p { margin: 2px 0 0; font-size: 0.92rem; color: var(--text); text-align: justify; hyphens: auto; }
    .assistant-box {
      margin-top: 28px;
      background: var(--surface);
      border: 1px solid var(--hairline);
      border-radius: 8px;
      padding: 24px;
    }
    .demo-chat-row { margin-top: 14px; display: flex; gap: 10px; flex-wrap: wrap; }
    .demo-input {
      flex: 1;
      min-width: 200px;
      min-height: 44px;
      border-radius: 6px;
      border: 1px solid var(--hairline);
      background: var(--bg);
      color: var(--text);
      padding: 10px 14px;
      font-size: 0.9rem;
    }
    #demo-reply { margin-top: 12px; color: var(--accent); font-size: 0.88rem; display: none; }
    footer {
      border-top: 1px solid var(--hairline);
      padding: 28px 24px;
      text-align: center;
      color: var(--muted);
      font-size: 0.8rem;
    }
    /* Interactive CoDi Modal */
    .codi-backdrop {
      position: fixed;
      inset: 0;
      z-index: 60;
      background: rgba(10, 9, 13, 0.76);
      backdrop-filter: blur(4px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .codi-backdrop.open { display: flex; animation: modalFade 180ms ease-out; }
    .codi-modal {
      width: 100%;
      max-width: 420px;
      background: var(--surface);
      color: var(--text);
      border: 1px solid var(--hairline);
      border-radius: 10px;
      padding: 28px;
      box-shadow: 0 24px 64px rgba(0,0,0,0.45);
    }
    .modal-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      border-bottom: 1px solid var(--hairline);
      padding-bottom: 14px;
    }
    .modal-close {
      background: transparent;
      border: 1px solid var(--hairline);
      color: var(--muted);
      border-radius: 6px;
      min-width: 36px;
      min-height: 36px;
      cursor: pointer;
      font-size: 1rem;
    }
    .modal-summary {
      margin-top: 18px;
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
      border-bottom: 1px solid var(--hairline);
      padding-bottom: 14px;
    }
    .modal-qr-wrap {
      margin: 22px auto 14px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .fade-in { animation: gentleRise 280ms cubic-bezier(0.16, 1, 0.3, 1) both; }
    @keyframes gentleRise {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes modalFade {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @media (prefers-reduced-motion: reduce) {
      .fade-in, .codi-backdrop.open { animation: none !important; }
      .btn:hover { transform: none; }
    }
  </style>
</head>
<body>
  <div class="chamania-ribbon">
    Prototipo creado con Chamania Studio · Folio ${folio}
  </div>

  <header>
    <div class="container nav-row">
      <a href="#inicio-portal" class="brand-lockup">
        <svg width="38" height="38" viewBox="0 0 38 38" fill="none" aria-hidden="true">
          <polygon points="19,2 36,19 19,36 2,19" stroke="#C5A059" stroke-width="1.2" />
          <rect x="7" y="7" width="24" height="24" stroke="rgba(197,160,89,0.45)" stroke-width="0.9" />
          <text x="19" y="23.5" text-anchor="middle" fill="currentColor" font-family="'Cormorant Garamond', Georgia, serif" font-size="13.5" font-weight="600">${initials}</text>
        </svg>
        <span style="display:inline-flex;align-items:center;opacity:0.9;">${headerEmblemSvg}</span>
        <span class="brand-name">${title}</span>
      </a>
      <nav class="nav-links" aria-label="Navegación del portal">${navHtml}</nav>
    </div>
  </header>

  <main>
    <section id="inicio-portal" class="container boutique-section fade-in">
      <div class="hero-grid">
        <div>
          <p class="kicker">${tagline}</p>
          <h1>${headline}</h1>
          <p class="lead">${subheadline}</p>
          <div class="hero-actions">
            <button
              type="button"
              class="btn codi-trigger"
              data-service="${codiLabel}"
              data-amount="${codiAmount}"
            >
              Reservar / Pagar con CoDi · Sin comisiones
            </button>
            <div class="stat-inline">
              <small>${statLabel}</small>
              <strong>${statValue}</strong>
            </div>
          </div>
        </div>
        <aside class="hero-visual-card" aria-label="Ilustración editorial del giro">
          ${heroArtworkSvg}
          <span class="niche-caption">${nicheLabel}</span>
        </aside>
      </div>
    </section>

    <section id="servicios" class="container boutique-section boutique-divider">
      <div class="section-ornament">${sectionDividerSvg}</div>
      <p class="kicker">Servicios y Soluciones</p>
      <h2 class="section-title">Selección Principal</h2>
      <div class="services-grid">${featuresHtml}</div>
    </section>

    <section id="contacto" class="container boutique-section boutique-divider">
      <div class="section-ornament">${sectionDividerSvg}</div>
      <div class="contact-panel">
        <div>
          <p class="kicker">Atención Personalizada</p>
          <h2 class="section-title">Horarios, Ubicación y Contacto Directo</h2>
          <div class="info-list">
            <div class="info-item">
              <small>Horarios</small>
              <p>${escapeHtml(info.schedule)}</p>
            </div>
            <div class="info-item">
              <small>Ubicación y Cobertura</small>
              <p>${escapeHtml(info.location)}</p>
            </div>
            <div class="info-item">
              <small>Contacto Directo</small>
              <p>${escapeHtml(info.contact)}</p>
            </div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:12px;">
          <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="btn">
            Escribir por WhatsApp
          </a>
          <button
            type="button"
            class="btn btn-outline codi-trigger"
            data-service="${codiLabel}"
            data-amount="${codiAmount}"
          >
            Generar QR CoDi (${codiAmount})
          </button>
        </div>
      </div>

      <div class="assistant-box">
        <p class="kicker" style="margin-bottom:6px;">Asistente Virtual · Vista Demostrativa</p>
        <p style="margin:0;font-size:0.94rem;text-align:justify;hyphens:auto;color:var(--muted);">${greeting}</p>
        <div class="demo-chat-row">
          <input id="demo-question" class="demo-input" type="text" placeholder="Escribe una consulta sobre ${firstFeatureTitle}..." />
          <button type="button" id="demo-ask-btn" class="btn">Simular consulta</button>
        </div>
        <p id="demo-reply"></p>
      </div>
    </section>
  </main>

  <footer>
    Prototipo creado con Chamania Studio · Folio ${folio} · Plantilla estática sin llaves de API expuestas
  </footer>

  <!-- Interactive CoDi Payment Modal -->
  <div id="codi-modal-backdrop" class="codi-backdrop" role="dialog" aria-modal="true" aria-labelledby="codi-modal-title">
    <div class="codi-modal">
      <div class="modal-top">
        <div>
          <p class="kicker" style="margin:0 0 4px;">Cobro Directo CoDi</p>
          <h3 id="codi-modal-title" style="margin:0;font-family:'Cormorant Garamond',serif;font-size:1.55rem;font-weight:600;">${title}</h3>
        </div>
        <button type="button" id="codi-modal-close" class="modal-close" aria-label="Cerrar modal">✕</button>
      </div>

      <div class="modal-summary">
        <div>
          <small style="display:block;font-size:0.72rem;text-transform:uppercase;letter-spacing:0.12em;color:var(--muted);">Servicio seleccionado</small>
          <strong id="codi-modal-service" style="font-size:0.98rem;">${codiLabel}</strong>
        </div>
        <div style="text-align:right;">
          <small style="display:block;font-size:0.72rem;text-transform:uppercase;letter-spacing:0.12em;color:var(--muted);">Monto exacto</small>
          <strong id="codi-modal-amount" style="font-family:'Cormorant Garamond',serif;font-size:1.55rem;font-variant-numeric:tabular-nums;color:var(--gold-text);">${codiAmount}</strong>
        </div>
      </div>

      <div class="modal-qr-wrap">
        <div id="codi-qr-slot">${defaultQrSvg}</div>
        <span style="font-size:0.74rem;letter-spacing:0.08em;color:var(--muted);font-variant-numeric:tabular-nums;">Folio ${folio} · Sin comisiones bancarias</span>
      </div>

      <p style="margin:0 0 16px;font-size:0.82rem;color:var(--muted);text-align:justify;hyphens:auto;">
        QR CoDi de demostración para ${businessName}. Al activar tu versión en producción con Chamania Studio, este modal genera cobros reales al instante vía Banxico / Pey.
      </p>
      <button type="button" id="codi-modal-done" class="btn" style="width:100%;">Cerrar vista de cobro</button>
    </div>
  </div>

  <script>
    (function () {
      var backdrop = document.getElementById('codi-modal-backdrop');
      var serviceEl = document.getElementById('codi-modal-service');
      var amountEl = document.getElementById('codi-modal-amount');
      var closeBtn = document.getElementById('codi-modal-close');
      var doneBtn = document.getElementById('codi-modal-done');
      var qrSlot = document.getElementById('codi-qr-slot');
      var triggers = document.querySelectorAll('.codi-trigger');

      function renderQr(seedText) {
        if (!qrSlot) return;
        var size = 21;
        var m = [];
        var res = [];
        for (var r = 0; r < size; r++) {
          m.push(new Array(size).fill(false));
          res.push(new Array(size).fill(false));
        }
        function place(r0, c0) {
          for (var r = -1; r <= 7; r++) {
            for (var c = -1; c <= 7; c++) {
              var rr = r0 + r, cc = c0 + c;
              if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
              res[rr][cc] = true;
              m[rr][cc] = !(r === -1 || r === 7 || c === -1 || c === 7) &&
                (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
            }
          }
        }
        place(0, 0); place(0, size - 7); place(size - 7, 0);
        for (var i = 8; i < size - 8; i++) {
          res[6][i] = true; m[6][i] = i % 2 === 0;
          res[i][6] = true; m[i][6] = i % 2 === 0;
        }
        var h = 2166136261;
        for (var k = 0; k < seedText.length; k++) {
          h ^= seedText.charCodeAt(k);
          h = Math.imul(h, 16777619);
        }
        var svgRects = '';
        for (var r2 = 0; r2 < size; r2++) {
          for (var c2 = 0; c2 < size; c2++) {
            if (!res[r2][c2]) {
              h ^= (r2 * 31 + c2 * 17) & 255;
              h = Math.imul(h, 16777619);
              m[r2][c2] = ((h >>> 16) & 1) === 1 || (r2 + c2) % 7 === 0;
            }
            if (m[r2][c2]) {
              svgRects += '<rect x="' + (c2 + 2) + '" y="' + (r2 + 2) + '" width="1" height="1" fill="${atm.qrFg}"/>';
            }
          }
        }
        qrSlot.innerHTML = '<svg viewBox="0 0 25 25" width="176" height="176" shape-rendering="crispEdges" role="img" aria-label="Código QR CoDi de demostración" style="display:block;border-radius:8px;background:${atm.qrBg};border:1px solid rgba(197,160,89,0.35);"><rect width="25" height="25" fill="${atm.qrBg}"/>' + svgRects + '</svg>';
      }

      function openCodiModal(service, amount) {
        if (serviceEl) serviceEl.textContent = service;
        if (amountEl) amountEl.textContent = amount;
        renderQr('${folio}|' + service + '|' + amount);
        if (backdrop) backdrop.classList.add('open');
      }

      function closeCodiModal() {
        if (backdrop) backdrop.classList.remove('open');
      }

      triggers.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var s = btn.getAttribute('data-service') || '${codiLabel}';
          var a = btn.getAttribute('data-amount') || '${codiAmount}';
          openCodiModal(s, a);
        });
      });

      if (closeBtn) closeBtn.addEventListener('click', closeCodiModal);
      if (doneBtn) doneBtn.addEventListener('click', closeCodiModal);
      if (backdrop) {
        backdrop.addEventListener('click', function (ev) {
          if (ev.target === backdrop) closeCodiModal();
        });
      }
      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape') closeCodiModal();
      });

      var askBtn = document.getElementById('demo-ask-btn');
      var askInput = document.getElementById('demo-question');
      var replyEl = document.getElementById('demo-reply');
      if (askBtn && askInput && replyEl) {
        askBtn.addEventListener('click', function () {
          var q = String(askInput.value || '').trim();
          replyEl.textContent = q
            ? 'Modo demostración local: en tu versión en producción el agente IA responderá en tiempo real sobre "' + q.slice(0, 80) + '" y enviará el cobro CoDi.'
            : 'Modo demostración local: escribe una consulta o solicita tu arranque formal con Chamania Studio.';
          replyEl.style.display = 'block';
        });
      }
    })();
  </script>
</body>
</html>`;
}
