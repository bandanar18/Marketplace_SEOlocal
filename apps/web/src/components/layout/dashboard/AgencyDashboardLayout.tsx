import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingBag, Settings,
  LogOut, MapPin, Star, Building2, DollarSign,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

const navLinks = [
  { to: '/dashboard/agency',          label: 'Resumen',    icon: LayoutDashboard, end: true },
  { to: '/dashboard/agency/services', label: 'Servicios',  icon: Package },
  { to: '/dashboard/agency/orders',   label: 'Pedidos',    icon: ShoppingBag },
  { to: '/dashboard/agency/leads',    label: 'Prospectos', icon: Building2 },
  { to: '/dashboard/agency/reviews',  label: 'Reseñas',    icon: Star },
  { to: '/dashboard/agency/finance',  label: 'Finanzas',   icon: DollarSign },
  { to: '/dashboard/agency/settings', label: 'Config.',    icon: Settings },
];

export function AgencyDashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/'); };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary/10 text-primary'
        : 'text-text-muted hover:bg-surface-container hover:text-on-surface'
    }`;

  return (
    <div className="min-h-screen bg-surface">
      {/* ── Top header ───────────────────────────────────────────── */}
      <header className="bg-surface-container-lowest border-b border-border-subtle sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <NavLink to="/" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
              <MapPin className="w-3.5 h-3.5 text-on-primary" />
            </div>
            <span className="font-bold text-on-surface">SEO Local <span className="text-primary">Market</span></span>
          </NavLink>
          <div className="flex items-center gap-3">
            <span className="text-sm text-text-muted hidden sm:block">{user?.name}</span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-verified-green/10 text-verified-green">
              Agencia
            </span>
            <button onClick={handleLogout} className="text-text-muted hover:text-primary transition-colors p-1">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* ── Body ─────────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 py-6 flex gap-6 pb-24 md:pb-6">
        {/* Desktop sidebar */}
        <aside className="w-52 shrink-0 hidden md:block">
          <nav className="space-y-0.5 sticky top-20">
            {navLinks.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={linkClass}>
                <Icon className="w-4 h-4" />
                {label === 'Config.' ? 'Configuración' : label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>

      {/* ── Mobile bottom nav ────────────────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface-container-lowest border-t border-border-subtle">
        <div className="flex items-stretch justify-around">
          {navLinks.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-2 py-2.5 flex-1 transition-colors ${
                  isActive ? 'text-primary' : 'text-text-muted'
                }`
              }>
              <Icon className="w-5 h-5" />
              <span className="text-[10px] leading-tight font-medium">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
