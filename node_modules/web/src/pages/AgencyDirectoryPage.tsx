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
      <div className="bg-primary text-on-primary py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-extrabold mb-4">Directorio de Agencias SEO</h1>
          <p className="text-xl text-primary-container max-w-2xl mb-8">
            Encuentra la agencia perfecta para impulsar tu presencia local.
          </p>
          
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-3xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
              <input 
                type="text" 
                placeholder="Buscar por nombre o servicio..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border-none text-gray-900 focus:ring-2 focus:ring-secondary outline-none"
              />
            </div>
            <div className="relative flex-1">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
              <input 
                type="text" 
                placeholder="Ciudad (Ej. Madrid, CDMX)" 
                value={city}
                onChange={e => setCity(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border-none text-gray-900 focus:ring-2 focus:ring-secondary outline-none"
              />
            </div>
            <button type="submit" className="bg-secondary text-on-secondary px-8 py-3 rounded-xl font-bold hover:bg-secondary/90 transition">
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
