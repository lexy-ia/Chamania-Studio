export type BusinessNiche = 'gastronomia' | 'salud' | 'consultoria' | 'comercio';

export function detectBusinessNiche(
  businessName: string,
  mainProblem = '',
  solutionType = '',
  tagline = '',
): BusinessNiche {
  const haystack = `${businessName} ${mainProblem} ${solutionType} ${tagline}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  if (
    /\b(cafe|cafeteria|tostadora|panader|reposteria|pastel|cocina|restauran|comida|tacos|bistro|alimento|gastronom|bebida|barista|pan|dulce|mesa|menu)\b|cafeter|tostador|panader|reposter|restauran|gastronom/.test(
      haystack,
    )
  ) {
    return 'gastronomia';
  }

  if (
    /\b(salud|spa|yoga|kora|clinica|bienestar|santuario|terapia|meditacion|nutricion)\b|dental|medic|doctor|psicolog|holistic|estetic|fisioterap|odontolog/.test(
      haystack,
    )
  ) {
    return 'salud';
  }

  if (
    /\b(legal|despacho|fiscal|b2b|agencia|estudio)\b|consultor|abogad|contable|contad|notari|arquitect|ingenier|asesor|finanz|corporativ|auditor/.test(
      haystack,
    )
  ) {
    return 'consultoria';
  }

  return 'comercio';
}

export function getNicheDisplayLabel(niche: BusinessNiche): string {
  switch (niche) {
    case 'gastronomia':
      return 'Gastronomía y Tostaduría Artesanal';
    case 'salud':
      return 'Salud, Bienestar y Armonía';
    case 'consultoria':
      return 'Consultoría y Arquitectura Profesional';
    case 'comercio':
      return 'Comercio Boutique y Creación';
  }
}

function getNichePathsString(niche: BusinessNiche, gold: string, accent: string): string {
  switch (niche) {
    case 'gastronomia':
      return `
        <circle cx="90" cy="90" r="78" stroke="${gold}" stroke-opacity="0.28" stroke-width="1" stroke-dasharray="3 4" />
        <circle cx="90" cy="90" r="64" stroke="${gold}" stroke-opacity="0.45" stroke-width="1.2" />
        <!-- Taza humeante minimalista -->
        <path d="M56 96 H112 V110 C112 124 100 134 84 134 C68 134 56 124 56 110 Z" stroke="${gold}" stroke-width="1.2" fill="none" stroke-linejoin="round" />
        <path d="M112 100 H120 C126 100 130 105 130 111 C130 117 125 121 119 121 H110" stroke="${gold}" stroke-width="1.2" fill="none" stroke-linecap="round" />
        <line x1="48" y1="138" x2="120" y2="138" stroke="${gold}" stroke-width="1.2" stroke-linecap="round" />
        <!-- Vapor fino -->
        <path d="M72 86 C68 78 76 72 72 64" stroke="${accent}" stroke-width="1.2" fill="none" stroke-linecap="round" />
        <path d="M86 84 C82 74 91 68 87 58" stroke="${gold}" stroke-width="1.2" fill="none" stroke-linecap="round" />
        <path d="M100 86 C96 78 104 72 100 64" stroke="${accent}" stroke-width="1.2" fill="none" stroke-linecap="round" />
        <!-- Espiga botánica lateral -->
        <path d="M132 136 C134 108 138 78 144 48" stroke="${accent}" stroke-width="1.2" fill="none" stroke-linecap="round" />
        <path d="M136 104 C128 98 127 90 136 88" stroke="${gold}" stroke-width="1.2" fill="none" />
        <path d="M138 88 C130 82 129 74 138 72" stroke="${gold}" stroke-width="1.2" fill="none" />
        <path d="M140 72 C133 66 132 58 141 56" stroke="${gold}" stroke-width="1.2" fill="none" />
        <path d="M136 98 C144 93 147 85 139 82" stroke="${accent}" stroke-width="1.2" fill="none" />
        <path d="M139 80 C147 75 149 67 141 64" stroke="${accent}" stroke-width="1.2" fill="none" />
      `;

    case 'salud':
      return `
        <!-- Aura concéntrica -->
        <circle cx="90" cy="90" r="78" stroke="${gold}" stroke-opacity="0.26" stroke-width="1" stroke-dasharray="2 4" />
        <circle cx="90" cy="90" r="62" stroke="${accent}" stroke-opacity="0.4" stroke-width="1.2" />
        <!-- Fases lunares superiores -->
        <circle cx="90" cy="40" r="6.5" stroke="${gold}" stroke-width="1.2" fill="none" />
        <path d="M62 46 A6.5 6.5 0 1 1 62 34 A5 5 0 1 0 62 46 Z" stroke="${accent}" stroke-width="1.2" fill="none" />
        <path d="M118 34 A6.5 6.5 0 1 1 118 46 A5 5 0 1 0 118 34 Z" stroke="${accent}" stroke-width="1.2" fill="none" />
        <!-- Loto geométrico central -->
        <path d="M90 58 C102 74 102 98 90 114 C78 98 78 74 90 58 Z" stroke="${gold}" stroke-width="1.2" fill="none" />
        <path d="M90 114 C106 106 116 90 114 70 C100 76 92 92 90 114 Z" stroke="${gold}" stroke-width="1.2" fill="none" />
        <path d="M90 114 C74 106 64 90 66 70 C80 76 88 92 90 114 Z" stroke="${gold}" stroke-width="1.2" fill="none" />
        <path d="M90 114 C112 114 128 102 132 84 C116 86 102 96 90 114 Z" stroke="${accent}" stroke-width="1.2" fill="none" />
        <path d="M90 114 C68 114 52 102 48 84 C64 86 78 96 90 114 Z" stroke="${accent}" stroke-width="1.2" fill="none" />
        <!-- Ramita de romero -->
        <line x1="56" y1="130" x2="124" y2="130" stroke="${gold}" stroke-width="1.2" stroke-linecap="round" />
        <path d="M74 130 L68 122 M86 130 L82 121 M94 130 L98 121 M106 130 L112 122" stroke="${accent}" stroke-width="1.2" stroke-linecap="round" />
      `;

    case 'consultoria':
      return `
        <!-- Retícula áurea -->
        <rect x="24" y="24" width="132" height="132" stroke="${gold}" stroke-opacity="0.28" stroke-width="1" fill="none" />
        <circle cx="90" cy="90" r="66" stroke="${gold}" stroke-opacity="0.4" stroke-width="1.2" fill="none" />
        <path d="M24 106 A66 66 0 0 1 90 40 A40 40 0 0 1 130 80 A24 24 0 0 1 106 104" stroke="${accent}" stroke-opacity="0.65" stroke-width="1.2" fill="none" />
        <!-- Brújula arquitectónica -->
        <circle cx="90" cy="48" r="5" stroke="${gold}" stroke-width="1.2" fill="none" />
        <line x1="90" y1="38" x2="90" y2="43" stroke="${gold}" stroke-width="1.2" stroke-linecap="round" />
        <line x1="87" y1="53" x2="62" y2="132" stroke="${gold}" stroke-width="1.2" stroke-linecap="round" />
        <line x1="93" y1="53" x2="118" y2="132" stroke="${gold}" stroke-width="1.2" stroke-linecap="round" />
        <path d="M71 102 A24 24 0 0 0 109 102" stroke="${accent}" stroke-width="1.2" fill="none" />
        <!-- Pluma estilográfica central -->
        <path d="M90 66 L100 94 L90 124 L80 94 Z" stroke="${accent}" stroke-width="1.2" fill="none" stroke-linejoin="round" />
        <line x1="90" y1="66" x2="90" y2="96" stroke="${gold}" stroke-width="1.2" />
        <circle cx="90" cy="98" r="2.2" stroke="${gold}" stroke-width="1.2" fill="none" />
      `;

    case 'comercio':
    default:
      return `
        <!-- Marco ornamental boutique -->
        <polygon points="90,14 166,90 90,166 14,90" stroke="${gold}" stroke-opacity="0.45" stroke-width="1.2" fill="none" />
        <rect x="34" y="34" width="112" height="112" stroke="${gold}" stroke-opacity="0.28" stroke-width="1" fill="none" />
        <circle cx="90" cy="90" r="46" stroke="${accent}" stroke-opacity="0.55" stroke-width="1.2" fill="none" />
        <!-- Estrella solar de 8 puntas -->
        <path d="M90 36 L97 83 L144 90 L97 97 L90 144 L83 97 L36 90 L83 83 Z" stroke="${gold}" stroke-width="1.2" fill="none" stroke-linejoin="round" />
        <path d="M54 54 L86 86 M126 54 L94 86 M126 126 L94 94 M54 126 L86 94" stroke="${accent}" stroke-width="1.2" stroke-linecap="round" />
        <circle cx="90" cy="90" r="10" stroke="${gold}" stroke-width="1.2" fill="none" />
        <circle cx="90" cy="90" r="3" fill="${accent}" />
      `;
  }
}

export function renderNicheArtworkSvgString(
  niche: BusinessNiche,
  gold = '#C5A059',
  accent = '#3D6B66',
  size = 180,
): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${getNichePathsString(niche, gold, accent)}</svg>`;
}

