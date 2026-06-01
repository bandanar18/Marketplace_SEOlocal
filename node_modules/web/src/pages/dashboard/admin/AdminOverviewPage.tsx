import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Users, ShoppingBag, ClipboardList, Star, ArrowRight } from 'lucide-react';
import { useAuth, API_URL } from '../../../context/AuthContext';

interface Stats {
  totalAgencies: number;
  pendingAgencies: number;
  totalClients: number;
  totalOrders: number;
  totalLeads: number;
  pendingReviews: number;
}

export function AdminOverviewPage() {
  const { token } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(setStats)
      .catch(() => {});
  }, [token]);

  const cards = stats ? [
    { label: 'Agencias totales',   value: stats.totalAgencies,  sub: `${stats.pendingAgencies} pendientes`, icon: Building2,    bg: 'bg-verified-green/10', text: 'text-verified-green', link: '/dashboard/admin/agencies' },
    { label: 'Clientes',           value: stats.totalClients,   sub: 'Usuarios activos',                     icon: Users,        bg: 'bg-tertiary/10',       text: 'text-tertiary',       link: null },
    { label: 'Pedidos totales',    value: stats.totalOrders,    sub: 'En el marketplace',                    icon: ShoppingBag,  bg: 'bg-primary/10',        text: 'text-primary',        link: null },
    { label: 'Audit Leads',        value: stats.totalLeads,     sub: 'Formularios recibidos',                icon: ClipboardList,bg: 'bg-rating-gold/10',    text: 'text-rating-gold',   link: '/dashboard/admin/leads' },
    { label: 'Reseñas pendientes', value: stats.pendingReviews, sub: 'Esperan moderación',                   icon: Star,         bg: 'bg-error/10',          text: 'text-error',          link: '/dashboard/admin/reviews' },
  ] : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-on-surface">Panel de Administración</h1>
        <p className="text-sm text-text-muted mt-0.5">Gestiona agencias, reseñas y leads del marketplace</p>
      </div>

      {!stats ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[...Array(5)].map((_, i) => <div key={i} className="bg-surface-container-lowest rounded-xl border border-border-subtle h-28 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {cards.map(({ label, value, sub, icon: Icon, bg, text, link }) => (
            <div key={label} className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${bg} mb-3`}>
                <Icon className={`w-4 h-4 ${text}`} />
              </div>
              <p className="text-2xl font-bold text-on-surface">{value}</p>
              <p className="text-xs font-medium text-on-surface mt-0.5">{label}</p>
              <p className="text-xs text-text-muted">{sub}</p>
              {link && (
                <Link to={link} className="mt-2 flex items-center gap-1 text-xs text-primary hover:underline">
                  Ver detalle <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { title: 'Verificar Agencias', desc: 'Aprueba o rechaza agencias que esperan verificación.', icon: Building2, link: '/dashboard/admin/agencies', text: 'text-verified-green' },
          { title: 'Moderar Reseñas',   desc: 'Revisa y aprueba las reseñas enviadas por clientes.',  icon: Star,       link: '/dashboard/admin/reviews',  text: 'text-primary' },
          { title: 'Gestionar Leads',   desc: 'Administra las solicitudes de auditoría SEO gratuita.', icon: ClipboardList, link: '/dashboard/admin/leads', text: 'text-rating-gold' },
        ].map(({ title, desc, icon: Icon, link, text }) => (
          <Link key={title} to={link}
            className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5 hover:border-primary/40 hover:shadow-sm transition-all group">
            <Icon className={`w-5 h-5 ${text} mb-3`} />
            <h3 className="font-semibold text-on-surface group-hover:text-primary transition-colors">{title}</h3>
            <p className="text-xs text-text-muted mt-1">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
