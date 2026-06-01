import { useEffect, useState, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Search, SlidersHorizontal, Grid3X3, List, DollarSign,
  Star, RefreshCw, CheckCircle, MapPin, X, ChevronDown, ChevronUp, Map,
} from 'lucide-react';
import { API_URL } from '../context/AuthContext';

// Fix Leaflet default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const primaryIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface ServiceItem {
  id: string; title: string; slug: string; shortDescription: string;
  price: string; currency: string; isRecurring: boolean; recurringCycle?: string;
  duration?: string; status: string;
  template: { id: string; name: string; category: { id: string; name: string } };
  agencyProfile: {
    id: string; agencyName: string; agencySlug: string;
    ratingAverage: string; ratingCount: number; verificationStatus: string; isFeatured: boolean;
    gbpProfile?: { city?: string; state?: string; latitude?: string; longitude?: string };
    storefront?: { publicTitle?: string; shortDescription?: string };
  };
}

interface Category { id: string; name: string }

interface Filters {
  q: string; categoryId: string; city: string;
  minPrice: string; maxPrice: string; minRating: string;
  verified: boolean; recurring: boolean; sortBy: string;
}

const defaultFilters: Filters = {
  q: '', categoryId: '', city: '',
  minPrice: '', maxPrice: '', minRating: '',
  verified: false, recurring: false, sortBy: 'rating',
};

function MapBounds({ items }: { items: ServiceItem[] }) {
  const map = useMap();
  useEffect(() => {
    const points = items
      .filter(i => i.agencyProfile.gbpProfile?.latitude && i.agencyProfile.gbpProfile?.longitude)
      .map(i => [
        parseFloat(i.agencyProfile.gbpProfile!.latitude!),
        parseFloat(i.agencyProfile.gbpProfile!.longitude!),
      ] as [number, number]);
    if (points.length > 0) {
      map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 10 });
    }
  }, [items, map]);
  return null;
}

