import { CHAMANIA_CONTACT } from '../config/contact';

export type LexyIntent =
  | 'PRECIOS'
  | 'CODI'
  | 'SMART_SANCTUARY'
  | 'TIEMPO'
  | 'CONTACTO';

export type LexyActionType = 'scroll-quote' | 'scroll-sanctuary' | 'whatsapp';

export interface LexyAction {
  label: string;
  type: LexyActionType;
  href?: string;
}

export interface LexyLocalMatch {
  intent: LexyIntent;
  reply: string;
  action: LexyAction;
}

export const LEXY_WELCOME_MESSAGE =
  'Hola, soy Lexy_IA, tu guía en Chamania Studio. ¿Qué te gustaría explorar hoy?';

export const LEXY_QUICK_CHIPS = [
  'Paquetes y precios',
  '¿Cómo funciona el cobro CoDi?',
  'Conocer Smart Sanctuary',
  'Cotizar mi portal ($1 MXN)',
] as const;

export const MAX_GEMINI_FALLBACK_PER_SESSION = 5;

export function normalizeLexyQuery(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function buildGeneralWhatsappUrl(): string {
  const message =
    'Hola Chamania Studio, vengo del sitio web y me gustaría recibir asesoría personalizada para mi proyecto.';
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasKeywordToken(normalizedText: string, keyword: string): boolean {
  if (keyword.startsWith('$')) {
    return normalizedText.includes(keyword);
  }
  const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegex(keyword)}([^a-z0-9]|$)`);
  return pattern.test(normalizedText);
}

const INTENT_RULES: Array<{
  intent: LexyIntent;
  keywords: string[];
  resolve: () => LexyLocalMatch;
}> = [
  {
    intent: 'CONTACTO',
    keywords: [
      'contacto',
      'correo',
      'email',
      'whatsapp',
      'hablar',
      'asesor',
      'soporte',
      'humano',
      'persona',
      'alexandra',
    ],
    resolve: () => ({
      intent: 'CONTACTO',
      reply: `Nuestro canal oficial es lexy_ia@chamania.com.mx (atención directa de proyectos en ${CHAMANIA_CONTACT.email}). Si prefieres hablar con una persona ahora mismo, abre WhatsApp aquí abajo.`,
      action: {
        label: 'Hablar por WhatsApp',
        type: 'whatsapp',
        href: buildGeneralWhatsappUrl(),
      },
    }),
  },
  {
    intent: 'SMART_SANCTUARY',
    keywords: [
      'sanctuary',
      'bienestar',
      'tolteca',
      'santuario',
      'play store',
      'micelio',
      'circulo',
      'espiritualidad',
      'app',
    ],
    resolve: () => ({
      intent: 'SMART_SANCTUARY',
      reply:
        'Chamania · Smart Sanctuary es nuestra app de bienestar y conciencia tolteca con 18 santuarios ilustrados, diarios con candado local, motor offline Micelio y respaldo privado en JSON sin cuentas ni anuncios.',
      action: {
        label: 'Ver caso Smart Sanctuary',
        type: 'scroll-sanctuary',
      },
    }),
  },
  {
    intent: 'TIEMPO',
    keywords: ['tiempo', 'tardan', 'dias', 'entrega', 'proceso', 'semanas', 'cuando', 'plazo'],
    resolve: () => ({
      intent: 'TIEMPO',
      reply:
        'El prototipo interactivo de tu negocio se entrega en 3 minutos tras validar el peso en CoDi. Los desarrollos completos en producción se entregan entre 1 y 4 semanas según el alcance elegido.',
      action: {
        label: 'Ir al cotizador interactivo',
        type: 'scroll-quote',
      },
    }),
  },
  {
    intent: 'CODI',
    keywords: [
      'codi',
      'pey',
      'pago',
      'peso',
      '$1',
      'comision',
      'comisiones',
      'transferencia',
      'funciona',
      'cotizar',
      'prototipo',
    ],
    resolve: () => ({
      intent: 'CODI',
      reply:
        'El cotizador valida tu proyecto con un pago simbólico de $1.00 MXN vía CoDi (API de Pey) sin comisiones bancarias, desbloqueando al instante tu vista previa navegable, tu agente IA y el código HTML descargable.',
      action: {
        label: 'Probar flujo ahora',
        type: 'scroll-quote',
      },
    }),
  },
  {
    intent: 'PRECIOS',
    keywords: [
      'precio',
      'precios',
      'costo',
      'costos',
      'cuanto',
      'paquete',
      'paquetes',
      'cobran',
      'plan',
      'planes',
      'inversion',
      'tarifa',
      'tarifas',
      'presupuesto',
    ],
    resolve: () => ({
      intent: 'PRECIOS',
      reply:
        'Manejamos 4 niveles de arquitectura en MXN: Landing & Cobro CoDi desde $8,500 MXN, PWA + Agente IA desde $24,500 MXN, App Android Nativa desde $32,000 MXN y Complementos Modulares desde $5,500 MXN.',
      action: {
        label: 'Ir al cotizador interactivo',
        type: 'scroll-quote',
      },
    }),
  },
];

export function matchLexyLocalIntent(rawMessage: string): LexyLocalMatch | null {
  const normalized = normalizeLexyQuery(rawMessage);
  if (!normalized) return null;

  for (const rule of INTENT_RULES) {
    if (rule.keywords.some((kw) => hasKeywordToken(normalized, kw))) {
      return rule.resolve();
    }
  }

  return null;
}
