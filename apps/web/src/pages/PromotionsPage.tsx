import { useState, useEffect } from 'react';
import { API_URL } from '../context/AuthContext';
import { Tag, Calendar, ArrowRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export function PromotionsPage() {
  const [promotions, setPromotions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/home/promotions`)
      .then(res => res.json())
      .then(data => setPromotions(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-surface min-h-screen">
      {/* Header */}
      <div className="bg-primary text-on-primary py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-extrabold mb-4">Promociones y Ofertas</h1>
          <p className="text-xl text-primary-container max-w-2xl">
            Aprovecha los descuentos exclusivos en servicios SEO Local para impulsar tu negocio al mejor precio.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        ) : promotions.length === 0 ? (
          <div className="text-center py-20 bg-surface-container-lowest rounded-2xl border border-border-subtle">
            <Tag className="w-16 h-16 text-text-muted mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-semibold text-on-surface mb-2">No hay promociones activas</h3>
            <p className="text-text-muted">Vuelve pronto para descubrir nuevas ofertas exclusivas.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {promotions.map(promo => (
              <div key={promo.id} className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-6 hover:shadow-lg transition-shadow relative overflow-hidden flex flex-col">
                {promo.badgeLabel && (
                  <div className="absolute top-4 right-[-30px] bg-secondary text-on-secondary text-xs font-bold px-10 py-1 rotate-45 shadow-sm">
                    {promo.badgeLabel}
                  </div>
                )}
                <div className="mb-4">
                  <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full mb-3 uppercase tracking-wide">
                    {promo.promotionType.replace('_', ' ')}
                  </span>
                  <h3 className="text-xl font-bold text-on-surface mb-2">{promo.title}</h3>
                  <p className="text-text-muted text-sm line-clamp-3">{promo.description}</p>
                </div>

                <div className="flex items-end gap-3 mb-6">
                  {promo.promoPrice && <span className="text-3xl font-extrabold text-on-surface">${promo.promoPrice}</span>}
                  {promo.originalPrice && <span className="text-lg text-text-muted line-through mb-1">${promo.originalPrice}</span>}
                  {promo.discountValue && !promo.promoPrice && <span className="text-3xl font-extrabold text-secondary">-{promo.discountValue}{promo.promotionType === 'percentage' ? '%' : '$'}</span>}
                </div>

                {promo.couponCode && (
                  <div className="bg-surface-container border border-border-subtle border-dashed p-3 rounded-lg text-center mb-6">
                    <span className="text-xs text-text-muted block mb-1">Código de Cupón:</span>
                    <span className="font-mono font-bold text-on-surface tracking-widest">{promo.couponCode}</span>
                  </div>
                )}

                <div className="flex-1"></div>

                <div className="flex items-center gap-2 text-xs text-text-muted mb-4">
                  <Calendar className="w-4 h-4" />
                  <span>Válido hasta: {new Date(promo.endDate).toLocaleDateString('es-US')}</span>
                </div>

                <Link 
                  to="/servicios"
                  className="w-full py-3 px-4 rounded-xl bg-primary text-on-primary font-medium flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors"
                >
                  Ver Servicios <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
