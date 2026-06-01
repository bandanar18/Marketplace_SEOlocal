export type DeliverableType =
  | 'nap_analysis_before'
  | 'nap_analysis_after'
  | 'posts_created'
  | 'reviews_created'
  | 'news_created'
  | 'updates_created'
  | 'backlinks_generated'
  | 'citations_generated';

export interface DeliverableDef {
  key: DeliverableType;
  label: string;
  description: string;
  category: 'analysis' | 'content' | 'offpage';
  icon: string;
}

export const DELIVERABLE_DEFS: DeliverableDef[] = [
  {
    key: 'nap_analysis_before',
    label: 'Análisis NAP previo',
    description: 'Análisis de consistencia Nombre/Dirección/Teléfono antes del servicio',
    category: 'analysis',
    icon: '🔍',
  },
  {
    key: 'nap_analysis_after',
    label: 'Análisis NAP posterior',
    description: 'Análisis de consistencia NAP después de las optimizaciones',
    category: 'analysis',
    icon: '📊',
  },
  {
    key: 'posts_created',
    label: 'Posts creados',
    description: 'Posts publicados en Google Business Profile u otras plataformas',
    category: 'content',
    icon: '📝',
  },
  {
    key: 'reviews_created',
    label: 'Reviews creados',
    description: 'Respuestas a reseñas gestionadas para el negocio',
    category: 'content',
    icon: '⭐',
  },
  {
    key: 'news_created',
    label: 'Noticias creadas',
    description: 'Artículos o noticias publicadas sobre el negocio',
    category: 'content',
    icon: '📰',
  },
  {
    key: 'updates_created',
    label: 'Updates creadas',
    description: 'Actualizaciones publicadas en GBP u otras plataformas',
    category: 'content',
    icon: '🔄',
  },
  {
    key: 'backlinks_generated',
    label: 'Backlinks generados',
    description: 'Enlaces externos hacia el sitio web del negocio',
    category: 'offpage',
    icon: '🔗',
  },
  {
    key: 'citations_generated',
    label: 'Citaciones generadas',
    description: 'Menciones del NAP en directorios locales y plataformas',
    category: 'offpage',
    icon: '📍',
  },
];

export const DELIVERABLE_BY_KEY = Object.fromEntries(
  DELIVERABLE_DEFS.map(d => [d.key, d])
) as Record<DeliverableType, DeliverableDef>;

// Default data shapes per type
export function defaultDataForType(type: DeliverableType): Record<string, unknown> {
  if (type === 'nap_analysis_before' || type === 'nap_analysis_after') {
    return {
      businessName: '',
      address: '',
      phone: '',
      consistencyScore: 0,
      platforms: [] as Array<{ name: string; nameOk: boolean; addressOk: boolean; phoneOk: boolean }>,
      issuesFound: '',
      recommendations: '',
    };
  }
  if (type === 'backlinks_generated' || type === 'citations_generated') {
    return {
      items: [] as Array<{ domain: string; url: string; anchorText: string; type: string; status: string }>,
    };
  }
  // content types: posts, reviews, news, updates
  return {
    items: [] as Array<{ title: string; platform: string; date: string; status: string }>,
  };
}
