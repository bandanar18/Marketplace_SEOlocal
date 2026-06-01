import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag, ArrowRight, Clock, CheckCircle,
  Package, Building2, Plus, TrendingUp, Star,
} from 'lucide-react';
import { useAuth, API_URL } from '../../../context/AuthContext';

interface OrderLine {
  id: string; productName: string; status: string; priceUnit: string;
  agencyProfile: { agencyName: string };
  clientBusiness?: { name: string };
}
interface Order {
  id: string; orderNumber: string; status: string;
  amountTotal: string; createdAt: string;
  orderLines: OrderLine[];
}
interface Business { id: string; name: string; industry?: string; city?: string }

const STATUS: Record<string, { label: string; cls: string }> = {
  draft:           { label: 'Borrador',          cls: 'bg-surface-container text-text-muted' },
  pending_payment: { label: 'Pendiente de pago', cls: 'bg-rating-gold/10 text-rating-gold' },
  paid:            { label: 'Pagado',            cls: 'bg-tertiary/10 text-tertiary' },
  completed:       { label: 'Completado',        cls: 'bg-verified-green/10 text-verified-green' },
  cancelled:       { label: 'Cancelado',         cls: 'bg-error/10 text-error' },
};

const LINE_STATUS: Record<string, { label: string; cls: string }> = {
  assigned:    { label: 'Asignado',    cls: 'bg-tertiary/10 text-tertiary' },
  in_progress: { label: 'En progreso', cls: 'bg-rating-gold/10 text-rating-gold' },
  delivered:   { label: 'Entregado',   cls: 'bg-verified-green/10 text-verified-green' },
  completed:   { label: 'Completado',  cls: 'bg-verified-green/10 text-verified-green' },
};

