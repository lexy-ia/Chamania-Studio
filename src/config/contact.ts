// ============================================================================
// CONFIGURACIÓN EDITABLE DE CHAMANIA STUDIO
// ============================================================================

export const CHAMANIA_CONTACT = {
  brandName: 'CHAMANIA',
  headerSubtitle: 'Ingeniería de la intención',
  caseStudyName: 'Chamania · Smart Sanctuary',
  tagline: 'Diseña el portal digital que tu negocio necesita',
  email: 'alexandra.soto.sto@gmail.com',
  supportEmail: 'alexandra.soto.sto@gmail.com',
  whatsappNumber: '527299583938',
  whatsappDisplay: '+52 729 958 3938',
  instagramHandle: '@chamania_lexy_ia',
  instagramUrl: 'https://www.instagram.com/chamania_lexy_ia/',
  facebookName: 'chamania.lexy.ia',
  facebookUrl: 'https://www.facebook.com/chamania.lexy.ia',
  googlePlayUrl: 'https://play.google.com/store/apps',
  privacyUrl: './privacidad.html',
  studioPrivacyUrl: './privacidad-studio.html',
  legalUpdatedAt: 'Diciembre 2026',
  logoDark: './assets/aistudio/1_0ec1daff.png',
  logoLight: './assets/aistudio/2_cd6ba977.png',
  appScreenshotDark:
    './assets/aistudio/Screenshot_2026-12-06-08-26-38-86_b6d69dec8d8c703d95d4b75600d371ba_f9f4b318.jpg',
  appScreenshotLight:
    './assets/aistudio/Screenshot_2026-12-06-08-26-45-45_b6d69dec8d8c703d95d4b75600d371ba_7d86f0e7.jpg',
} as const;

