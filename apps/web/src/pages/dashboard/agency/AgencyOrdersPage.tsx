import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowRight, Package } from 'lucide-react';
import { useAuth, API_URL } from '../../../context/AuthContext';

interface OrderLine {
  id: string; productName: string; priceUnit: string; status: string; createdAt: string;
  order: { orderNumber: string; partner: { name: string; email: string } };
  clientBusiness?: { name: string; city?: string };
  servicePackage?: { template: { category: { name: string } } };
}

const STATUS: Record<string, { label: string; class: string }> = {
  draft:        { label: 'Nuevo',        class: 'bg-surface-container text-text-muted' },
  assigned:     { label: 'Asignado',     class: 'bg-tertiary/10 text-tertiary' },
  in_progress:  { label: 'En progreso',  class: 'bg-rating-gold/10 text-rating-gold' },
  delivered:    { label: 'Entregado',    class: 'bg-verified-green/10 text-verified-green' },
  completed:    { label: 'Completado',   class: 'bg-verified-green/10 text-verified-green' },
};

export function AgencyOrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<OrderLine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/agency-dashboard/orders`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-on-surface">Pedidos Recibidos</h1>

      {loading ? (
        <div className="text-center text-text-muted py-8">Cargando...</div>
      ) : orders.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-12 text-center">
          <ShoppingBag className="w-12 h-12 text-outline-variant mx-auto mb-3" />
          <p className="text-text-muted font-medium">Aún no tienes pedidos</p>
          <p className="text-sm text-text-muted mt-1">Cuando un cliente contrate tus servicios aparecerán aquí.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map(line => {
            const s = STATUS[line.status] || STATUS.draft;
            return (
              <Link key={line.id} to={`/dashboard/agency/orders/${line.id}`}
                className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5 flex items-start justify-between gap-4 hover:border-primary/30 hover:shadow-sm transition-all group">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-xs font-mono text-text-muted">{line.order.orderNumber}</span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${s.class}`}>{s.label}</span>
                    {line.servicePackage?.template.category.name && (
                      <span className="text-xs text-text-muted">{line.servicePackage.template.category.name}</span>
                    )}
                  </div>
                  <p className="font-semibold text-on-surface group-hover:text-primary transition-colors">{line.productName}</p>
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-text-muted flex-wrap">
                    <span>Cliente: <span className="font-medium text-on-surface">{line.order.partner.name}</span></span>
                    {line.clientBusiness && (
                      <span className="flex items-center gap-1">
                        <Package className="w-3 h-3" />{line.clientBusiness.name}
                        {line.clientBusiness.city && ` · ${line.clientBusiness.city}`}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <p className="font-bold text-on-surface">${Number(line.priceUnit).toFixed(2)}</p>
                    <p className="text-xs text-text-muted">{new Date(line.createdAt).toLocaleDateString('es-US')}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
