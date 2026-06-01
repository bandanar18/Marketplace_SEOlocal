const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function fetchJson<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

// ---- Home Endpoints ----

export interface HomeData {
  banners: Banner[];
  categories: Category[];
  featuredAgencies: FeaturedAgency[];
  popularServices: PopularService[];
  promotions: Promotion[];
  cities: CityLanding[];
  industries: IndustryLanding[];
  reviews: Review[];
  blogPosts: BlogPost[];
}

export interface Banner {
  id: string;
  message: string;
  linkUrl?: string;
  linkLabel?: string;
  variant: string;
  targetProfile: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description?: string;
  sortOrder: number;
  isFeatured: boolean;
}

export interface FeaturedAgency {
  id: string;
  agencyName: string;
  agencySlug: string;
  agencyDescription?: string;
  verificationStatus: string;
  isFeatured: boolean;
  ratingAverage: number;
  ratingCount: number;
  storefront?: {
    publicTitle: string;
    shortDescription?: string;
  };
  gbpProfile?: {
    businessName: string;
    primaryPhone?: string;
    websiteUrl?: string;
    city?: string;
    state?: string;
  };
}

export interface PopularService {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  price: number;
  currency: string;
  duration?: string;
  isRecurring: boolean;
  recurringCycle?: string;
  deliverables?: string[];
  agencyProfile: {
    id: string;
    agencyName: string;
    agencySlug: string;
    ratingAverage: number;
  };
  template: {
    name: string;
    category: {
      name: string;
    };
  };
}

export interface Promotion {
  id: string;
  title: string;
  description?: string;
  promotionType: string;
  discountValue?: number;
  originalPrice?: number;
  promoPrice?: number;
  couponCode?: string;
  badgeLabel?: string;
  startDate: string;
  endDate: string;
}

export interface CityLanding {
  id: string;
  name: string;
  slug: string;
  state?: string;
  country: string;
  agencyCount: number;
}

export interface IndustryLanding {
  id: string;
  name: string;
  slug: string;
  icon: string;
  agencyCount: number;
}

export interface Review {
  id: string;
  authorName: string;
  rating: number;
  title?: string;
  content: string;
  isVerified: boolean;
  createdAt: string;
  agency: {
    agencyName: string;
    agencySlug: string;
  };
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  category: string;
  authorName: string;
  imageUrl?: string;
  publishedAt?: string;
}

export interface SeoAuditLeadPayload {
  businessName: string;
  city: string;
  phone?: string;
  website?: string;
  gbpUrl?: string;
  industry?: string;
  email: string;
  contactConsent?: boolean;
}

// ---- Fetch functions ----

export function fetchHomeData() {
  return fetchJson<HomeData>('/home');
}

export function fetchBanners() {
  return fetchJson<Banner[]>('/home/banners');
}

export function fetchCategories() {
  return fetchJson<Category[]>('/home/categories');
}

export function fetchFeaturedAgencies() {
  return fetchJson<FeaturedAgency[]>('/home/featured-agencies');
}

export function fetchPopularServices() {
  return fetchJson<PopularService[]>('/home/popular-services');
}

export function fetchPromotions() {
  return fetchJson<Promotion[]>('/home/promotions');
}

export function fetchCities() {
  return fetchJson<CityLanding[]>('/home/cities');
}

export function fetchIndustries() {
  return fetchJson<IndustryLanding[]>('/home/industries');
}

export function fetchReviews() {
  return fetchJson<Review[]>('/home/reviews');
}

export function fetchBlogPosts() {
  return fetchJson<BlogPost[]>('/home/blog');
}

export function submitAuditLead(data: SeoAuditLeadPayload) {
  return fetchJson<{ id: string }>('/home/seo-audit-leads', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}
