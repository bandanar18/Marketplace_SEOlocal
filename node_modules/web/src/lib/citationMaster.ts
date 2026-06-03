// ─────────────────────────────────────────────────────────────────
// Citation Master (TXT maestro) — data shape + 3 variant generators
// ─────────────────────────────────────────────────────────────────

export interface CitationSocial {
  facebook: string;
  x: string;
  tiktok: string;
  youtube: string;
  instagram: string;
  linkedin: string;
}

export interface CitationMasterData {
  businessName: string;
  fullName: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  website: string;
  phone: string;
  gbpUrl: string;
  category: string;
  payments: string;
  slogan: string;
  initYear: string;
  workHours: string;
  shortDescription: string;
  longDescription: string;
  services: string;
  serviceAreas: string;
  keywords: string;
  hashtags: string;
  metaKeywords: string;
  social: CitationSocial;
  reviews: string;
  qanda: string;
  news: string;
}

export function emptyMaster(): CitationMasterData {
  return {
    businessName: '', fullName: '', email: '', address: '', city: '', state: '', zip: '',
    website: '', phone: '', gbpUrl: '', category: '', payments: '', slogan: '', initYear: '',
    workHours: '', shortDescription: '', longDescription: '', services: '', serviceAreas: '',
    keywords: '', hashtags: '', metaKeywords: '',
    social: { facebook: '', x: '', tiktok: '', youtube: '', instagram: '', linkedin: '' },
    reviews: '', qanda: '', news: '',
  };
}

export function normalizeMaster(raw: Record<string, unknown> | null | undefined): CitationMasterData {
  const base = emptyMaster();
  if (!raw) return base;
  const social = (raw.social as Partial<CitationSocial>) ?? {};
  return {
    ...base,
    ...raw,
    social: { ...base.social, ...social },
  } as CitationMasterData;
}

// Full single-line address
function fullAddress(m: CitationMasterData): string {
  const parts = [m.address, [m.city, m.state].filter(Boolean).join(', '), m.zip]
    .map(s => s.trim())
    .filter(Boolean);
  return parts.join(', ');
}

const sep = '─'.repeat(50);

