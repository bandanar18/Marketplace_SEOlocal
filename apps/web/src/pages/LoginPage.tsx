import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, Eye, EyeOff, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || null;

  const getRedirect = (role: string) => {
    if (from) return from;
    if (role === 'super_admin') return '/dashboard/admin';
    if (role === 'agency') return '/dashboard/agency';
    return '/dashboard/client';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      const storedUser = JSON.parse(localStorage.getItem('auth_user') || '{}');
      navigate(getRedirect(storedUser.role), { replace: true });
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary flex-col justify-between p-12">
        <Link to="/" className="flex items-center gap-2 text-on-primary">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20">
            <MapPin className="w-5 h-5 text-on-primary" />
          </div>
          <span className="text-xl font-bold">SEO Local Market</span>
        </Link>

        <div className="space-y-4">
          <h1 className="text-4xl font-bold text-on-primary leading-snug">
            El marketplace de<br />agencias SEO Local
          </h1>
          <p className="text-on-primary/80 text-lg">
            Conecta tu negocio con las mejores agencias especializadas en SEO Local y Google Business Profile.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center">
          {[
            { value: '500+', label: 'Agencias verificadas' },
            { value: '12K+', label: 'Clientes activos' },
            { value: '4.9★', label: 'Valoración media' },
          ].map(({ value, label }) => (
            <div key={label} className="bg-white/10 rounded-xl p-4">
              <p className="text-2xl font-bold text-on-primary">{value}</p>
              <p className="text-xs text-on-primary/70 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <Link to="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
              <MapPin className="w-4 h-4 text-on-primary" />
            </div>
            <span className="text-lg font-bold text-on-surface">SEO Local Market</span>
          </Link>

          <h2 className="text-2xl font-bold text-on-surface mb-1">Bienvenido de vuelta</h2>
          <p className="text-text-muted text-sm mb-8">Ingresa a tu cuenta para continuar</p>

          {error && (
            <div className="mb-5 flex items-center gap-2 text-sm text-error bg-error-container/40 border border-error/30 rounded-lg px-4 py-3">
              <span className="font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">
                Correo electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="tu@email.com"
                className="w-full border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm text-on-surface bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-sm font-medium text-on-surface">
                  Contraseña
                </label>
                <Link to="/forgot-password" className="text-sm font-medium text-primary hover:text-primary-container">
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm text-on-surface bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-on-surface transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-primary text-on-primary rounded-lg py-2.5 font-semibold text-sm hover:bg-primary-container disabled:opacity-60 transition-colors mt-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-on-primary" />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Ingresar
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-text-muted mt-5">
            ¿No tienes cuenta?{' '}
            <Link to="/registro" className="text-primary font-medium hover:underline">
              Regístrate aquí
            </Link>
          </p>

          {/* Demo credentials */}
          <div className="mt-6 p-4 bg-surface-container rounded-xl border border-border-subtle">
            <p className="text-xs font-semibold text-on-surface mb-2">Cuentas de demostración:</p>
            <div className="space-y-1 text-xs text-text-muted">
              <p><span className="font-medium text-primary">Admin:</span> admin@marketplace-seo.com / Admin@2024!</p>
              <p><span className="font-medium text-verified-green">Agencia:</span> agencia@rankboost.com / Agency@2024!</p>
              <p><span className="font-medium text-tertiary">Cliente:</span> cliente@ejemplo.com / Client@2024!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
