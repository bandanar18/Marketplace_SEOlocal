import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package, ShoppingBag, Star, CheckCircle, Clock,
  AlertCircle, ArrowRight, Zap, TrendingUp,
} from 'lucide-react';
import { useAuth, API_URL } from '../../../context/AuthContext';

interface Stats {
  totalServices: number;
  totalOrders: number;
  pendingOrders: number;
  assignedOrders: number;
  inProgressOrders: number;
  reviews: number;
  ratingAverage: string | number;
  verificationStatus: string;
}

interface OrderLine {
  id: string;
  productName: string;
  status: string;
  createdAt: string;
  order: { orderNumber: string; partner: { name: string } };
  clientBusiness?: { name: string };
}

const VERIFY: Record<string, { label: string; cls: string; icon: React.ElementType }> = {
  pending:  { label: 'Verificación pendiente — un administrador revisará tu perfil en 24–48h', cls: 'bg-rating-gold/10 text-rating-gold border-rating-gold/30',           icon: Clock },
  verified: { label: 'Agencia verificada',  cls: 'bg-verified-green/10 text-verified-green border-verified-green/30', icon: CheckCircle },
  rejected: { label: 'Verificación rechazada — contacta con soporte', cls: 'bg-error/10 text-error border-error/30', icon: AlertCircle },
};

export function AgencyOverviewPage() {
  const { user, token } = useAuth();
  const [stats,   setStats]   = useState<Stats | null>(null);
  const [pending, setPending] = useState<OrderLine[]>([]);
  const [loading, setLoading] = useState(true);

  const h = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (!token) return;
    Promise.all([
      fetch(`${API_URL}/agency-dashboard/stats`, { headers: h }).then(r => r.json()),
      fetch(`${API_URL}/agency-dashboard/orders?status=assigned`, { headers: h }).then(r => r.json()),
    ])
      .then(([s, o]) => {
        setStats(s);
        setPending(Array.isArray(o) ? o.slice(0, 5) : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const badge = stats ? (VERIFY[stats.verificationStatus] ?? VERIFY.pending) : null;

  const statCards = stats ? [
    { label: 'Servicios activos', value: stats.totalServices,   icon: Package,   bg: 'bg-verified-green/10', text: 'text-verified-green' },
    { label: 'Pedidos totales',   value: stats.totalOrders,     icon: ShoppingBag, bg: 'bg-tertiary/10',     text: 'text-tertiary' },
    { label: 'En progreso',       value: stats.inProgressOrders ?? 0, icon: TrendingUp, bg: 'bg-primary/10', text: 'text-primary' },
    { label: 'Reseñas',           value: `${stats.reviews} (${Number(stats.ratingAverage).toFixed(1)}★)`, icon: Star, bg: 'bg-rating-gold/10', text: 'text-rating-gold' },
  ] : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-on-surface">Panel de Agencia</h1>
        <p className="text-sm text-text-muted mt-0.5">Gestiona tu perfil, servicios y pedidos</p>
      </div>

      {/* Verification badge */}
      {badge && stats && (
        <div className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium ${badge.cls}`}>
          <badge.icon className="w-4 h-4 shrink-0" />
          {badge.label}
        </div>
      )}

      {/* ── Pending actions ───────────────────────────────────── */}
      {!loading && pending.length > 0 && (
        <div className="bg-surface-container-lowest rounded-xl border border-primary/20 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border-subtle flex items-center gap-2 bg-primary/5">
            <Zap className="w-4 h-4 text-primary shrink-0" />
            <h2 className="font-semibold text-primary text-sm">
              {pending.length} pedido{pending.length !== 1 ? 's' : ''} esperando tu respuesta
            </h2>
          </div>
          <div className="divide-y divide-border-subtle">
            {pending.map(line => (
              <Link key={line.id} to={`/dashboard/agency/orders/${line.id}`}
                className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-surface-container transition-colors group">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-on-surface group-hover:text-primary transition-colors truncate">
                    {line.productName}
                  </p>
                  <p className="text-xs text-text-muted mt-0.5">
                    {line.order.partner.name}
                    {line.clientBusiness && ` · ${line.clientBusiness.name}`}
                    {' · '}{line.order.orderNumber}
                  </p>
                </div>
                <span className="flex items-center gap-1 text-xs font-medium text-primary shrink-0">
                  Aceptar <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            ))}
          </div>
          {(stats?.assignedOrders ?? 0) > 5 && (
            <Link to="/dashboard/agency/orders"
              className="block px-5 py-3 text-center text-xs text-primary hover:bg-surface-container transition-colors border-t border-border-subtle">
              Ver todos los pedidos asignados →
            </Link>
          )}
        </div>
      )}

      {/* ── Stats ─────────────────────────────────────────────── */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-surface-container-lowest rounded-xl border border-border-subtle h-24 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {statCards.map(({ label, value, icon: Icon, bg, text }) => (
            <div key={label} className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${bg} mb-3`}>
                <Icon className={`w-4 h-4 ${text}`} />
              </div>
              <p className="text-xl font-bold text-on-surface">{value}</p>
              <p className="text-xs text-text-muted mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* ── Quick links ───────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5 flex flex-col gap-3">
          <h3 className="font-semibold text-on-surface flex items-center gap-2">
            <Package className="w-4 h-4 text-primary" /> Gestiona tus servicios
          </h3>
          <p className="text-sm text-text-muted flex-1">Crea, edita y administra los paquetes de servicios que ofreces.</p>
          <Link to="/dashboard/agency/services"
            className="flex items-center gap-1 text-sm text-primary font-medium hover:underline w-fit">
            Ir a servicios <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5 flex flex-col gap-3">
          <h3 className="font-semibold text-on-surface flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-primary" /> Pedidos recibidos
          </h3>
          <p className="text-sm text-text-muted flex-1">Revisa los pedidos que han hecho clientes de tus servicios.</p>
          <Link to="/dashboard/agency/orders"
            className="flex items-center gap-1 text-sm text-primary font-medium hover:underline w-fit">
            Ver pedidos <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* ── Public profile CTA ─────────────────────────────────── */}
      {user?.agencySlug && (
        <div className="bg-primary rounded-xl p-5 text-on-primary">
          <h3 className="font-bold">Tu perfil público está activo</h3>
          <p className="text-on-primary/80 text-sm mt-1">
            Los clientes pueden encontrarte en el marketplace.
          </p>
          <Link to={`/agencias/${user.agencySlug}`}
            className="mt-3 inline-flex items-center gap-2 bg-on-primary text-primary text-sm font-semibold px-4 py-2 rounded-lg hover:bg-on-primary/90 transition-colors">
            Ver mi perfil público <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
