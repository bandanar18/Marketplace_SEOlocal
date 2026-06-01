import { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, Clock, FileText, ArrowUpRight } from 'lucide-react';
import { useAuth, API_URL } from '../../../context/AuthContext';

interface Transaction {
  id: string;
  orderNumber: string;
  clientName: string;
  productName: string;
  amount: number;
  status: string;
  date: string;
}

interface FinanceData {
  totalEarnings: number;
  pendingEarnings: number;
  recentTransactions: Transaction[];
}

const STATUS_BADGE: Record<string, string> = {
  assigned: 'bg-tertiary/10 text-tertiary',
  in_progress: 'bg-rating-gold/10 text-rating-gold',
  delivered: 'bg-verified-green/10 text-verified-green',
  completed: 'bg-verified-green/10 text-verified-green',
};

const STATUS_LABEL: Record<string, string> = {
  assigned: 'Pendiente de inicio',
  in_progress: 'En progreso',
  delivered: 'Completado',
  completed: 'Completado',
};

export function AgencyFinancePage() {
  const { token } = useAuth();
  const [data, setData] = useState<FinanceData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    fetch(`${API_URL}/agency-dashboard/finance`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return <div className="text-center text-text-muted py-8">Cargando datos financieros...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-on-surface">Resumen Financiero</h1>
        <p className="text-sm text-text-muted mt-0.5">Controla tus ingresos y el dinero pendiente por cobrar.</p>
      </div>

      {/* Tarjetas de Resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-verified-green/10 flex items-center justify-center text-verified-green">
              <TrendingUp className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-text-muted">Ingresos Totales</p>
          </div>
          <p className="text-3xl font-bold text-on-surface">
            ${data?.totalEarnings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-text-muted mt-2">Dinero de trabajos completados o entregados.</p>
        </div>

        <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-rating-gold/10 flex items-center justify-center text-rating-gold">
              <Clock className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-text-muted">Ingresos Pendientes</p>
          </div>
          <p className="text-3xl font-bold text-on-surface">
            ${data?.pendingEarnings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-text-muted mt-2">Dinero de trabajos en progreso o recién asignados.</p>
        </div>
      </div>

      {/* Historial de transacciones */}
      <div className="bg-surface-container-lowest rounded-xl border border-border-subtle overflow-hidden">
        <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between">
          <h2 className="font-semibold text-on-surface flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" /> Historial de Transacciones
          </h2>
        </div>

        {data?.recentTransactions.length === 0 ? (
          <div className="p-12 text-center">
            <DollarSign className="w-12 h-12 text-outline-variant mx-auto mb-3" />
            <p className="text-text-muted font-medium">No hay transacciones todavía</p>
            <p className="text-sm text-text-muted mt-1">Completa tu primer pedido para ver los ingresos aquí.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-surface-container text-text-muted text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3 font-medium">Fecha</th>
                  <th className="px-6 py-3 font-medium">Pedido</th>
                  <th className="px-6 py-3 font-medium">Cliente</th>
                  <th className="px-6 py-3 font-medium">Servicio</th>
                  <th className="px-6 py-3 font-medium">Estado</th>
                  <th className="px-6 py-3 font-medium text-right">Monto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {data?.recentTransactions.map((t) => (
                  <tr key={t.id} className="hover:bg-surface-container/30 transition-colors">
                    <td className="px-6 py-4 text-on-surface-variant">
                      {new Date(t.date).toLocaleDateString('es-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                    <td className="px-6 py-4 font-mono text-text-muted">{t.orderNumber}</td>
                    <td className="px-6 py-4 text-on-surface font-medium">{t.clientName}</td>
                    <td className="px-6 py-4 text-on-surface-variant max-w-[200px] truncate">{t.productName}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_BADGE[t.status] || 'bg-surface text-text-muted'}`}>
                        {STATUS_LABEL[t.status] || t.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 font-bold text-on-surface">
                        {(t.status === 'completed' || t.status === 'delivered') && (
                          <ArrowUpRight className="w-3 h-3 text-verified-green" />
                        )}
                        ${t.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