export function ClientOverviewPage() {
  const { user, token } = useAuth();
  const [orders,     setOrders]     = useState<Order[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading,    setLoading]    = useState(true);

  const h = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (!token) return;
    Promise.all([
      fetch(`${API_URL}/orders/my-orders`,    { headers: h }).then(r => r.json()),
      fetch(`${API_URL}/client/businesses`,   { headers: h }).then(r => r.json()),
    ])
      .then(([o, b]) => {
        setOrders(Array.isArray(o) ? o : []);
        setBusinesses(Array.isArray(b) ? b : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const stats = {
    total:       orders.length,
    active:      orders.filter(o => ['paid'].includes(o.status)).length,
    completed:   orders.filter(o => o.status === 'completed').length,
  };

  // Active order lines across all orders
  const activeLines: Array<OrderLine & { orderId: string; orderNumber: string }> = orders
    .filter(o => o.status === 'paid')
    .flatMap(o => o.orderLines
      .filter(l => ['assigned', 'in_progress', 'delivered'].includes(l.status))
      .map(l => ({ ...l, orderId: o.id, orderNumber: o.orderNumber }))
    )
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-xl font-bold text-on-surface">
          Bienvenido, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-text-muted mt-0.5">
          Aquí puedes ver el estado de tus servicios SEO y negocios registrados
        </p>
      </div>

      {/* Stats */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-surface-container-lowest rounded-xl border border-border-subtle animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Pedidos totales', value: stats.total,     icon: ShoppingBag, bg: 'bg-primary/10',        text: 'text-primary' },
            { label: 'En progreso',     value: stats.active,    icon: TrendingUp,  bg: 'bg-rating-gold/10',    text: 'text-rating-gold' },
            { label: 'Completados',     value: stats.completed, icon: CheckCircle, bg: 'bg-verified-green/10', text: 'text-verified-green' },
          ].map(({ label, value, icon: Icon, bg, text }) => (
            <div key={label} className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${bg} shrink-0`}>
                <Icon className={`w-5 h-5 ${text}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-on-surface">{value}</p>
                <p className="text-xs text-text-muted">{label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Active services in progress */}
      {!loading && activeLines.length > 0 && (
        <div className="bg-surface-container-lowest rounded-xl border border-border-subtle overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border-subtle">
            <h2 className="font-semibold text-on-surface flex items-center gap-2">
              <Clock className="w-4 h-4 text-rating-gold" />
              Servicios en curso
            </h2>
            <Link to="/dashboard/client/orders" className="text-xs text-primary hover:underline flex items-center gap-1">
              Ver todos <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-border-subtle">
            {activeLines.map(line => {
              const ls = LINE_STATUS[line.status] || LINE_STATUS.assigned;
              return (
                <Link key={line.id} to={`/dashboard/client/orders/${line.orderId}`}
                  className="flex items-center justify-between px-5 py-3.5 hover:bg-surface-container transition-colors group">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-on-surface group-hover:text-primary transition-colors truncate">
                      {line.productName}
                    </p>
                    <p className="text-xs text-text-muted mt-0.5">
                      {line.agencyProfile.agencyName}
                      {line.clientBusiness && ` · ${line.clientBusiness.name}`}
                    </p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ml-3 ${ls.cls}`}>
                    {ls.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Registered businesses */}
      <div className="bg-surface-container-lowest rounded-xl border border-border-subtle overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-subtle">
          <h2 className="font-semibold text-on-surface flex items-center gap-2">
            <Building2 className="w-4 h-4 text-primary" />
            Mis Negocios
          </h2>
          <Link to="/dashboard/client/businesses" className="text-xs text-primary hover:underline flex items-center gap-1">
            Gestionar <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {loading ? (
          <div className="p-6 text-center text-sm text-text-muted">Cargando...</div>
        ) : businesses.length === 0 ? (
          <div className="p-6 text-center">
            <Building2 className="w-8 h-8 text-outline-variant mx-auto mb-2" />
            <p className="text-sm text-text-muted">Aún no tienes negocios registrados</p>
            <p className="text-xs text-text-muted mt-1">Registra tu negocio para asociarlo a los servicios SEO que contrates.</p>
            <Link to="/dashboard/client/businesses"
              className="mt-3 inline-flex items-center gap-1.5 bg-primary text-on-primary text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary-container transition-colors">
              <Plus className="w-4 h-4" /> Registrar negocio
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border-subtle">
            {businesses.slice(0, 3).map(b => (
              <div key={b.id} className="flex items-center gap-3 px-5 py-3.5">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                  {b.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-on-surface truncate">{b.name}</p>
                  <p className="text-xs text-text-muted">
                    {[b.industry, b.city].filter(Boolean).join(' · ') || 'Sin datos adicionales'}
                  </p>
                </div>
              </div>
            ))}
            {businesses.length > 3 && (
              <Link to="/dashboard/client/businesses"
                className="block px-5 py-3 text-center text-xs text-primary hover:bg-surface-container transition-colors">
                Ver todos los negocios ({businesses.length}) →
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Recent orders */}
      <div className="bg-surface-container-lowest rounded-xl border border-border-subtle overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-subtle">
          <h2 className="font-semibold text-on-surface flex items-center gap-2">
            <Package className="w-4 h-4 text-primary" />
            Pedidos recientes
          </h2>
          <Link to="/dashboard/client/orders" className="text-xs text-primary hover:underline flex items-center gap-1">
            Ver todos <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {loading ? (
          <div className="p-6 text-center text-sm text-text-muted">Cargando...</div>
        ) : orders.length === 0 ? (
          <div className="p-6 text-center">
            <ShoppingBag className="w-8 h-8 text-outline-variant mx-auto mb-2" />
            <p className="text-sm text-text-muted">Aún no tienes pedidos</p>
            <Link to="/servicios"
              className="mt-3 inline-flex items-center gap-1.5 bg-primary text-on-primary text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary-container transition-colors">
              <Star className="w-4 h-4" /> Explorar servicios
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border-subtle">
            {orders.slice(0, 5).map(order => {
              const s = STATUS[order.status] || { label: order.status, cls: 'bg-surface-container text-text-muted' };
              return (
                <Link key={order.id} to={`/dashboard/client/orders/${order.id}`}
                  className="flex items-center justify-between px-5 py-3.5 hover:bg-surface-container transition-colors group">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-on-surface group-hover:text-primary transition-colors">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-text-muted mt-0.5 truncate">
                      {order.orderLines?.[0]?.productName ?? 'Servicio SEO'}
                      {order.orderLines?.length > 1 && ` +${order.orderLines.length - 1} más`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0 ml-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${s.cls}`}>{s.label}</span>
                    <span className="text-sm font-semibold text-on-surface">${Number(order.amountTotal).toFixed(2)}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-text-muted group-hover:text-primary transition-colors" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* CTA */}
      <div className="bg-primary rounded-xl p-5 text-on-primary">
        <h3 className="font-bold text-lg">¿Necesitas mejorar tu presencia local?</h3>
        <p className="text-on-primary/80 text-sm mt-1">
          Explora agencias verificadas y servicios SEO Local disponibles.
        </p>
        <Link to="/servicios"
          className="mt-3 inline-flex items-center gap-2 bg-on-primary text-primary text-sm font-semibold px-4 py-2 rounded-lg hover:bg-on-primary/90 transition-colors">
          Explorar Marketplace <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
