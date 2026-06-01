import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight, CheckCircle, RefreshCw, Clock, DollarSign,
  Star, MapPin, ShieldCheck, Package, ArrowRight, ShoppingCart,
  Building2, Tag, AlertCircle,
} from 'lucide-react';
import { API_URL } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

interface ServiceDetail {
  id: string; title: string; slug: string;
  shortDescription: string; longDescription?: string;
  price: string; currency: string;
  duration?: string; isRecurring: boolean; recurringCycle?: string;
  deliverables?: string[]; status: string;
  createdAt: string;
  template: { id: string; name: string; category: { id: string; name: string } };
  agencyProfile: {
    id: string; agencyName: string; agencySlug: string;
    ratingAverage: string; ratingCount: number;
    verificationStatus: string; isFeatured: boolean;
    agencyDescription?: string;
    gbpProfile?: { city?: string; state?: string };
    storefront?: { publicTitle?: string; shortDescription?: string };
  };
}

interface RelatedService {
  id: string; slug: string; title: string; shortDescription: string;
  price: string; currency: string; isRecurring: boolean; duration?: string;
  template: { category: { name: string } };
}

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart, items: cartItems } = useCart();

  const [service, setService] = useState<ServiceDetail | null>(null);
  const [related, setRelated] = useState<RelatedService[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetch(`${API_URL}/catalog/service/${slug}`)
      .then(r => { if (!r.ok) throw new Error('not found'); return r.json(); })
      .then((data: ServiceDetail) => {
        setService(data);
        return fetch(`${API_URL}/catalog/agency/${data.agencyProfile.agencySlug}`);
      })
      .then(r => r.json())
      .then((arr: RelatedService[]) => {
        setRelated(Array.isArray(arr) ? arr.filter(s => s.slug !== slug).slice(0, 3) : []);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  const inCart = service ? cartItems.some(i => i.serviceId === service.id) : false;

  const handleAddToCart = () => {
    if (!service) return;
    addToCart({
      serviceId: service.id,
      title: service.title,
      price: Number(service.price),
      quantity: 1,
      agencyName: service.agencyProfile.agencyName,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    if (!service) return;
    addToCart({
      serviceId: service.id,
      title: service.title,
      price: Number(service.price),
      quantity: 1,
      agencyName: service.agencyProfile.agencyName,
    });
    navigate('/checkout');
  };

  if (loading) return <ServiceDetailSkeleton />;

  if (notFound || !service) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-error mx-auto mb-3" />
          <h1 className="text-xl font-bold text-on-surface mb-1">Servicio no encontrado</h1>
          <p className="text-text-muted mb-4">El servicio que buscas ya no está disponible.</p>
          <Link to="/servicios" className="text-primary hover:underline text-sm font-medium">
            ← Volver al catálogo
          </Link>
        </div>
      </div>
    );
  }

  const agency = service.agencyProfile;
  const gbp = agency.gbpProfile;
  const deliverables: string[] = Array.isArray(service.deliverables) ? service.deliverables : [];
  const initials = agency.agencyName.slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-surface">
      {/* Breadcrumb */}
      <div className="bg-surface-container-lowest border-b border-border-subtle">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-1.5 text-xs text-text-muted flex-wrap">
          <Link to="/" className="hover:text-primary transition-colors">Inicio</Link>
          <ChevronRight className="w-3 h-3" />
          <Link to="/servicios" className="hover:text-primary transition-colors">Catálogo</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-text-muted">{service.template.category.name}</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-on-surface font-medium truncate max-w-[200px]">{service.title}</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">

          {/* ── MAIN COLUMN ────────────────────────────────────────────── */}
          <div className="flex-1 min-w-0 space-y-6">

            {/* Header card */}
            <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-6">
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <span className="text-xs font-medium bg-primary/10 text-primary px-2.5 py-1 rounded-full flex items-center gap-1">
                  <Tag className="w-3 h-3" />{service.template.category.name}
                </span>
                {service.isRecurring && (
                  <span className="text-xs font-medium bg-tertiary/10 text-tertiary px-2.5 py-1 rounded-full flex items-center gap-1">
                    <RefreshCw className="w-3 h-3" />
                    {service.recurringCycle === 'yearly' ? 'Suscripción anual' : 'Suscripción mensual'}
                  </span>
                )}
                {agency.verificationStatus === 'verified' && (
                  <span className="text-xs font-medium bg-verified-green/10 text-verified-green px-2.5 py-1 rounded-full flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Agencia verificada
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface leading-tight">
                {service.title}
              </h1>

              <p className="text-on-surface-variant mt-3 leading-relaxed">
                {service.shortDescription}
              </p>

              {/* Meta row */}
              <div className="flex items-center gap-4 mt-4 flex-wrap text-sm">
                <Link to={`/agencias/${agency.agencySlug}`}
                  className="flex items-center gap-2 hover:text-primary transition-colors">
                  <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                    {initials}
                  </div>
                  <span className="font-medium text-on-surface">{agency.agencyName}</span>
                </Link>
                <span className="flex items-center gap-1 text-text-muted">
                  <Star className="w-3.5 h-3.5 text-rating-gold fill-rating-gold" />
                  <span className="font-medium text-on-surface">{Number(agency.ratingAverage).toFixed(1)}</span>
                  <span className="text-text-muted">({agency.ratingCount} reseñas)</span>
                </span>
                {gbp?.city && (
                  <span className="flex items-center gap-1 text-text-muted">
                    <MapPin className="w-3.5 h-3.5" />{gbp.city}{gbp.state ? `, ${gbp.state}` : ''}
                  </span>
                )}
                {service.duration && (
                  <span className="flex items-center gap-1 text-text-muted">
                    <Clock className="w-3.5 h-3.5" />{service.duration}
                  </span>
                )}
              </div>
            </div>

            {/* Long description */}
            {service.longDescription && (
              <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-6">
                <h2 className="font-bold text-on-surface text-lg mb-3">Descripción completa</h2>
                <p className="text-on-surface-variant leading-relaxed whitespace-pre-line">
                  {service.longDescription}
                </p>
              </div>
            )}

            {/* Deliverables */}
            {deliverables.length > 0 && (
              <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-6">
                <h2 className="font-bold text-on-surface text-lg mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5 text-primary" /> Qué incluye este servicio
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {deliverables.map((item, i) => (
                    <div key={i} className="flex items-start gap-3 bg-surface rounded-lg px-4 py-3 border border-border-subtle">
                      <CheckCircle className="w-4 h-4 text-verified-green shrink-0 mt-0.5" />
                      <span className="text-sm text-on-surface">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* About the agency */}
            <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-6">
              <h2 className="font-bold text-on-surface text-lg mb-4 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" /> Sobre la agencia
              </h2>
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-extrabold text-xl shrink-0">
                  {initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-bold text-on-surface">{agency.agencyName}</h3>
                    {agency.verificationStatus === 'verified' && (
                      <CheckCircle className="w-4 h-4 text-verified-green" />
                    )}
                    {agency.isFeatured && (
                      <span className="text-xs bg-tertiary/10 text-tertiary px-2 py-0.5 rounded-full">Destacada</span>
                    )}
                  </div>
                  {gbp?.city && (
                    <p className="text-sm text-text-muted flex items-center gap-1 mb-2">
                      <MapPin className="w-3.5 h-3.5" />{gbp.city}{gbp.state ? `, ${gbp.state}` : ''}
                    </p>
                  )}
                  <p className="text-sm text-on-surface-variant leading-relaxed">
                    {agency.storefront?.shortDescription || agency.agencyDescription || 'Agencia especializada en SEO Local.'}
                  </p>
                  <Link to={`/agencias/${agency.agencySlug}`}
                    className="inline-flex items-center gap-1 mt-3 text-sm text-primary font-medium hover:underline">
                    Ver perfil completo <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Related services from same agency */}
            {related.length > 0 && (
              <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-6">
                <h2 className="font-bold text-on-surface text-lg mb-4">
                  Más servicios de {agency.agencyName}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {related.map(rel => (
                    <Link key={rel.id} to={`/servicios/${rel.slug}`}
                      className="group border border-border-subtle rounded-lg p-4 hover:border-primary/40 hover:shadow-sm transition-all">
                      <p className="text-xs text-text-muted mb-1">{rel.template.category.name}</p>
                      <h4 className="font-semibold text-sm text-on-surface group-hover:text-primary transition-colors line-clamp-2 mb-2">
                        {rel.title}
                      </h4>
                      <p className="text-xs text-text-muted line-clamp-2 mb-3">{rel.shortDescription}</p>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-on-surface flex items-center gap-0.5 text-sm">
                          <DollarSign className="w-3.5 h-3.5 text-primary" />{Number(rel.price).toFixed(0)}
                        </span>
                        {rel.duration && <span className="text-xs text-text-muted">{rel.duration}</span>}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── STICKY SIDEBAR ─────────────────────────────────────────── */}
          <div className="w-full lg:w-80 shrink-0">
            <div className="sticky top-6 space-y-4">

              {/* Price & CTA card */}
              <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-6 shadow-sm">
                <div className="flex items-end gap-2 mb-1">
                  <span className="text-3xl font-extrabold text-on-surface">
                    ${Number(service.price).toFixed(2)}
                  </span>
                  <span className="text-text-muted text-sm mb-1">{service.currency}</span>
                </div>
                {service.isRecurring && service.recurringCycle && (
                  <p className="text-xs text-tertiary flex items-center gap-1 mb-1">
                    <RefreshCw className="w-3 h-3" />
                    Se cobra {service.recurringCycle === 'yearly' ? 'cada año' : 'cada mes'}
                  </p>
                )}
                {service.duration && (
                  <p className="text-xs text-text-muted flex items-center gap-1 mb-4">
                    <Clock className="w-3 h-3" /> Duración: {service.duration}
                  </p>
                )}

                <button
                  onClick={handleBuyNow}
                  className="w-full bg-primary text-on-primary font-bold py-3 rounded-lg hover:bg-primary-container transition-colors text-sm mb-2">
                  Contratar ahora
                </button>

                <button
                  onClick={handleAddToCart}
                  disabled={inCart}
                  className={`w-full flex items-center justify-center gap-2 border font-semibold py-2.5 rounded-lg text-sm transition-colors ${
                    inCart || added
                      ? 'bg-verified-green/10 text-verified-green border-verified-green/30 cursor-default'
                      : 'border-border-subtle text-on-surface hover:border-primary/40 hover:bg-primary/5'
                  }`}>
                  <ShoppingCart className="w-4 h-4" />
                  {added ? '¡Agregado!' : inCart ? 'Ya en el carrito' : 'Agregar al carrito'}
                </button>

                <p className="text-xs text-text-muted text-center mt-3">
                  Sin compromiso — puedes cancelar antes de confirmar
                </p>
              </div>

              {/* Agency mini-card */}
              <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5">
                <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-3">Ofrecido por</h3>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold shrink-0">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-on-surface text-sm truncate">{agency.agencyName}</p>
                    <div className="flex items-center gap-1 text-xs text-text-muted">
                      <Star className="w-3 h-3 text-rating-gold fill-rating-gold" />
                      {Number(agency.ratingAverage).toFixed(1)} · {agency.ratingCount} reseñas
                    </div>
                  </div>
                </div>
                {gbp?.city && (
                  <p className="text-xs text-text-muted flex items-center gap-1 mb-3">
                    <MapPin className="w-3.5 h-3.5" />{gbp.city}{gbp.state ? `, ${gbp.state}` : ''}
                  </p>
                )}
                <Link to={`/agencias/${agency.agencySlug}`}
                  className="flex items-center justify-center gap-1.5 w-full text-xs font-medium text-primary border border-primary/30 rounded-lg py-2 hover:bg-primary/5 transition-colors">
                  Ver perfil de la agencia <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {/* Trust badge */}
              {agency.verificationStatus === 'verified' && (
                <div className="bg-verified-green/5 border border-verified-green/20 rounded-xl p-4 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-verified-green shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-on-surface">Agencia verificada</p>
                    <p className="text-xs text-text-muted mt-0.5 leading-relaxed">
                      Ha pasado nuestros controles de identidad y calidad de servicio.
                    </p>
                  </div>
                </div>
              )}

              {/* What's included summary */}
              {deliverables.length > 0 && (
                <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5">
                  <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-3">Incluye</h3>
                  <ul className="space-y-2">
                    {deliverables.slice(0, 5).map((d, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-on-surface">
                        <CheckCircle className="w-3.5 h-3.5 text-verified-green shrink-0 mt-0.5" />
                        {d}
                      </li>
                    ))}
                    {deliverables.length > 5 && (
                      <li className="text-xs text-text-muted pl-5">
                        +{deliverables.length - 5} entregables más
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function ServiceDetailSkeleton() {
  return (
    <div className="min-h-screen bg-surface">
      <div className="bg-surface-container-lowest border-b border-border-subtle h-10" />
      <div className="max-w-5xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-4">
          {[200, 120, 180, 140].map((h, i) => (
            <div key={i} className="bg-surface-container-lowest rounded-xl border border-border-subtle animate-pulse" style={{ height: h }} />
          ))}
        </div>
        <div className="w-full lg:w-80 space-y-4">
          {[220, 140, 80].map((h, i) => (
            <div key={i} className="bg-surface-container-lowest rounded-xl border border-border-subtle animate-pulse" style={{ height: h }} />
          ))}
        </div>
      </div>
    </div>
  );
}