// Strip URLs from a block of text (used for the partial / plain-text variant)
function stripUrls(text: string): string {
  return text
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/www\.\S+/gi, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function socialLines(s: CitationSocial): string[] {
  const out: string[] = [];
  if (s.facebook)  out.push(`Facebook: ${s.facebook}`);
  if (s.instagram) out.push(`Instagram: ${s.instagram}`);
  if (s.x)         out.push(`X (Twitter): ${s.x}`);
  if (s.tiktok)    out.push(`TikTok: ${s.tiktok}`);
  if (s.youtube)   out.push(`YouTube: ${s.youtube}`);
  if (s.linkedin)  out.push(`LinkedIn: ${s.linkedin}`);
  return out;
}

// ── VARIANT 1: COMPLETA ───────────────────────────────────────────
// Accept Backlinks + NAP + ALL content (everything, with links)
export function generateComplete(m: CitationMasterData): string {
  const L: string[] = [];
  L.push(`CITACIÓN COMPLETA — ${m.businessName}`);
  L.push(sep);
  L.push('');
  L.push('INFORMACIÓN GENERAL (NAP)');
  if (m.businessName) L.push(`Nombre del negocio: ${m.businessName}`);
  if (fullAddress(m)) L.push(`Dirección: ${fullAddress(m)}`);
  if (m.phone)        L.push(`Teléfono: ${m.phone}`);
  if (m.email)        L.push(`Email: ${m.email}`);
  if (m.website)      L.push(`Sitio web: ${m.website}`);
  if (m.gbpUrl)       L.push(`Google Business Profile: ${m.gbpUrl}`);
  if (m.category)     L.push(`Categoría: ${m.category}`);
  if (m.initYear)     L.push(`Año de fundación: ${m.initYear}`);
  if (m.slogan)       L.push(`Slogan: ${m.slogan}`);
  if (m.payments)     L.push(`Métodos de pago: ${m.payments}`);

  if (m.workHours) {
    L.push(''); L.push('HORARIO'); L.push(m.workHours.trim());
  }
  if (m.shortDescription || m.longDescription) {
    L.push(''); L.push('DESCRIPCIÓN');
    if (m.shortDescription) L.push(m.shortDescription.trim());
    if (m.longDescription)  { L.push(''); L.push(m.longDescription.trim()); }
  }
  if (m.services)     { L.push(''); L.push('SERVICIOS'); L.push(m.services.trim()); }
  if (m.serviceAreas) { L.push(''); L.push('ÁREAS DE SERVICIO'); L.push(m.serviceAreas.trim()); }

  const socials = socialLines(m.social);
  if (socials.length) { L.push(''); L.push('REDES SOCIALES'); socials.forEach(s => L.push(s)); }

  if (m.reviews) { L.push(''); L.push('RESEÑAS DESTACADAS'); L.push(m.reviews.trim()); }
  if (m.qanda)   { L.push(''); L.push('PREGUNTAS Y RESPUESTAS'); L.push(m.qanda.trim()); }
  if (m.news)    { L.push(''); L.push('NOTICIAS Y ACTUALIZACIONES'); L.push(m.news.trim()); }
  if (m.keywords)     { L.push(''); L.push('PALABRAS CLAVE'); L.push(m.keywords.trim()); }
  if (m.metaKeywords) { L.push(''); L.push('META KEYWORDS'); L.push(m.metaKeywords.trim()); }
  if (m.hashtags)     { L.push(''); L.push('HASHTAGS'); L.push(m.hashtags.trim()); }

  return L.join('\n').trim();
}

// ── VARIANT 2: PARCIAL ────────────────────────────────────────────
// Plain text only, most content WITHOUT links
export function generatePartial(m: CitationMasterData): string {
  const L: string[] = [];
  L.push(`CITACIÓN PARCIAL — ${m.businessName}`);
  L.push(sep);
  L.push('');
  L.push('INFORMACIÓN DEL NEGOCIO');
  if (m.businessName) L.push(`Nombre: ${m.businessName}`);
  if (fullAddress(m)) L.push(`Dirección: ${fullAddress(m)}`);
  if (m.phone)        L.push(`Teléfono: ${m.phone}`);
  if (m.category)     L.push(`Categoría: ${m.category}`);
  if (m.initYear)     L.push(`Año de fundación: ${m.initYear}`);
  if (m.slogan)       L.push(`Slogan: ${m.slogan}`);
  if (m.payments)     L.push(`Métodos de pago: ${m.payments}`);

  if (m.workHours) {
    L.push(''); L.push('HORARIO'); L.push(stripUrls(m.workHours));
  }
  if (m.shortDescription || m.longDescription) {
    L.push(''); L.push('DESCRIPCIÓN');
    if (m.shortDescription) L.push(stripUrls(m.shortDescription));
    if (m.longDescription)  { L.push(''); L.push(stripUrls(m.longDescription)); }
  }
  if (m.services)     { L.push(''); L.push('SERVICIOS'); L.push(stripUrls(m.services)); }
  if (m.serviceAreas) { L.push(''); L.push('ÁREAS DE SERVICIO'); L.push(stripUrls(m.serviceAreas)); }
  if (m.reviews)      { L.push(''); L.push('RESEÑAS DESTACADAS'); L.push(stripUrls(m.reviews)); }
  if (m.qanda)        { L.push(''); L.push('PREGUNTAS Y RESPUESTAS'); L.push(stripUrls(m.qanda)); }
  if (m.keywords)     { L.push(''); L.push('PALABRAS CLAVE'); L.push(stripUrls(m.keywords)); }
  if (m.hashtags)     { L.push(''); L.push('HASHTAGS'); L.push(m.hashtags.trim()); }

  return stripUrls(L.join('\n')).trim();
}

// ── VARIANT 3: REFERENCIAL ────────────────────────────────────────
// NAP only (Name, Address, Phone)
export function generateReferential(m: CitationMasterData): string {
  const L: string[] = [];
  L.push(`CITACIÓN REFERENCIAL — ${m.businessName}`);
  L.push(sep);
  L.push('');
  if (m.businessName) L.push(`Nombre: ${m.businessName}`);
  if (fullAddress(m)) L.push(`Dirección: ${fullAddress(m)}`);
  if (m.phone)        L.push(`Teléfono: ${m.phone}`);
  return L.join('\n').trim();
}

export const CITATION_VARIANTS = [
  {
    key: 'complete' as const,
    label: 'Citaciones Completas',
    short: 'Completa',
    description: 'Aceptan Backlinks, NAP y todo el contenido del TXT maestro',
    icon: '🟢',
    accent: 'verified-green',
    generate: generateComplete,
  },
  {
    key: 'partial' as const,
    label: 'Citaciones Parciales',
    short: 'Parcial',
    description: 'Solo texto plano — la mayoría del contenido sin enlaces',
    icon: '🟡',
    accent: 'rating-gold',
    generate: generatePartial,
  },
  {
    key: 'referential' as const,
    label: 'Citaciones Referenciales',
    short: 'Referencial',
    description: 'Solo aceptan el NAP (Nombre, Dirección, Teléfono)',
    icon: '🔵',
    accent: 'tertiary',
    generate: generateReferential,
  },
];

export type CitationVariantKey = 'complete' | 'partial' | 'referential';
