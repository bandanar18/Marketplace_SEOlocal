import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { API_URL } from '../context/AuthContext';
import { Search, MapPin, Briefcase, Star, Loader2, ArrowRight } from 'lucide-react';
import { Badge } from '../components/ui/Badge';

export function AgencyDirectoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [agencies, setAgencies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const initialSearch = searchParams.get('q') || '';
  const initialCity = searchParams.get('city') || '';
  
  const [search, setSearch] = useState(initialSearch);
  const [city, setCity] = useState(initialCity);

  useEffect(() => {
    setLoading(true);
    // In a real scenario we could append query params to the backend if supported.
    // For now we fetch all and filter in frontend, or assume backend doesn't take params yet.
    fetch(`${API_URL}/agencies`)
      .then(res => res.json())
      .then(data => {
        let results = Array.isArray(data) ? data : [];
        if (search) {
          const s = search.toLowerCase();
          results = results.filter(a => a.agencyName.toLowerCase().includes(s) || a.agencyDescription?.toLowerCase().includes(s));
        }
        if (city) {
          const c = city.toLowerCase();
          results = results.filter(a => a.gbpProfile?.city?.toLowerCase().includes(c));
        }
        setAgencies(results);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set('q', search);
    if (city) params.set('city', city);
    setSearchParams(params);
  };

  return (
    <div className="bg-surface min-h-screen">
      {/* Header & Search */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary-container to-secondary py-20">
        {/* Decorative shapes */}
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-on-primary/5 -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full bg-on-primary/5 translate-y-1/2 -translate-x-1/3" />
        <div className="absolute top-1/2 left-1/3 w-40 h-40 rounded-full bg-on-primary/[0.03] -translate-y-1/2" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4 text-on-primary drop-shadow-sm">Directorio de Agencias SEO</h1>
          <p className="text-lg sm:text-xl text-on-primary/80 max-w-2xl mb-10">
            Encuentra la agencia perfecta para impulsar tu presencia local.
          </p>
          
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-3xl">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-on-primary/50" />
              <input 
                type="text" 
                placeholder="Buscar por nombre o servicio..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-on-primary/10 backdrop-blur-sm border border-on-primary/20 text-on-primary placeholder-on-primary/50 focus:ring-2 focus:ring-on-primary/30 focus:bg-on-primary/15 outline-none transition-all"
              />
            </div>
            <div className="relative flex-1">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-on-primary/50" />
              <input 
                type="text" 
                placeholder="Ciudad (Ej. Madrid, CDMX)" 
                value={city}
                onChange={e => setCity(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-on-primary/10 backdrop-blur-sm border border-on-primary/20 text-on-primary placeholder-on-primary/50 focus:ring-2 focus:ring-on-primary/30 focus:bg-on-primary/15 outline-none transition-all"
              />
            </div>
            <button type="submit" className="bg-on-primary text-primary px-8 py-3.5 rounded-xl font-bold hover:bg-on-primary/90 transition-all shadow-lg hover:shadow-xl">
              Buscar
            </button>
          </form>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-6 flex justify-between items-end">
          <h2 className="text-2xl font-bold text-on-surface">Agencias ({agencies.length})</h2>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        ) : agencies.length === 0 ? (
          <div className="text-center py-20 bg-surface-container-lowest rounded-2xl border border-border-subtle">
            <Briefcase className="w-16 h-16 text-text-muted mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-semibold text-on-surface mb-2">No se encontraron agencias</h3>
            <p className="text-text-muted">Intenta con otros términos de búsqueda o ubicación.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agencies.map(agency => (
              <div key={agency.id} className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-6 hover:shadow-lg transition-shadow flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-on-surface">{agency.agencyName}</h3>
                  {agency.isFeatured && <Badge variant="default">Destacada</Badge>}
                </div>
                
                <div className="flex items-center gap-1 text-tertiary mb-3">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="font-bold">{agency.ratingAverage}</span>
                  <span className="text-text-muted text-sm ml-1">({agency.ratingCount} reseñas)</span>
                </div>

                <p className="text-text-muted text-sm line-clamp-3 mb-6 flex-1">
                  {agency.agencyDescription || 'Agencia SEO Local especializada en posicionamiento.'}
                </p>

                <div className="flex items-center gap-2 text-sm text-text-muted mb-6">
                  <MapPin className="w-4 h-4" />
                  <span>{agency.gbpProfile?.city || 'Servicio Nacional'}</span>
                </div>

                <Link 
                  to={`/agencia/${agency.agencySlug}`}
                  className="w-full py-2.5 px-4 rounded-xl border border-primary text-primary font-medium flex items-center justify-center gap-2 hover:bg-primary/5 transition-colors"
                >
                  Ver Perfil <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
