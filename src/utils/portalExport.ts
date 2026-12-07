export interface SharedPortalConfig {
  folio: string;
  transactionId?: string;
  businessName: string;
  solutionType: string;
  mockup: {
    brandTitle: string;
    tagline: string;
    primaryColor: string;
    accentColor: string;
    heroHeadline: string;
    heroSubheadline: string;
    navItems: string[];
    features: Array<{ title: string; description: string }>;
    ctaLabel: string;
    codiServiceLabel: string;
    codiSampleAmountMxn: string;
    statLabel: string;
    statValue: string;
  };
  agentGreeting: string;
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
          : ['Inicio', 'Servicios', 'Pagar CoDi'],
        features: Array.isArray(m.features)
          ? m.features.slice(0, 3).map((f: any) => ({
              title: cleanStr(f?.title, 60, 'Servicio'),
              description: cleanStr(f?.description, 160, 'Atención personalizada.'),
            }))
          : [],
        ctaLabel: cleanStr(m.ctaLabel, 36, 'Solicitar ahora'),
        codiServiceLabel: cleanStr(m.codiServiceLabel, 70, 'Anticipo de servicio'),
        codiSampleAmountMxn: cleanStr(m.codiSampleAmountMxn, 24, '$500 MXN'),
        statLabel: cleanStr(m.statLabel, 48, 'Disponibilidad'),
        statValue: cleanStr(m.statValue, 32, '24/7'),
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

export function generateStandalonePortalHtml(config: SharedPortalConfig): string {
  const m = config.mockup;
  const primary = sanitizeHex(m.primaryColor, '#C5A059');
  const accent = sanitizeHex(m.accentColor, '#48CFCB');
  const title = escapeHtml(m.brandTitle);
  const tagline = escapeHtml(m.tagline);
  const headline = escapeHtml(m.heroHeadline);
  const subheadline = escapeHtml(m.heroSubheadline);
  const cta = escapeHtml(m.ctaLabel);
  const codiLabel = escapeHtml(m.codiServiceLabel);
  const codiAmount = escapeHtml(m.codiSampleAmountMxn);
  const statLabel = escapeHtml(m.statLabel);
  const statValue = escapeHtml(m.statValue);
  const folio = escapeHtml(config.folio);
  const greeting = escapeHtml(config.agentGreeting);
  const businessName = escapeHtml(config.businessName);
  const firstFeatureTitle = escapeHtml(m.features[0]?.title || codiLabel);

  const navHtml = m.navItems
    .map((item) => `<a href="#servicios" class="nav-link">${escapeHtml(item)}</a>`)
    .join('');

  const featuresHtml = m.features
    .map(
      (f) => `
      <article class="card">
        <h3>${escapeHtml(f.title)}</h3>
        <p>${escapeHtml(f.description)}</p>
      </article>`,
    )
    .join('');

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} — Portal Oficial</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
  <style>
    :root { --bg: #0D0C10; --surface: #15141B; --text: #F5EFE6; --muted: #B6AFA4; --primary: ${primary}; --accent: ${accent}; }
    * { box-sizing: border-box; }
    body { margin: 0; padding-top: 44px; font-family: "Plus Jakarta Sans", system-ui, sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; }
    .chamania-top-bar { position: fixed; top: 0; left: 0; right: 0; z-index: 50; background: #15141B; border-bottom: 1px solid rgba(197, 160, 89, 0.4); padding: 10px 18px; text-align: center; font-size: 0.78rem; color: #E5C67E; }
    .chamania-top-bar strong { color: #48CFCB; font-weight: 600; }
    header { border-bottom: 1px solid rgba(255,255,255,0.1); padding: 18px 24px; }
    .container { max-width: 1040px; margin: 0 auto; }
    .nav-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    .brand { font-family: "Cormorant Garamond", serif; font-size: 1.6rem; font-weight: 700; color: var(--primary); text-decoration: none; }
    .nav-links { display: flex; gap: 20px; }
    .nav-link { color: var(--muted); text-decoration: none; font-size: 0.9rem; }
    .nav-link:hover { color: var(--text); }
    main { padding: 56px 24px; }
    .tagline { color: var(--accent); font-size: 0.85rem; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; margin: 0 0 12px; }
    h1 { font-family: "Cormorant Garamond", serif; font-size: clamp(2.1rem, 4vw, 3.4rem); line-height: 1.1; margin: 0 0 18px; max-width: 720px; text-align: left; }
    .lead { color: var(--muted); font-size: 1.05rem; max-width: 640px; margin: 0 0 28px; text-align: justify; hyphens: auto; }
    .actions { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; }
    .btn { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 10px 22px; border-radius: 6px; font-weight: 600; font-size: 0.92rem; cursor: pointer; border: 1px solid var(--primary); background: var(--primary); color: #0D0C10; text-decoration: none; }
    .btn-outline { background: transparent; color: var(--accent); border-color: var(--accent); }
    .stat { padding-left: 16px; }
    .stat small { display: block; color: var(--muted); font-size: 0.75rem; }
    .stat strong { color: var(--accent); font-size: 1.15rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; margin-top: 48px; align-items: stretch; }
    .card { display: flex; flex-direction: column; justify-content: space-between; background: var(--surface); border: 1px solid rgba(255,255,255,0.1); border-radius: 6px; padding: 24px; }
    .card h3 { font-family: "Cormorant Garamond", serif; color: var(--primary); font-size: 1.35rem; margin: 0 0 10px; text-align: left; }
    .card p { color: var(--muted); font-size: 0.92rem; margin: 0; text-align: justify; hyphens: auto; }
    .codi-box { margin-top: 48px; background: var(--surface); border: 1px solid var(--accent); border-radius: 6px; padding: 28px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 18px; }
    .assistant-box { margin-top: 24px; background: var(--surface); border: 1px solid rgba(255,255,255,0.12); border-radius: 6px; padding: 24px; }
    .demo-chat-row { margin-top: 14px; display: flex; gap: 10px; flex-wrap: wrap; }
    .demo-input { flex: 1; min-width: 200px; min-height: 44px; border-radius: 6px; border: 1px solid rgba(197, 160, 89, 0.35); background: #0D0C10; color: #F5EFE6; padding: 10px 14px; font-size: 0.9rem; }
    #demo-reply { margin-top: 12px; color: var(--accent); font-size: 0.88rem; display: none; }
    footer { border-top: 1px solid rgba(255,255,255,0.08); padding: 24px; text-align: center; color: var(--muted); font-size: 0.82rem; }
    #codi-feedback { margin-top: 10px; color: var(--accent); font-size: 0.88rem; display: none; }
  </style>
</head>
<body>
  <div class="chamania-top-bar">
    Prototipo interactivo creado con Chamania Studio · <strong>Folio ${folio}</strong> — Activa tu versión en producción con dominio propio y cobros CoDi reales
  </div>
  <header>
    <div class="container nav-row">
      <a href="#" class="brand">${title}</a>
      <nav class="nav-links">${navHtml}</nav>
    </div>
  </header>
  <main class="container">
    <p class="tagline">${tagline}</p>
    <h1>${headline}</h1>
    <p class="lead">${subheadline}</p>
    <div class="actions">
      <a href="#cobro-codi" class="btn">${cta}</a>
      <div class="stat"><small>${statLabel}</small><strong>${statValue}</strong></div>
    </div>

    <section id="servicios" class="grid">${featuresHtml}</section>

    <section id="cobro-codi" class="codi-box">
      <div>
        <strong style="font-size:1.1rem;">${codiLabel}</strong>
        <p style="margin:4px 0 0;color:var(--muted);font-size:0.9rem;">Pago directo sin comisiones vía CoDi · Referencia: ${codiAmount}</p>
        <p id="codi-feedback">Solicitud CoDi de demostración lista para ${businessName}. Activa tu versión en producción para procesar cobros reales.</p>
      </div>
      <button type="button" id="codi-demo-btn" class="btn btn-outline">Pagar vía CoDi (${codiAmount})</button>
    </section>

    <section class="assistant-box">
      <p style="margin:0 0 6px;font-size:0.78rem;color:var(--primary);text-transform:uppercase;letter-spacing:0.1em;">Asistente Virtual (Vista Demostrativa Local)</p>
      <p style="margin:0;font-size:0.95rem;text-align:justify;">${greeting}</p>
      <div class="demo-chat-row">
        <input id="demo-question" class="demo-input" type="text" placeholder="Escribe una duda de prueba sobre ${firstFeatureTitle}..." />
        <button type="button" id="demo-ask-btn" class="btn">Simular consulta</button>
      </div>
      <p id="demo-reply"></p>
    </section>
  </main>
  <footer>Generado con Chamania Studio · Folio ${folio} · Demo local sin llaves de API expuestas</footer>
  <script>
    (function () {
      var codiBtn = document.getElementById('codi-demo-btn');
      var codiFeedback = document.getElementById('codi-feedback');
      if (codiBtn && codiFeedback) {
        codiBtn.addEventListener('click', function () {
          codiFeedback.style.display = 'block';
        });
      }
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
