import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useAuth, API_URL } from '../../../context/AuthContext';

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  amountTotal: string;
  createdAt: string;
  orderLines: Array<{ productName: string; agencyProfile: { agencyName: string } }>;
}

const STATUS: Record<string, { label: string; class: string }> = {
  draft:           { label: 'Borrador',          class: 'bg-surface-container text-text-muted' },
  pending_payment: { label: 'Pendiente de pago', class: 'bg-rating-gold/10 text-rating-gold' },
  paid:            { label: 'Pagado',            class: 'bg-tertiary/10 text-tertiary' },
  completed:       { label: 'Completado',        class: 'bg-verified-green/10 text-verified-green' },
  cancelled:       { label: 'Cancelado',         class: 'bg-error/10 text-error' },
};

export function ClientOrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/orders/my-orders`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-on-surface">Mis Pedidos</h1>

      {loading ? (
        <div className="text-center text-text-muted py-8">Cargando...</div>
      ) : orders.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-12 text-center">
          <ShoppingBag className="w-12 h-12 text-outline-variant mx-auto mb-3" />
          <p className="text-text-muted font-medium">No tienes pedidos todavía</p>
          <p className="text-sm text-text-muted mt-1">Cuando contrates un servicio, aparecerá aquí.</p>
          <Link to="/servicios"
            className="mt-4 inline-block bg-primary text-on-primary text-sm font-semibold px-5 py-2 rounded-lg hover:bg-primary-container transition-colors">
            Explorar servicios
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map(order => {
            const s = STATUS[order.status] || STATUS.draft;
            return (
              <Link key={order.id} to={`/dashboard/client/orders/${order.id}`}
                className="bg-surface-container-lowest rounded-xl border border-border-subtle overflow-hidden hover:border-primary/30 hover:shadow-sm transition-all group block">
                <div className="flex items-center justify-between px-5 py-3 border-b border-border-subtle">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono font-semibold text-on-surface">{order.orderNumber}</span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${s.class}`}>{s.label}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-sm font-bold text-on-surface">${Number(order.amountTotal).toFixed(2)}</span>
                      <p className="text-xs text-text-muted">{new Date(order.createdAt).toLocaleDateString('es-US')}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
                  </div>
                </div>
                <div className="px-5 py-3 space-y-1">
                  {order.orderLines?.map((line, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <span className="text-on-surface">{line.productName}</span>
                      <span className="text-text-muted">{line.agencyProfile?.agencyName}</span>
                    </div>
                  ))}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