export function CatalogPage() {
  const [searchParams] = useSearchParams();
  const [items, setItems] = useState<ServiceItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [filters, setFilters] = useState<Filters>({
    ...defaultFilters,
    q:    searchParams.get('q')    ?? '',
    city: searchParams.get('city') ?? '',
  });
  const [pendingFilters, setPendingFilters] = useState<Filters>({
    ...defaultFilters,
    q:    searchParams.get('q')    ?? '',
    city: searchParams.get('city') ?? '',
  });
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [bottomMapOpen, setBottomMapOpen] = useState(true);
  const searchRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync filters when URL params change (new search from Header/Hero while already on this page)
  useEffect(() => {
    const q    = searchParams.get('q')    ?? '';
    const city = searchParams.get('city') ?? '';
    setFilters(prev => ({ ...prev, q, city }));
    setPendingFilters(prev => ({ ...prev, q, city }));
    setPage(1);
  }, [searchParams]);

  const fetchItems = useCallback(async (f: Filters, p: number) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (f.q)          params.set('q', f.q);
    if (f.categoryId) params.set('categoryId', f.categoryId);
    if (f.city)       params.set('city', f.city);
    if (f.minPrice)   params.set('minPrice', f.minPrice);
    if (f.maxPrice)   params.set('maxPrice', f.maxPrice);
    if (f.minRating)  params.set('minRating', f.minRating);
    if (f.verified)   params.set('verified', 'true');
    if (f.recurring)  params.set('recurring', 'true');
    params.set('sortBy', f.sortBy);
    params.set('page', String(p));
    params.set('limit', '12');

    try {
      const res = await fetch(`${API_URL}/catalog/search?${params.toString()}`);
      const data = await res.json();
      setItems(data.items || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch(`${API_URL}/catalog/categories`)
      .then(r => r.json())
      .then(data => setCategories(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchItems(filters, page);
  }, [filters, page, fetchItems]);

  const applyFilters = () => {
    setFilters(pendingFilters);
    setPage(1);
    setShowMobileFilters(false);
  };

  const resetFilters = () => {
    setPendingFilters(defaultFilters);
    setFilters(defaultFilters);
    setPage(1);
  };

  const handleSearchInput = (val: string) => {
    setPendingFilters(p => ({ ...p, q: val }));
    if (searchRef.current) clearTimeout(searchRef.current);
    searchRef.current = setTimeout(() => {
      setFilters(p => ({ ...p, q: val }));
      setPage(1);
    }, 400);
  };

  const mapItems = items.filter(
    i => i.agencyProfile.gbpProfile?.latitude && i.agencyProfile.gbpProfile?.longitude
  );

  const hasActiveFilters = filters.categoryId || filters.city || filters.minPrice ||
    filters.maxPrice || filters.minRating || filters.verified || filters.recurring;

  return (
    <div className="min-h-screen bg-surface">
      {/* Header bar — always two rows */}
      <div className="bg-surface-container-lowest border-b border-border-subtle sticky top-0 z-10">
        <div className="max-w-screen-2xl mx-auto px-4 pt-3 pb-2 flex flex-col gap-2">
          {/* Row 1 — search full width */}
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              value={pendingFilters.q}
              onChange={e => handleSearchInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') applyFilters(); }}
              placeholder="Buscar servicios SEO..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-border-subtle rounded-lg bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
            />
          </div>

          {/* Row 2 — all controls */}
          <div className="flex items-center gap-2">
            <select
              value={filters.sortBy}
              onChange={e => { setFilters(p => ({ ...p, sortBy: e.target.value })); setPage(1); }}
              className="text-xs border border-border-subtle rounded-lg px-2 py-1.5 bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="rating">⭐ Valorados</option>
              <option value="price_asc">Precio ↑</option>
              <option value="price_desc">Precio ↓</option>
              <option value="newest">Recientes</option>
            </select>

            {/* Spacer */}
            <div className="flex-1" />

            {/* View toggle — only on sm+ where grid makes sense */}
            <div className="hidden sm:flex items-center gap-0.5 border border-border-subtle rounded-lg p-0.5 bg-surface shrink-0">
              <button onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-primary/10 text-primary' : 'text-text-muted hover:text-on-surface'}`}>
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-primary/10 text-primary' : 'text-text-muted hover:text-on-surface'}`}>
                <List className="w-4 h-4" />
              </button>
            </div>

            {/* Filters — hidden on sm+ where sidebar is visible */}
            <button onClick={() => setShowMobileFilters(true)}
              className="sm:hidden flex items-center gap-1.5 text-xs border border-border-subtle rounded-lg px-2.5 py-1.5 bg-surface shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filtros {hasActiveFilters && <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />}
            </button>

            {/* Map toggle — hidden on xl+ where sidebar map is visible */}
            {mapItems.length > 0 && (
              <button
                onClick={() => setBottomMapOpen(o => !o)}
                className={`xl:hidden flex items-center gap-1.5 text-xs border rounded-lg px-2.5 py-1.5 shrink-0 transition-colors ${
                  bottomMapOpen
                    ? 'bg-primary/10 text-primary border-primary/30'
                    : 'bg-surface border-border-subtle text-text-muted'
                }`}
              >
                <Map className="w-3.5 h-3.5" />
                Mapa
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-screen-2xl mx-auto px-4 py-5 flex gap-5">
        {/* LEFT SIDEBAR — Filters */}
        <aside className="hidden sm:block w-64 shrink-0 space-y-5">
          <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-on-surface flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-primary" /> Filtros
              </h2>
              {hasActiveFilters && (
                <button onClick={resetFilters} className="text-xs text-error hover:underline">
                  Limpiar
                </button>
              )}
            </div>
            <FilterPanel
              categories={categories}
              filters={pendingFilters}
              setFilters={setPendingFilters}
              onApply={applyFilters}
            />
          </div>
        </aside>

        {/* Mobile filter overlay */}
        {showMobileFilters && (
          <div className="fixed inset-0 z-50 flex sm:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setShowMobileFilters(false)} />
            <div className="relative ml-auto w-80 max-w-full h-full bg-surface-container-lowest overflow-y-auto p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-on-surface">Filtros</h2>
                <button onClick={() => setShowMobileFilters(false)}>
                  <X className="w-5 h-5 text-text-muted" />
                </button>
              </div>
              <FilterPanel
                categories={categories}
                filters={pendingFilters}
                setFilters={setPendingFilters}
                onApply={applyFilters}
              />
            </div>
          </div>
        )}

        {/* CENTER — Products */}
        <div className={`flex-1 min-w-0 xl:pb-0 ${bottomMapOpen && mapItems.length > 0 ? 'pb-[296px]' : 'pb-4'}`}>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-text-muted">
              {loading ? 'Buscando...' : `${total} servicio${total !== 1 ? 's' : ''} encontrado${total !== 1 ? 's' : ''}`}
            </p>
          </div>

          {loading ? (
            <div className={viewMode === 'grid'
              ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'
              : 'space-y-3'}>
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-surface-container-lowest rounded-xl border border-border-subtle h-52 animate-pulse" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-12 text-center">
              <Search className="w-12 h-12 text-outline-variant mx-auto mb-3" />
              <p className="font-medium text-on-surface">Sin resultados</p>
              <p className="text-sm text-text-muted mt-1">Prueba con otros filtros o términos de búsqueda.</p>
              <button onClick={resetFilters} className="mt-4 text-sm text-primary hover:underline">
                Limpiar filtros
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {items.map(item => <ServiceGridCard key={item.id} item={item} />)}
            </div>
          ) : (
            <div className="space-y-3">
              {items.map(item => <ServiceListItem key={item.id} item={item} />)}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1.5 text-sm border border-border-subtle rounded-lg disabled:opacity-40 hover:border-primary/40 transition-colors">
                Anterior
              </button>
              {[...Array(totalPages)].map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                    page === i + 1
                      ? 'bg-primary text-on-primary border-primary'
                      : 'border-border-subtle hover:border-primary/40'
                  }`}>
                  {i + 1}
                </button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-3 py-1.5 text-sm border border-border-subtle rounded-lg disabled:opacity-40 hover:border-primary/40 transition-colors">
                Siguiente
              </button>
            </div>
          )}
        </div>

        {/* RIGHT — Map */}
        <aside className="hidden xl:block w-96 shrink-0">
          <div className="sticky top-20 rounded-xl border border-border-subtle overflow-hidden" style={{ height: '80vh' }}>
            {mapItems.length > 0 ? (
              <MapContainer
                center={[39.5, -98.35]}
                zoom={4}
                style={{ height: '100%', width: '100%' }}
                zoomControl={true}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapBounds items={mapItems} />
                {mapItems.map(item => (
                  <Marker
                    key={item.id}
                    position={[
                      parseFloat(item.agencyProfile.gbpProfile!.latitude!),
                      parseFloat(item.agencyProfile.gbpProfile!.longitude!),
                    ]}
                    icon={primaryIcon}
                  >
                    <Popup maxWidth={220}>
                      <AgencyMapPopup item={item} />
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            ) : (
              <div className="h-full bg-surface-container-lowest flex flex-col items-center justify-center text-text-muted">
                <MapPin className="w-10 h-10 mb-2 text-outline-variant" />
                <p className="text-sm">Sin ubicaciones disponibles</p>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* BOTTOM FIXED MAP — visible on < xl */}
      {mapItems.length > 0 && (
        <div className="xl:hidden fixed bottom-0 left-0 right-0 z-20">
          {bottomMapOpen ? (
            <div style={{ height: 280 }}>
              {/* Handle bar */}
              <div
                className="bg-surface-container-lowest border-t border-l border-r border-border-subtle rounded-t-xl flex items-center justify-between px-4 py-2.5 cursor-pointer shadow-lg"
                onClick={() => setBottomMapOpen(false)}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-on-surface">
                  <Map className="w-4 h-4 text-primary" />
                  Mapa de agencias
                  <span className="text-xs font-normal text-text-muted">({mapItems.length} ubicaciones)</span>
                </div>
                <ChevronDown className="w-4 h-4 text-text-muted" />
              </div>

              {/* Map — only mounts when open so Leaflet calculates dimensions correctly */}
              <div style={{ height: 236 }} className="border-l border-r border-b border-border-subtle">
                <MapContainer
                  center={[39.5, -98.35]}
                  zoom={4}
                  style={{ height: '100%', width: '100%' }}
                  zoomControl={false}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <MapBounds items={mapItems} />
                  {mapItems.map(item => (
                    <Marker
                      key={item.id}
                      position={[
                        parseFloat(item.agencyProfile.gbpProfile!.latitude!),
                        parseFloat(item.agencyProfile.gbpProfile!.longitude!),
                      ]}
                      icon={primaryIcon}
                    >
                      <Popup maxWidth={200}>
                        <AgencyMapPopup item={item} />
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            </div>
          ) : (
            /* Collapsed tab */
            <button
              onClick={() => setBottomMapOpen(true)}
              className="w-full flex items-center justify-center gap-2 bg-surface-container-lowest border-t border-border-subtle px-5 py-3 text-sm font-semibold text-on-surface shadow-lg"
            >
              <Map className="w-4 h-4 text-primary" />
              Ver mapa · {mapItems.length} agencias
              <ChevronUp className="w-4 h-4 text-text-muted" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── Filter Panel ──────────────────────────────────────────────────────── */
function FilterPanel({
  categories, filters, setFilters, onApply,
}: {
  categories: Category[];
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  onApply: () => void;
}) {
  const set = (key: keyof Filters, val: any) => setFilters(p => ({ ...p, [key]: val }));

  return (
    <div className="space-y-4 text-sm">
      {/* Category */}
      <div>
        <label className="block text-xs font-medium text-text-muted mb-1.5">Categoría</label>
        <div className="relative">
          <select value={filters.categoryId} onChange={e => set('categoryId', e.target.value)}
            className="w-full appearance-none border border-border-subtle rounded-lg px-3 py-2 bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40">
            <option value="">Todas las categorías</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        </div>
      </div>

      {/* City */}
      <div>
        <label className="block text-xs font-medium text-text-muted mb-1.5">Ciudad</label>
        <input value={filters.city} onChange={e => set('city', e.target.value)}
          placeholder="Ej: Miami, New York..."
          className="w-full border border-border-subtle rounded-lg px-3 py-2 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40" />
      </div>

      {/* Price range */}
      <div>
        <label className="block text-xs font-medium text-text-muted mb-1.5">Precio (USD)</label>
        <div className="flex gap-2">
          <input type="number" value={filters.minPrice} onChange={e => set('minPrice', e.target.value)}
            placeholder="Mín" min="0"
            className="w-full border border-border-subtle rounded-lg px-2 py-2 bg-surface text-center focus:outline-none focus:ring-2 focus:ring-primary/40" />
          <span className="text-text-muted self-center">—</span>
          <input type="number" value={filters.maxPrice} onChange={e => set('maxPrice', e.target.value)}
            placeholder="Máx" min="0"
            className="w-full border border-border-subtle rounded-lg px-2 py-2 bg-surface text-center focus:outline-none focus:ring-2 focus:ring-primary/40" />
        </div>
      </div>

      {/* Min rating */}
      <div>
        <label className="block text-xs font-medium text-text-muted mb-1.5">Calificación mínima</label>
        <div className="flex gap-1">
          {[0, 3, 4, 4.5].map(r => (
            <button key={r} onClick={() => set('minRating', r === 0 ? '' : String(r))}
              className={`flex-1 py-1.5 text-xs rounded-lg border transition-colors ${
                (r === 0 ? filters.minRating === '' : filters.minRating === String(r))
                  ? 'bg-primary/10 text-primary border-primary/40'
                  : 'border-border-subtle text-text-muted hover:border-primary/40'
              }`}>
              {r === 0 ? 'Todas' : `${r}★`}
            </button>
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={filters.verified} onChange={e => set('verified', e.target.checked)}
            className="rounded accent-primary" />
          <CheckCircle className="w-3.5 h-3.5 text-verified-green" />
          <span className="text-on-surface">Solo verificadas</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={filters.recurring} onChange={e => set('recurring', e.target.checked)}
            className="rounded accent-primary" />
          <RefreshCw className="w-3.5 h-3.5 text-tertiary" />
          <span className="text-on-surface">Solo recurrentes</span>
        </label>
      </div>

      <button onClick={onApply}
        className="w-full bg-primary text-on-primary text-sm font-semibold py-2 rounded-lg hover:bg-primary-container transition-colors">
        Aplicar filtros
      </button>
    </div>
  );
}

/* ─── Grid Card ─────────────────────────────────────────────────────────── */
function ServiceGridCard({ item }: { item: ServiceItem }) {
  const agency = item.agencyProfile;
  const gbp = agency.gbpProfile;
  const initials = agency.agencyName.slice(0, 2).toUpperCase();

  return (
    <Link to={`/servicios/${item.slug}`}
      className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5 flex flex-col gap-3 hover:shadow-md hover:border-primary/30 transition-all group">
      <div className="flex items-start justify-between gap-2">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-text-muted truncate">
            {item.template.category.name}
          </p>
          {agency.verificationStatus === 'verified' && (
            <span className="inline-flex items-center gap-1 text-xs text-verified-green">
              <CheckCircle className="w-3 h-3" /> Verificada
            </span>
          )}
        </div>
        {item.isRecurring && (
          <span className="text-xs bg-tertiary/10 text-tertiary px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
            <RefreshCw className="w-3 h-3" />{item.recurringCycle === 'yearly' ? 'Anual' : 'Mensual'}
          </span>
        )}
      </div>

      <div className="flex-1">
        <h3 className="font-semibold text-on-surface group-hover:text-primary transition-colors line-clamp-2">
          {item.title}
        </h3>
        <p className="text-xs text-text-muted mt-1 line-clamp-2">{item.shortDescription}</p>
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-border-subtle">
        <div>
          <p className="text-xs text-text-muted">{agency.agencyName}</p>
          <div className="flex items-center gap-1 mt-0.5">
            <Star className="w-3 h-3 text-rating-gold fill-rating-gold" />
            <span className="text-xs font-medium text-on-surface">{Number(agency.ratingAverage).toFixed(1)}</span>
            <span className="text-xs text-text-muted">({agency.ratingCount})</span>
          </div>
          {gbp?.city && (
            <p className="text-xs text-text-muted flex items-center gap-0.5 mt-0.5">
              <MapPin className="w-3 h-3" />{gbp.city}{gbp.state ? `, ${gbp.state}` : ''}
            </p>
          )}
        </div>
        <div className="text-right">
          <span className="flex items-center gap-0.5 font-bold text-on-surface">
            <DollarSign className="w-3.5 h-3.5 text-primary" />{Number(item.price).toFixed(0)}
          </span>
          {item.duration && <p className="text-xs text-text-muted">{item.duration}</p>}
        </div>
      </div>
    </Link>
  );
}

/* ─── List Item ─────────────────────────────────────────────────────────── */
function ServiceListItem({ item }: { item: ServiceItem }) {
  const agency = item.agencyProfile;
  const gbp = agency.gbpProfile;
  const initials = agency.agencyName.slice(0, 2).toUpperCase();

  return (
    <Link to={`/servicios/${item.slug}`}
      className="bg-surface-container-lowest rounded-xl border border-border-subtle p-4 flex items-start gap-4 hover:shadow-sm hover:border-primary/30 transition-all group">
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold shrink-0">
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-text-muted">{item.template.category.name} · {agency.agencyName}</p>
            <h3 className="font-semibold text-on-surface group-hover:text-primary transition-colors truncate">
              {item.title}
            </h3>
            <p className="text-sm text-text-muted mt-0.5 line-clamp-1">{item.shortDescription}</p>
          </div>
          <div className="shrink-0 text-right">
            <span className="font-bold text-on-surface flex items-center gap-0.5 justify-end">
              <DollarSign className="w-3.5 h-3.5 text-primary" />{Number(item.price).toFixed(0)}
            </span>
            {item.duration && <p className="text-xs text-text-muted">{item.duration}</p>}
          </div>
        </div>
        <div className="flex items-center gap-3 mt-2 flex-wrap">
          {agency.verificationStatus === 'verified' && (
            <span className="text-xs text-verified-green flex items-center gap-1">
              <CheckCircle className="w-3 h-3" /> Verificada
            </span>
          )}
          <span className="flex items-center gap-1 text-xs text-on-surface">
            <Star className="w-3 h-3 text-rating-gold fill-rating-gold" />
            {Number(agency.ratingAverage).toFixed(1)} ({agency.ratingCount} reseñas)
          </span>
          {gbp?.city && (
            <span className="flex items-center gap-1 text-xs text-text-muted">
              <MapPin className="w-3 h-3" />{gbp.city}{gbp.state ? `, ${gbp.state}` : ''}
            </span>
          )}
          {item.isRecurring && (
            <span className="text-xs bg-tertiary/10 text-tertiary px-2 py-0.5 rounded-full flex items-center gap-1">
              <RefreshCw className="w-3 h-3" />{item.recurringCycle === 'yearly' ? 'Anual' : 'Mensual'}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

/* ─── Map Popup ─────────────────────────────────────────────────────────── */
function AgencyMapPopup({ item }: { item: ServiceItem }) {
  const agency = item.agencyProfile;
  const gbp = agency.gbpProfile;
  const initials = agency.agencyName.slice(0, 2).toUpperCase();

  return (
    <div className="min-w-[180px]">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-red-700 font-bold text-xs">
          {initials}
        </div>
        <div>
          <p className="font-semibold text-sm leading-tight">{agency.agencyName}</p>
          {gbp?.city && <p className="text-xs text-gray-500">{gbp.city}{gbp.state ? `, ${gbp.state}` : ''}</p>}
        </div>
      </div>
      <div className="flex items-center gap-1 text-xs mb-1">
        <span className="text-yellow-500">★</span>
        <span className="font-medium">{Number(agency.ratingAverage).toFixed(1)}</span>
        <span className="text-gray-400">({agency.ratingCount} reseñas)</span>
      </div>
      <p className="text-xs text-gray-600 mb-2 line-clamp-2">{item.shortDescription}</p>
      <div className="flex items-center justify-between">
        <span className="font-bold text-sm text-red-700">${Number(item.price).toFixed(0)}</span>
        <a href={`/agencias/${agency.agencySlug}`}
          className="text-xs text-red-700 hover:underline font-medium">
          Ver agencia →
        </a>
      </div>
    </div>
  );
}
