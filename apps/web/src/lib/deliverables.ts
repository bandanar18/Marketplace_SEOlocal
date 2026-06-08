export type DeliverableType =
  // Results (structured data)
  | 'nap_analysis_before'
  | 'nap_analysis_after'
  | 'posts_created'
  | 'reviews_created'
  | 'news_created'
  | 'updates_created'
  | 'backlinks_generated'
  | 'citations_generated'
  // Audits (document upload)
  | 'audit_nap'
  | 'audit_keywords'
  | 'audit_backlinks'
  | 'audit_content'
  | 'audit_gbp'
  | 'audit_heatmap'
  | 'audit_local_pack'
  | 'audit_da'
  | 'audit_website'
  | 'audit_social'
  | 'audit_citations'
  | 'audit_directories'
  | 'audit_fiverr'
  | 'audit_reports'
  | 'audit_tools'
  // Citations master (TXT maestro → 3 variantes)
  | 'citation_master';

export type DeliverableCategory = 'analysis' | 'content' | 'offpage' | 'audit' | 'citations' | 'grid';

export interface DeliverableDef {
  key: DeliverableType;
  label: string;
  description: string;
  category: DeliverableCategory;
  icon: string;
  isGrid?: boolean;
  isAudit: boolean; // audit types use document upload
}

export const DELIVERABLE_DEFS: DeliverableDef[] = [
  // ── Analysis ───────────────────────────────────────────────────
  {
    key: 'nap_analysis_before',
    label: 'Análisis NAP previo',
    description: 'Consistencia Nombre/Dirección/Teléfono antes del servicio',
    category: 'analysis', icon: '🔍', isAudit: false,
  },
  {
    key: 'nap_analysis_after',
    label: 'Análisis NAP posterior',
    description: 'Consistencia NAP después de las optimizaciones',
    category: 'analysis', icon: '📊', isAudit: false,
  },
  // ── Content ────────────────────────────────────────────────────
  {
    key: 'posts_created',
    label: 'Posts creados',
    description: 'Posts publicados en GBP u otras plataformas',
    category: 'content', icon: '📝', isAudit: false,
  },
  {
    key: 'reviews_created',
    label: 'Reviews gestionados',
    description: 'Reseñas respondidas o generadas para el negocio',
    category: 'content', icon: '⭐', isAudit: false,
  },
  {
    key: 'news_created',
    label: 'Noticias creadas',
    description: 'Artículos o noticias publicadas sobre el negocio',
    category: 'content', icon: '📰', isAudit: false,
  },
  {
    key: 'updates_created',
    label: 'Updates creadas',
    description: 'Actualizaciones publicadas en GBP u otras plataformas',
    category: 'content', icon: '🔄', isAudit: false,
  },
  // ── Off-Page ───────────────────────────────────────────────────
  {
    key: 'backlinks_generated',
    label: 'Backlinks generados',
    description: 'Enlaces externos hacia el sitio web del negocio',
    category: 'offpage', icon: '🔗', isAudit: false,
  },
  {
    key: 'citations_generated',
    label: 'Citaciones generadas',
    description: 'Menciones del NAP en directorios locales y plataformas',
    category: 'offpage', icon: '📍', isAudit: false,
  },
  // ── Auditorías (document upload) ───────────────────────────────
  {
    key: 'audit_nap',
    label: 'Auditoría NAP',
    description: 'Análisis de consistencia del Nombre, Dirección y Teléfono en todas las plataformas',
    category: 'audit', icon: '🔍', isAudit: true,
  },
  {
    key: 'audit_keywords',
    label: 'Auditoría de Palabras Clave',
    description: 'Análisis de posicionamiento actual y oportunidades de keywords locales',
    category: 'audit', icon: '🔑', isAudit: true,
  },
  {
    key: 'audit_backlinks',
    label: 'Auditoría de Backlinks',
    description: 'Perfil completo de enlaces entrantes y calidad del link building',
    category: 'audit', icon: '🔗', isAudit: true,
  },
  {
    key: 'audit_content',
    label: 'Auditoría de Contenido',
    description: 'Posts, Reviews, Noticias, Updates, Glosarios, Preguntas y Respuestas',
    category: 'audit', icon: '📄', isAudit: true,
  },
  {
    key: 'audit_gbp',
    label: 'Auditoría GBP',
    description: 'Análisis completo del Google Business Profile del negocio',
    category: 'audit', icon: '📍', isAudit: true,
  },
  {
    key: 'audit_heatmap',
    label: 'Mapa de Calor',
    description: 'Visualización tipo heatmap del ranking local en una cuadrícula geográfica',
    category: 'grid', icon: '🗺️', isAudit: false, isGrid: true,
  },
  {
    key: 'audit_local_pack',
    label: 'Local Pack',
    description: 'Rastreo de ranking del Pack 3 de Google Maps en una cuadrícula geográfica (estilo BrightLocal)',
    category: 'grid', icon: '📍', isAudit: false, isGrid: true,
  },
  {
    key: 'audit_da',
    label: 'Auditoría Dominio de Autoridad',
    description: 'Score de autoridad del dominio y métricas de confianza',
    category: 'audit', icon: '⚡', isAudit: true,
  },
  {
    key: 'audit_website',
    label: 'Auditoría Página Web',
    description: 'Análisis técnico SEO y UX de la web del negocio',
    category: 'audit', icon: '🌐', isAudit: true,
  },
  {
    key: 'audit_social',
    label: 'Auditoría Redes Sociales',
    description: 'Presencia y optimización en redes sociales del negocio',
    category: 'audit', icon: '📱', isAudit: true,
  },
  {
    key: 'audit_citations',
    label: 'Auditoría de Citaciones',
    description: 'Revisión del estado actual de citaciones en directorios locales',
    category: 'audit', icon: '📋', isAudit: true,
  },
  {
    key: 'audit_directories',
    label: 'Listado de Directorios para Citaciones',
    description: 'Lista de directorios empresariales donde crear citaciones para el negocio',
    category: 'audit', icon: '📂', isAudit: true,
  },
  {
    key: 'audit_fiverr',
    label: 'Listados FIVERR SEO Local',
    description: 'Servicios de SEO Local recomendados disponibles en Fiverr',
    category: 'audit', icon: '💼', isAudit: true,
  },
  {
    key: 'audit_reports',
    label: 'Informes',
    description: 'Informes de resultados, progreso y rendimiento del servicio',
    category: 'audit', icon: '📊', isAudit: true,
  },
  {
    key: 'audit_tools',
    label: 'Herramientas SEO (SickLocal, Localo)',
    description: 'Reportes generados con herramientas especializadas de SEO local',
    category: 'audit', icon: '🛠️', isAudit: true,
  },
  // ── Citations master ───────────────────────────────────────────
  {
    key: 'citation_master',
    label: 'TXT Maestro de Citaciones',
    description: 'Documento maestro del negocio que genera las 3 variantes de citaciones (completa, parcial, referencial)',
    category: 'citations', icon: '🗂️', isAudit: false,
  },
];