export function renderNicheDividerSvgString(
  niche: BusinessNiche,
  gold = '#C5A059',
  accent = '#3D6B66',
): string {
  const miniGlyph =
    niche === 'gastronomia'
      ? `<path d="M103 11 H117 V16 C117 20 114 22 110 22 C106 22 103 20 103 16 Z" stroke="${gold}" stroke-width="1.2" fill="none"/><path d="M108 8 C107 5 111 4 110 2" stroke="${accent}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`
      : niche === 'salud'
        ? `<path d="M110 5 C115 11 115 19 110 23 C105 19 105 11 110 5 Z" stroke="${gold}" stroke-width="1.2" fill="none"/><circle cx="110" cy="14" r="9" stroke="${accent}" stroke-opacity="0.55" stroke-width="1" fill="none"/>`
        : niche === 'consultoria'
          ? `<path d="M110 5 L116 14 L110 23 L104 14 Z" stroke="${gold}" stroke-width="1.2" fill="none"/><circle cx="110" cy="14" r="2" stroke="${accent}" stroke-width="1.2" fill="none"/>`
          : `<path d="M110 4 L112.5 11.5 L120 14 L112.5 16.5 L110 24 L107.5 16.5 L100 14 L107.5 11.5 Z" stroke="${gold}" stroke-width="1.2" fill="none"/><circle cx="110" cy="14" r="2" fill="${accent}"/>`;

  return `<svg width="220" height="28" viewBox="0 0 220 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="display:block;margin:0 auto;">
    <line x1="0" y1="14" x2="88" y2="14" stroke="${gold}" stroke-opacity="0.35" stroke-width="1" />
    <line x1="132" y1="14" x2="220" y2="14" stroke="${gold}" stroke-opacity="0.35" stroke-width="1" />
    ${miniGlyph}
  </svg>`;
}