export function buildChamaniaWhatsappUrl(message: string): string {
  return `https://wa.me/${CHAMANIA_CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export interface ServiceCardData {
  id: string;
  tag: string;
  title: string;
  description: string;
  footer: string;
  highlighted?: boolean;
}

export const SERVICE_CARDS: ServiceCardData[] = [
  {
    id: 'landing-codi',
    tag: 'Desde $2,500 MXN',
    title: 'Landing & Cobro CoDi',
    description:
      'Sitio web responsivo, catálogo de servicios y cobros directos con CoDi mediante la API de Pey.',
    footer: 'Entrega lista para dominio propio',
  },
  {
    id: 'pwa-ia',
    tag: 'Desde $6,500 MXN',
    title: 'PWA + Agente de IA',
    description:
      'Aplicación web instalable, asistente de IA entrenado con tus precios/horarios y automatización de citas o cobros.',
    footer: 'Arquitectura recomendada',
    highlighted: true,
  },
  {
    id: 'android-nativa',
    tag: 'Desde $12,500 MXN',
    title: 'App Android Nativa',
    description:
      'Empaquetado nativo listo para Google Play con arquitectura offline/local-first y máxima privacidad.',
    footer: 'Publicación Google Play',
  },
  {
    id: 'complementos',
    tag: 'Desde $1,500 MXN',
    title: 'Complementos Modulares',
    description:
      'Integración de pasarela CoDi (API de Pey), agente de IA dedicado o panel administrativo para sitios existentes.',
    footer: 'Integración sobre sitio actual',
  },
];

export interface HowItWorksStep {
  number: string;
  title: string;
  description: string;
  detail: string;
}

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    number: '01',
    title: 'Entrevista con Lexy_IA',
    description:
      'Respondes 6 preguntas clave sobre la esencia de tu marca, metas y estilo visual, y envías tu entrevista cuando estés listo.',
    detail: 'Menos de 2 minutos',
  },
  {
    number: '02',
    title: 'Ver prototipo en vivo',
    description:
      'Activas tu vista previa con un cobro simbólico de $1.00 MXN vía CoDi (notificación celular o QR) desde la app de tu banco.',
    detail: 'Notificación o QR CoDi',
  },
  {
    number: '03',
    title: 'Portal, código y cotización',
    description:
      'Descargas tu código HTML listo, pruebas tu agente de IA entrenado y despliegas tu cotización personalizada con Chamania.',
    detail: 'Descarga inmediata',
  },
  {
    number: '04',
    title: 'Pedido 100% a medida',
    description:
      'Inicias tu pedido por WhatsApp para construir una solución única que capture el corazón y propósito de tu marca.',
    detail: 'Atención directa',
  },
];

export interface IndustryPreset {
  id: string;
  label: string;
  businessName: string;
  mainProblem: string;
  solutionType: string;
  visualStyle: string;
  brandTone: string;
  priorityFeature: string;
}

export const INDUSTRY_PRESETS: IndustryPreset[] = [
  {
    id: 'clinica',
    label: 'Clínica / Consultorio',
    businessName: 'Clínica Dental Aurora · Odontología integral',
    mainProblem: 'Perdemos pacientes por tardar en responder WhatsApp y confirmar citas o anticipos.',
    solutionType: 'PWA + Agente de IA',
    visualStyle: 'Sobrio, clínico elegante con acentos azul jade y dorado cálido',
    brandTone: 'Empático, profesional y confiable',
    priorityFeature:
      'Horario: Lun-Sáb 9:00 a 19:00. Valoración $450 MXN, Limpieza dental $850 MXN, Resina $1,100 MXN. Preguntas frecuentes: ¿Aceptan pagos sin tarjeta? Sí, cobro CoDi al instante. ¿Requiere cita previa? Sí, se aparta con $200 MXN.',
  },
  {
    id: 'comercio',
    label: 'Comercio / Tienda Local',
    businessName: 'Casa Tostadora Monte · Café de especialidad y panadería',
    mainProblem: 'Queremos recibir pedidos anticipados sin pagar altas comisiones a apps de reparto.',
    solutionType: 'Landing & Cobro CoDi',
    visualStyle: 'Cálido artesanal en tonos crema, café oscuro y oro antiguo',
    brandTone: 'Cercano, ágil y directo',
    priorityFeature: 'Catálogo de productos y cobros directos con CoDi',
  },
  {
    id: 'despacho',
    label: 'Despacho / Servicios Profesionales',
    businessName: 'Vega & Asociados · Consultoría fiscal y contable PyME',
    mainProblem: 'Necesitamos filtrar prospectos y agendar asesorías pagadas sin perder horas al teléfono.',
    solutionType: 'PWA + Agente de IA',
    visualStyle: 'Ejecutivo minimalista en negro obsidiana, marfil y oro',
    brandTone: 'Ejecutivo, preciso y claro',
    priorityFeature:
      'Horario: Lun-Vie 9:00 a 18:00. Diagnóstico fiscal $950 MXN, Iguala contable PyME desde $3,200 MXN/mes. Preguntas frecuentes: ¿Emiten factura? Sí, CFDI inmediato. ¿Atienden RESICO? Sí, cobertura nacional.',
  },
  {
    id: 'bienestar',
    label: 'Estudio de Bienestar / Academia',
    businessName: 'Santuario Kora · Yoga, respiración y cursos presenciales',
    mainProblem: 'Organizar inscripciones mensuales, horarios y pagos de sesiones sin hojas de cálculo.',
    solutionType: 'PWA + Agente de IA',
    visualStyle: 'Sereno y luminoso con acentos turquesa jade y arena cálida',
    brandTone: 'Calmo, claro y motivador',
    priorityFeature:
      'Horario: Lun-Sáb 7:00 a 20:30. Clase muestra $180 MXN, Mensualidad ilimitada $1,450 MXN. Preguntas frecuentes: ¿Incluye tapete? Sí, sin costo. ¿Cómo reservo lugar? Eligiendo horario y pagando vía CoDi.',
  },
];

export const SANCTUARY_HIGHLIGHTS = [
  {
    title: '18 Santuarios ilustrados',
    detail:
      'Espacios como Blue Bird, Carta del Día, Diario de Sueños y Meditación diseñados para acompañar tus emociones y claridad diaria.',
  },
  {
    title: 'Espiritualidad tolteca cotidiana',
    detail:
      'Guía simbólica, intención del día y reflexiones prácticas que unen introspección ancestral con hábitos de enfoque real.',
  },
  {
    title: 'Gestión emocional y productividad',
    detail:
      'Rituales de autocuidado, paisajes sonoros y seguimiento de metas diarias disponibles en todo momento, incluso sin conexión.',
  },
  {
    title: 'Privacidad absoluta sin cuentas',
    detail:
      'Diarios protegidos con candado local y respaldo manual en JSON bajo tu control total, sin nube ni publicidad.',
  },
];
