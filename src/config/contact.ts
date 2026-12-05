// ============================================================================
// CONFIGURACIÓN EDITABLE DE CONTACTO, REDES SOCIALES Y TIENDA DE CHAMANIA
// Actualiza estos valores en un solo lugar para reflejar tus enlaces reales.
// ============================================================================

export const CHAMANIA_CONTACT = {
  brandName: 'CHAMANIA',
  caseStudyName: 'Chamania · Smart Sanctuary',
  tagline: 'Tecnología clara, útil y a tu medida',
  email: 'hola@chamania.app',
  supportEmail: 'soporte@chamania.app',
  whatsappNumber: '525500000000', // Solo dígitos con lada internacional (sin +)
  whatsappDisplay: '+52 55 0000 0000',
  instagramHandle: '@chamania.studio',
  instagramUrl: 'https://instagram.com/chamania.studio',
  tiktokHandle: '@chamania.studio',
  tiktokUrl: 'https://tiktok.com/@chamania.studio',
  facebookName: 'Chamania Studio',
  facebookUrl: 'https://facebook.com/chamaniastudio',
  googlePlayUrl: 'https://play.google.com/store/apps', // Reemplaza con el enlace exacto de Chamania · Smart Sanctuary en Google Play
  privacyUrl: './privacidad.html',
  legalUpdatedAt: 'Diciembre 2026',
  logoDark: './assets/aistudio/1_0ec1daff.png',
  logoLight: './assets/aistudio/2_cd6ba977.png',
} as const;

export interface ServiceCardData {
  id: string;
  title: string;
  description: string;
  variant: 'ai' | 'offline' | 'design' | 'publish';
}

export const SERVICE_CARDS: ServiceCardData[] = [
  {
    id: 'ai',
    title: 'Apps con Asistente de IA',
    description:
      'Entrenamos un asistente virtual con la información de tu negocio para responder dudas, agendar citas o guiar a tus clientes dentro de tu propia app.',
    variant: 'ai',
  },
  {
    id: 'offline',
    title: 'Apps sin Internet y Privadas',
    description:
      'Toda la información se guarda en el teléfono del usuario. Funciona sin conexión, protege los datos y te ahorra pagos mensuales de servidores.',
    variant: 'offline',
  },
  {
    id: 'design',
    title: 'Diseño Claro y Cómodo',
    description:
      'Pantallas ordenadas, lectura descansada y botones fáciles de usar en celular o computadora para que cualquier persona entienda tu app desde el primer minuto.',
    variant: 'design',
  },
  {
    id: 'publish',
    title: 'Listas para Web y Google Play',
    description:
      'Entregamos tu proyecto funcionando en tu propio dominio, instalable como aplicación y preparado para publicarse en Google Play Store.',
    variant: 'publish',
  },
];

export const SANCTUARY_HIGHLIGHTS = [
  {
    title: '16 Santuarios ilustrados',
    detail:
      'Espacios temáticos con arquetipos visuales pensados para distintos momentos de calma, enfoque o reflexión diaria.',
  },
  {
    title: 'Diarios con candado local',
    detail:
      'Notas personales protegidas con contraseña en el mismo dispositivo, sin subir textos privados a internet.',
  },
  {
    title: 'Hábitos y audio de calma',
    detail:
      'Seguimiento sencillo de rutinas diarias acompañado de paisajes sonoros que funcionan aun sin señal.',
  },
  {
    title: 'Privacidad y respaldo propio',
    detail:
      'Sin cuentas obligatorias, sin anuncios y con exportación manual de copias de seguridad cuando el usuario lo decida.',
  },
];

export interface ProcessStage {
  title: string;
  duration: string;
  description: string;
}

export const PROCESS_STAGES: ProcessStage[] = [
  {
    title: 'Definimos tu idea',
    duration: '2 a 3 días',
    description:
      'Escuchamos qué necesita tu negocio, definimos las funciones esenciales y te entregamos una cotización cerrada con fecha estimada.',
  },
  {
    title: 'Diseño y construcción',
    duration: '2 a 6 semanas',
    description:
      'Creamos las pantallas con la identidad de tu marca y te mostramos avances semanales para ajustar detalles sobre la marcha.',
  },
  {
    title: 'Pruebas y lanzamiento',
    duration: 'Última semana',
    description:
      'Verificamos que todo funcione fluido en celular y computadora, conectamos tu dominio y dejamos lista la publicación.',
  },
];

export const TIMELINE_AND_PAYMENTS = [
  {
    label: 'Tiempos estimados',
    detail:
      'Una app web sencilla toma de 2 a 3 semanas. Una app completa a la medida o con asistente de IA toma de 4 a 8 semanas, según objetivos.',
  },
  {
    label: 'Forma de pago',
    detail:
      '50% de anticipo al aprobar la cotización para iniciar tu proyecto y 50% al entregarte tu app terminada y probada. En proyectos largos: 40% inicio, 30% avance y 30% entrega.',
  },
];
