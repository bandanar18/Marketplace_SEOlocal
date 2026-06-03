// ─────────────────────────────────────────────────────────────────
// Content models (Posts / News / Updates / Reviews) — TXT generators
// Mirrors the citation master principle: master data → formatted TXT
// Shared business/NAP/social data comes from the Citation Master.
// ─────────────────────────────────────────────────────────────────
import type { CitationMasterData } from './citationMaster';

// ── Article item (Post / News / Update share the same shape) ──────
export interface ArticleItem {
  title: string;
  category: string;
  publicationDate: string;
  smartTags: string;
  content: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  homepage: boolean;
}

export function emptyArticle(): ArticleItem {
  return {
    title: '', category: '', publicationDate: '', smartTags: '',
    content: '', metaTitle: '', metaDescription: '', metaKeywords: '', homepage: true,
  };
}

// ── Review item ───────────────────────────────────────────────────
export interface ReviewRatings {
  overall: number;
  service: number;
  responsiveness: number;
  expertise: number;
  results: number;
  communication: number;
}

export interface ReviewItem {
  title: string;
  review: string;
  ratings: ReviewRatings;
}

export function emptyReview(): ReviewItem {
  return {
    title: '', review: '',
    ratings: { overall: 5, service: 5, responsiveness: 5, expertise: 5, results: 5, communication: 5 },
  };
}

// ── Content data root (per deliverable) ───────────────────────────
export interface ContentData {
  benefits: string;       // "Why Choose" bullets (reviews) — one per line
  articles: ArticleItem[];
  reviews: ReviewItem[];
}

export function emptyContent(): ContentData {
  return { benefits: '', articles: [], reviews: [] };
}

export function normalizeContent(raw: Record<string, unknown> | null | undefined): ContentData {
  const base = emptyContent();
  if (!raw) return base;
  return {
    benefits: (raw.benefits as string) ?? '',
    articles: Array.isArray(raw.articles) ? (raw.articles as ArticleItem[]) : [],
    reviews:  Array.isArray(raw.reviews)  ? (raw.reviews  as ReviewItem[])  : [],
  };
}

// Map deliverable type → which item kind + labels
export const CONTENT_KIND: Record<string, {
  kind: 'article' | 'review';
  label: string; singular: string; icon: string;
}> = {
  posts_created:   { kind: 'article', label: 'Posts',     singular: 'Post',           icon: '📝' },
  news_created:    { kind: 'article', label: 'Noticias',  singular: 'Noticia',        icon: '📰' },
  updates_created: { kind: 'article', label: 'Updates',   singular: 'Update',         icon: '🔄' },
  reviews_created: { kind: 'review',  label: 'Reviews',   singular: 'Review',         icon: '⭐' },
};

// ── Helpers ───────────────────────────────────────────────────────
function fullAddress(b: CitationMasterData): string {
  return [b.address, [b.city, b.state].filter(Boolean).join(', '), b.zip]
    .map(s => (s || '').trim()).filter(Boolean).join(', ');
}

function napBlock(b: CitationMasterData, heading = 'Discover More About Us:'): string[] {
  const L: string[] = [heading];
  if (b.businessName) L.push(`Name of Business: ${b.businessName}`);
  if (fullAddress(b)) L.push(`Address: ${fullAddress(b)}`);
  if (b.phone)        L.push(`Phone: ${b.phone}`);
  if (b.email)        L.push(`Email: ${b.email}`);
  if (b.website)      L.push(`Official Website: ${b.website}`);
  if (b.gbpUrl)       L.push(`Google Business Profile (GBP): ${b.gbpUrl}`);
  if (b.social?.facebook) L.push(`Facebook: ${b.social.facebook}`);
  if (b.social?.x)        L.push(`X (Twitter): ${b.social.x}`);
  if (b.social?.tiktok)   L.push(`TikTok: ${b.social.tiktok}`);
  if (b.social?.youtube)  L.push(`YouTube: ${b.social.youtube}`);
  if (b.social?.instagram) L.push(`Instagram: ${b.social.instagram}`);
  return L;
}