export const DELIVERABLE_BY_KEY = Object.fromEntries(
  DELIVERABLE_DEFS.map(d => [d.key, d])
) as Record<DeliverableType, DeliverableDef>;

export const CATEGORY_LABELS: Record<DeliverableCategory, string> = {
  analysis:  '🔍 Análisis NAP',
  content:   '📝 Contenido',
  offpage:   '🔗 Off-Page',
  audit:     '📋 Auditorías y Documentos',
  citations: '🗂️ Citaciones',
  grid:      '📍 Geo-Grid (Local Pack & Mapa de Calor)',
};

// Default data shapes per type
export function defaultDataForType(type: DeliverableType): Record<string, unknown> {
  const def = DELIVERABLE_BY_KEY[type];
  if (def?.isAudit) {
    return { notes: '', fileUrl: '', fileName: '', fileSize: 0, mimeType: '' };
  }
  if (type === 'nap_analysis_before' || type === 'nap_analysis_after') {
    return {
      businessName: '', address: '', phone: '', consistencyScore: 0,
      platforms: [] as Array<{ name: string; nameOk: boolean; addressOk: boolean; phoneOk: boolean }>,
      issuesFound: '', recommendations: '',
    };
  }
  if (type === 'backlinks_generated' || type === 'citations_generated') {
    return { items: [] as Array<{ domain: string; url: string; anchorText: string; type: string; status: string }> };
  }
  return { items: [] as Array<{ title: string; platform: string; date: string; status: string }> };
}
