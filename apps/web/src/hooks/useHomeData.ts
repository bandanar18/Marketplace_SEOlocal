import { useState, useEffect } from 'react';
import { fetchHomeData, type HomeData } from '../lib/api';

// Fallback data used when API is unreachable (development without backend)
const FALLBACK_DATA: HomeData = {
  banners: [
    {
      id: '1',
      message: '🚀 Audita gratis tu presencia local en Google. Registra tu negocio y recibe un diagnóstico SEO.',
      linkUrl: '/auditoria-seo-local',
      linkLabel: 'Solicitar Auditoría',
      variant: 'promo',
      targetProfile: 'all',
    },
  ],
  categories: [
    { id: '1', name: 'Google Business Profile', slug: 'google-business-profile', icon: 'Store', description: 'Optimización y gestión de fichas GBP', sortOrder: 1, isFeatured: true },
    { id: '2', name: 'Auditoría SEO Local', slug: 'auditoria-seo-local', icon: 'BarChart', description: 'Análisis completo de presencia local', sortOrder: 2, isFeatured: true },
    { id: '3', name: 'Citaciones Locales', slug: 'citaciones-locales', icon: 'Globe', description: 'Directorios y citaciones NAP', sortOrder: 3, isFeatured: true },
    { id: '4', name: 'NAP Consistency', slug: 'nap-consistency', icon: 'FileText', description: 'Limpieza y consistencia de datos NAP', sortOrder: 4, isFeatured: true },
    { id: '5', name: 'Rank Tracking Local', slug: 'rank-tracking-local', icon: 'TrendingUp', description: 'Monitoreo de posiciones locales', sortOrder: 5, isFeatured: true },
    { id: '6', name: 'Gestión de Reseñas', slug: 'gestion-resenas', icon: 'Star', description: 'Gestión proactiva de reseñas', sortOrder: 6, isFeatured: true },
    { id: '7', name: 'Mapas de Calor Local', slug: 'mapas-calor-local', icon: 'Map', description: 'Análisis geo-grid de visibilidad', sortOrder: 7, isFeatured: true },
    { id: '8', name: 'Backlinks Locales', slug: 'backlinks-locales', icon: 'Link', description: 'Construcción de autoridad local', sortOrder: 8, isFeatured: true },
    { id: '9', name: 'Schema JSON-LD', slug: 'schema-json-ld', icon: 'Code', description: 'Datos estructurados LocalBusiness', sortOrder: 9, isFeatured: false },
    { id: '10', name: 'Contenido Local', slug: 'contenido-local', icon: 'PenTool', description: 'Creación de contenido geo-localizado', sortOrder: 10, isFeatured: false },
  ],
  featuredAgencies: [
    {
      id: '1',
      agencyName: 'Local Authority Experts',
      agencySlug: 'local-authority-experts',
      agencyDescription: 'Especialistas en negocios locales que quieren mejorar su presencia en Google Maps y búsquedas locales con estrategias orgánicas probadas.',
      verificationStatus: 'verified',
      isFeatured: true,
      ratingAverage: 4.9,
      ratingCount: 124,
      storefront: { publicTitle: 'Local Authority Experts', shortDescription: 'Dominamos el Local Pack para tu negocio' },
      gbpProfile: { businessName: 'Local Authority Experts', city: 'Miami', state: 'FL', primaryPhone: '+1 (305) 555-0199', websiteUrl: 'www.localauthority.expert' },
    },
    {
      id: '2',
      agencyName: 'SEO Map Masters',
      agencySlug: 'seo-map-masters',
      agencyDescription: 'Ayudamos a médicos y abogados a dominar el Local Pack de Google. Resultados medibles y transparencia total en cada paso.',
      verificationStatus: 'verified',
      isFeatured: true,
      ratingAverage: 4.7,
      ratingCount: 86,
      storefront: { publicTitle: 'SEO Map Masters', shortDescription: 'SEO Local para profesionales de salud y legal' },
      gbpProfile: { businessName: 'SEO Map Masters', city: 'Orlando', state: 'FL' },
    },
    {
      id: '3',
      agencyName: 'Citaciones Pro',
      agencySlug: 'citaciones-pro',
      agencyDescription: 'Servicio especializado en limpieza de NAP y construcción de citaciones en directorios locales de alta autoridad.',
      verificationStatus: 'verified',
      isFeatured: true,
      ratingAverage: 4.5,
      ratingCount: 42,
      storefront: { publicTitle: 'Citaciones Pro', shortDescription: 'Expertos en NAP y directorios locales' },
      gbpProfile: { businessName: 'Citaciones Pro', city: 'Tampa', state: 'FL' },
    },
    {
      id: '4',
      agencyName: 'GBP Growth Agency',
      agencySlug: 'gbp-growth-agency',
      agencyDescription: 'Agencia dedicada 100% a Google Business Profile. Gestionamos, optimizamos y hacemos crecer tu ficha de negocio.',
      verificationStatus: 'verified',
      isFeatured: true,
      ratingAverage: 4.8,
      ratingCount: 67,
      storefront: { publicTitle: 'GBP Growth Agency', shortDescription: 'Tu ficha GBP en manos de expertos' },
      gbpProfile: { businessName: 'GBP Growth Agency', city: 'Houston', state: 'TX' },
    },
  ],
  popularServices: [
    {
      id: 'svc1', title: 'Auditoría GBP Completa', slug: 'auditoria-gbp-completa', shortDescription: 'Revisión exhaustiva de tu Google Business Profile con análisis de competencia y plan de acción de 30 días.',
      price: 299, currency: 'USD', duration: '10 días', isRecurring: false, deliverables: ['Reporte PDF', 'Sesión 1:1', 'Plan de Acción'],
      agencyProfile: { id: '1', agencyName: 'Local Authority Experts', agencySlug: 'local-authority-experts', ratingAverage: 4.9 },
      template: { name: 'Auditoría GBP', category: { name: 'Google Business Profile' } },
    },
    {
      id: 'svc2', title: 'Paquete 50 Citaciones Locales', slug: 'paquete-50-citaciones', shortDescription: 'Construcción de 50 citaciones en directorios de alta autoridad con verificación NAP incluida.',
      price: 199, currency: 'USD', duration: '15 días', isRecurring: false, deliverables: ['50 Citaciones', 'Reporte de URLs', 'Verificación NAP'],
      agencyProfile: { id: '3', agencyName: 'Citaciones Pro', agencySlug: 'citaciones-pro', ratingAverage: 4.5 },
      template: { name: 'Citaciones Locales', category: { name: 'Citaciones Locales' } },
    },
    {
      id: 'svc3', title: 'Campaña SEO Local Mensual', slug: 'campana-seo-local-mensual', shortDescription: 'Gestión mensual que incluye creación de contenido, 15 citaciones de alta autoridad y reportes de ranking.',
      price: 850, currency: 'USD', duration: 'Mensual', isRecurring: true, recurringCycle: 'monthly', deliverables: ['15 Citaciones', '4 Posts GBP', 'Tracking 20 Keywords'],
      agencyProfile: { id: '1', agencyName: 'Local Authority Experts', agencySlug: 'local-authority-experts', ratingAverage: 4.9 },
      template: { name: 'Plan SEO Local', category: { name: 'SEO Local' } },
    },
    {
      id: 'svc4', title: 'Geo-Grid / Mapa de Calor', slug: 'geo-grid-mapa-calor', shortDescription: 'Análisis visual de tu posición en Google Maps con geo-grid de hasta 25 puntos alrededor de tu negocio.',
      price: 149, currency: 'USD', duration: '5 días', isRecurring: false, deliverables: ['Mapa de Calor', 'Reporte PDF', 'Comparativa'],
      agencyProfile: { id: '2', agencyName: 'SEO Map Masters', agencySlug: 'seo-map-masters', ratingAverage: 4.7 },
      template: { name: 'Mapas de Calor', category: { name: 'Mapas de Calor Local' } },
    },
    {
      id: 'svc5', title: 'Rank Tracking Local Pro', slug: 'rank-tracking-local-pro', shortDescription: 'Monitoreo semanal de posiciones en búsquedas locales y Local Pack para hasta 30 keywords.',
      price: 129, currency: 'USD', duration: 'Mensual', isRecurring: true, recurringCycle: 'monthly', deliverables: ['Dashboard', 'Alertas', 'Reporte Semanal'],
      agencyProfile: { id: '2', agencyName: 'SEO Map Masters', agencySlug: 'seo-map-masters', ratingAverage: 4.7 },
      template: { name: 'Rank Tracking', category: { name: 'Rank Tracking Local' } },
    },
    {
      id: 'svc6', title: 'Schema JSON-LD LocalBusiness', slug: 'schema-json-ld-localbusiness', shortDescription: 'Implementación de datos estructurados Schema.org para tu sitio web: LocalBusiness, FAQPage, Reviews.',
      price: 199, currency: 'USD', duration: '7 días', isRecurring: false, deliverables: ['Código JSON-LD', 'Validación Google', 'Documentación'],
      agencyProfile: { id: '4', agencyName: 'GBP Growth Agency', agencySlug: 'gbp-growth-agency', ratingAverage: 4.8 },
      template: { name: 'Schema JSON-LD', category: { name: 'Schema JSON-LD' } },
    },
  ],
  promotions: [
    { id: 'p1', title: 'Auditoría GBP + NAP con descuento de lanzamiento', description: 'Obtén un análisis completo de tu Google Business Profile y limpieza de NAP a un precio especial.', promotionType: 'bundle', discountValue: 20, originalPrice: 498, promoPrice: 398, badgeLabel: '-20%', startDate: '2026-05-01', endDate: '2026-07-31' },
    { id: 'p2', title: 'Plan SEO Local desde $599/mes', description: 'Contrata una campaña mensual completa con citaciones, contenido, tracking y reportes.', promotionType: 'plan', promoPrice: 599, badgeLabel: 'Desde $599', startDate: '2026-05-01', endDate: '2026-08-31' },
    { id: 'p3', title: 'Agencia del Mes: Local Authority Experts', description: 'La agencia mejor valorada de Miami con más de 120 reseñas verificadas.', promotionType: 'featured_agency', badgeLabel: '⭐ Agencia del Mes', startDate: '2026-05-01', endDate: '2026-06-30' },
  ],
  cities: [
    { id: 'c1', name: 'Miami', slug: 'miami', state: 'FL', country: 'US', agencyCount: 24 },
    { id: 'c2', name: 'Orlando', slug: 'orlando', state: 'FL', country: 'US', agencyCount: 18 },
    { id: 'c3', name: 'Houston', slug: 'houston', state: 'TX', country: 'US', agencyCount: 31 },
    { id: 'c4', name: 'New York', slug: 'new-york', state: 'NY', country: 'US', agencyCount: 56 },
    { id: 'c5', name: 'Los Angeles', slug: 'los-angeles', state: 'CA', country: 'US', agencyCount: 43 },
    { id: 'c6', name: 'Chicago', slug: 'chicago', state: 'IL', country: 'US', agencyCount: 27 },
    { id: 'c7', name: 'Bogotá', slug: 'bogota', country: 'CO', agencyCount: 15 },
    { id: 'c8', name: 'Ciudad de México', slug: 'ciudad-de-mexico', country: 'MX', agencyCount: 22 },
  ],
  industries: [
    { id: 'i1', name: 'Abogados', slug: 'abogados', icon: 'Scale', agencyCount: 38 },
    { id: 'i2', name: 'Médicos', slug: 'medicos', icon: 'Stethoscope', agencyCount: 29 },
    { id: 'i3', name: 'Dentistas', slug: 'dentistas', icon: 'Heart', agencyCount: 22 },
    { id: 'i4', name: 'Contratistas', slug: 'contratistas', icon: 'HardHat', agencyCount: 35 },
    { id: 'i5', name: 'Restaurantes', slug: 'restaurantes', icon: 'UtensilsCrossed', agencyCount: 41 },
    { id: 'i6', name: 'Plomeros', slug: 'plomeros', icon: 'Wrench', agencyCount: 17 },
    { id: 'i7', name: 'Electricistas', slug: 'electricistas', icon: 'Zap', agencyCount: 14 },
    { id: 'i8', name: 'Inmobiliarias', slug: 'inmobiliarias', icon: 'Home', agencyCount: 26 },
  ],
  reviews: [
    { id: 'r1', authorName: 'Carlos Martínez', rating: 5, title: 'Resultados increíbles en 3 meses', content: 'Desde que contratamos la auditoría GBP y campaña mensual, nuestras llamadas aumentaron un 40%. Aparecemos primeros para "dentista miami".', isVerified: true, createdAt: '2026-05-15T10:00:00Z', agency: { agencyName: 'Local Authority Experts', agencySlug: 'local-authority-experts' } },
    { id: 'r2', authorName: 'Sarah Jenkins', rating: 5, title: 'Limpieza NAP profesional', content: 'Teníamos direcciones viejas en 30+ directorios y ellos lo solucionaron en tiempo récord. Ahora nuestra info es consistente en todas partes.', isVerified: true, createdAt: '2026-05-10T10:00:00Z', agency: { agencyName: 'Citaciones Pro', agencySlug: 'citaciones-pro' } },
    { id: 'r3', authorName: 'Roberto García', rating: 5, title: 'Excelente mapa de calor', content: 'El geo-grid nos mostró exactamente dónde estábamos débiles. Con los ajustes sugeridos, subimos 5 posiciones en 2 meses.', isVerified: true, createdAt: '2026-05-05T10:00:00Z', agency: { agencyName: 'SEO Map Masters', agencySlug: 'seo-map-masters' } },
    { id: 'r4', authorName: 'Ana López', rating: 4, title: 'Muy buen servicio de GBP', content: 'La optimización de nuestra ficha fue muy profesional. Nos ayudaron con fotos, posts y respuestas a reseñas. Recomendados.', isVerified: true, createdAt: '2026-04-28T10:00:00Z', agency: { agencyName: 'GBP Growth Agency', agencySlug: 'gbp-growth-agency' } },
  ],
  blogPosts: [
    { id: 'b1', title: 'Guía Completa: Cómo Optimizar tu Google Business Profile en 2026', slug: 'como-optimizar-google-business-profile-2026', excerpt: 'Descubre los 15 pasos esenciales para que tu ficha GBP destaque en el Local Pack y atraiga más clientes.', category: 'guide', authorName: 'Equipo SEO Local', publishedAt: '2026-05-20T10:00:00Z' },
    { id: 'b2', title: '¿Qué son las Citaciones Locales y por qué importan?', slug: 'que-son-citaciones-locales', excerpt: 'Las citaciones son menciones de tu negocio en directorios online. Aprende cómo impactan tu ranking local.', category: 'glossary', authorName: 'Equipo SEO Local', publishedAt: '2026-05-18T10:00:00Z' },
    { id: 'b3', title: 'Cambios en Google Maps 2026: Lo que debes saber', slug: 'cambios-google-maps-2026', excerpt: 'Google actualizó el algoritmo del Local Pack. Te explicamos los cambios y cómo adaptarte.', category: 'news', authorName: 'Equipo SEO Local', publishedAt: '2026-05-15T10:00:00Z' },
    { id: 'b4', title: 'Caso de Éxito: De 0 a Top 3 en el Local Pack para Abogados', slug: 'caso-exito-abogados-local-pack', excerpt: 'Cómo una firma de abogados en Houston pasó de ser invisible en Maps a dominar las búsquedas locales.', category: 'case_study', authorName: 'Equipo SEO Local', publishedAt: '2026-05-12T10:00:00Z' },
  ],
};

export function useHomeData() {
  const [data, setData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const result = await fetchHomeData();
        if (!cancelled) {
          setData(result);
          setLoading(false);
        }
      } catch {
        // Fallback to seed data when API is unavailable
        if (!cancelled) {
          setData(FALLBACK_DATA);
          setLoading(false);
          setError(null); // Don't show error, use fallback gracefully
        }
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  return { data, loading, error };
}
