import { useState, useEffect } from 'react';
import { useAuth, API_URL } from '../../../context/AuthContext';
import { ShoppingBag, Loader2, RefreshCw, XCircle, CheckCircle } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  amountTotal: number;
  currency: string;
  createdAt: string;
  partner: { name: string; email: string };
  orderLines: {
    id: string;
    agencyProfile: { agencyName: string };
    servicePackage: { title: string };
    quantity: number;
    priceSubtotal: number;
    status: string;
  }[];
}

export function AdminOrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [updating, setUpdating] = useState<string | null>(null);

  const fetchOrders = () => {
    if (!token) return;
    setLoading(true);
    const query = filter ? `?status=${filter}` : '';
    fetch(`${API_URL}/admin/orders${query}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setOrders(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, [token, filter]);

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    if (!token) return;
    if (!confirm(`¿Estás seguro de cambiar el estado de la orden a ${newStatus}?`)) return;
    
    setUpdating(orderId);
    try {
      const res = await fetch(`${API_URL}/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) fetchOrders();
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid': return <Badge variant="success">Pagada</Badge>;
      case 'pending_payment': return <Badge variant="warning">Pendiente</Badge>;
      case 'completed': return <Badge variant="success">Completada</Badge>;
      case 'cancelled': return <Badge variant="error">Cancelada</Badge>;
      case 'refunded': return <Badge variant="error">Reembolsada</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-on-surface">Gestión de Órdenes</h1>
          <p className="text-text-muted mt-1">Supervisa y administra todas las transacciones del marketplace.</p>
        </div>
        <button onClick={fetchOrders} className="flex items-center gap-2 px-4 py-2 bg-surface-container rounded-lg text-sm font-medium hover:bg-surface-container-high transition-colors">
          <RefreshCw className="w-4 h-4" /> Actualizar
        </button>
      </div>

      <div className="flex gap-2 border-b border-border-subtle pb-4 overflow-x-auto">
        {['', 'pending_payment', 'paid', 'completed', 'cancelled', 'refunded'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              filter === status 
                ? 'bg-primary text-on-primary' 
                : 'bg-surface-container text-text-muted hover:bg-surface-container-high hover:text-on-surface'
            }`}
          >
            {status === '' ? 'Todas' : status}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12 bg-surface-container-lowest border border-border-subtle rounded-xl">
          <ShoppingBag className="w-12 h-12 text-text-muted/30 mx-auto mb-3" />
          <p className="text-text-muted font-medium">No se encontraron órdenes</p>
        </div>
      ) : (
        <div className="bg-surface-container-lowest border border-border-subtle rounded-xl overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-container border-b border-border-subtle text-text-muted">
              <tr>
                <th className="px-6 py-3 font-medium">Orden</th>
                <th className="px-6 py-3 font-medium">Cliente</th>
                <th className="px-6 py-3 font-medium">Servicios</th>
                <th className="px-6 py-3 font-medium">Total</th>
                <th className="px-6 py-3 font-medium">Estado</th>
                <th className="px-6 py-3 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-surface-container/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-on-surface">{order.orderNumber}</p>
                    <p className="text-xs text-text-muted">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-on-surface">{order.partner.name}</p>
                    <p className="text-xs text-text-muted">{order.partner.email}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      {order.orderLines.map(line => (
                        <p key={line.id} className="text-xs text-on-surface">
                          <span className="font-semibold">{line.quantity}x</span> {line.servicePackage?.title || 'Servicio eliminado'} 
                          <span className="text-text-muted"> ({line.agencyProfile?.agencyName || 'Agencia'})</span>
                        </p>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-bold text-on-surface">
                    ${Number(order.amountTotal).toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(order.status)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      {order.status !== 'cancelled' && order.status !== 'refunded' && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'cancelled')}
                          disabled={updating === order.id}
                          className="p-1.5 text-text-muted hover:text-error hover:bg-error/10 rounded-lg transition-colors"
                          title="Cancelar orden"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}
                      {order.status === 'paid' && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'refunded')}
                          disabled={updating === order.id}
                          className="text-xs font-medium text-error bg-error/10 px-2 py-1 rounded hover:bg-error/20"
                        >
                          Reembolsar
                        </button>
                      )}
                      {order.status === 'pending_payment' && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'paid')}
                          disabled={updating === order.id}
                          className="p-1.5 text-text-muted hover:text-verified-green hover:bg-verified-green/10 rounded-lg transition-colors"
                          title="Marcar como pagada"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