function stars(n: number): string {
  const v = Math.max(0, Math.min(5, Math.round(n || 0)));
  return '⭐'.repeat(v) || '—';
}

// ── ARTICLE generator (Post / News / Update) ──────────────────────
export function generateArticle(item: ArticleItem, b: CitationMasterData): string {
  const L: string[] = [];
  if (item.title) { L.push(item.title); L.push(''); }
  if (item.content) { L.push(item.content.trim()); L.push(''); }

  napBlock(b).forEach(l => L.push(l));
  L.push('');

  L.push('Customized SEO Data:');
  if (item.metaTitle)       L.push(`Meta Title: ${item.metaTitle}`);
  if (item.metaDescription) L.push(`Meta Description: ${item.metaDescription}`);
  if (item.metaKeywords)    L.push(`Meta Keywords: ${item.metaKeywords}`);

  if (item.category || item.publicationDate || item.smartTags || item.homepage) {
    L.push('');
    if (item.category)        L.push(`Category: ${item.category}`);
    if (item.publicationDate) L.push(`Publication Date: ${item.publicationDate}`);
    L.push(`Appears on the homepage? ${item.homepage ? 'Yes' : 'No'}`);
    if (item.smartTags)       L.push(`Smart Tags: ${item.smartTags}`);
  }
  return L.join('\n').trim();
}

// ── REVIEW generator ──────────────────────────────────────────────
export function generateReview(item: ReviewItem, b: CitationMasterData, benefits: string): string {
  const L: string[] = [];
  if (item.title)  { L.push(item.title); L.push(''); }
  if (item.review) { L.push(item.review.trim()); L.push(''); }

  // Platforms
  L.push('Discover more on our platforms:');
  if (b.website)         L.push(`Website: Learn more about ${b.businessName || 'us'} at ${b.website}`);
  if (b.gbpUrl)          L.push(`Google Business Profile: Read more reviews and client experiences on their Google Business Profile`);
  if (b.social?.facebook) L.push(`Facebook: See photos, promotions, and recent work at ${b.social.facebook}`);
  if (b.social?.tiktok)   L.push(`TikTok: Get inspired by their designs at ${b.social.tiktok}`);
  if (b.social?.youtube)  L.push(`YouTube: Explore service videos and salon tours at ${b.social.youtube}`);
  L.push('');

  // Why choose
  const bullets = benefits.split('\n').map(s => s.trim()).filter(Boolean);
  if (bullets.length) {
    L.push(`Why Choose ${b.businessName || 'Us'}?`);
    bullets.forEach(x => L.push(x));
    L.push('');
  }

  // Contact
  L.push(`Contact ${b.businessName || 'Us'} Today!`);
  if (b.businessName) L.push(`Name: ${b.businessName}`);
  if (fullAddress(b)) L.push(`Address: ${fullAddress(b)}`);
  if (b.phone)        L.push(`Phone: ${b.phone}`);
  if (b.email)        L.push(`Email: ${b.email}`);
  if (b.website)      L.push(`Website: ${b.website}`);
  L.push('');

  // Ratings
  L.push('Ratings:');
  L.push(`Overall: ${stars(item.ratings.overall)}`);
  L.push(`Service: ${stars(item.ratings.service)}`);
  L.push(`Responsiveness: ${stars(item.ratings.responsiveness)}`);
  L.push(`Expertise: ${stars(item.ratings.expertise)}`);
  L.push(`Results: ${stars(item.ratings.results)}`);
  L.push(`Communication: ${stars(item.ratings.communication)}`);

  return L.join('\n').trim();
}

export const RATING_FIELDS: { key: keyof ReviewRatings; label: string }[] = [
  { key: 'overall',        label: 'General' },
  { key: 'service',        label: 'Servicio' },
  { key: 'responsiveness', label: 'Respuesta' },
  { key: 'expertise',      label: 'Experiencia' },
  { key: 'results',        label: 'Resultados' },
  { key: 'communication',  label: 'Comunicación' },
];
