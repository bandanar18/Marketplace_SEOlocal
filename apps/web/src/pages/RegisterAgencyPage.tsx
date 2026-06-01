import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Eye, EyeOff, MapPin, Info } from 'lucide-react';
import { useAuth, API_URL } from '../context/AuthContext';

export function RegisterAgencyPage() {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirm: '',
    agencyName: '', agencyDescription: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setAuthData } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('Las contraseñas no coinciden'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/register/agency`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name, email: form.email, phone: form.phone, password: form.password,
          agencyName: form.agencyName, agencyDescription: form.agencyDescription,
        }),
      });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message || 'Error al registrar la agencia'); }
      const data = await res.json();
      setAuthData(data.access_token, data.user);
      navigate('/dashboard/agency', { replace: true });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm text-on-surface bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors";

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <MapPin className="w-5 h-5 text-on-primary" />
            </div>
            <span className="text-xl font-bold text-on-surface">SEO Local <span className="text-primary">Market</span></span>
          </Link>
          <h1 className="text-2xl font-bold text-on-surface">Registrar Agencia</h1>
          <p className="mt-1.5 text-text-muted text-sm">Crea tu perfil y comienza a vender servicios</p>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl border border-border-subtle p-8">
          {error && (
            <div className="mb-5 flex items-center gap-2 text-sm text-error bg-error-container/40 border border-error/30 rounded-lg px-4 py-3">
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Agencia */}
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider pb-1 border-b border-border-subtle">Datos de la agencia</p>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">Nombre de la agencia</label>
              <input name="agencyName" type="text" value={form.agencyName} onChange={handleChange} required placeholder="Ej: RankBoost Agency" className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">Descripción <span className="text-text-muted font-normal">(opcional)</span></label>
              <textarea name="agencyDescription" value={form.agencyDescription} onChange={handleChange}
                rows={2} placeholder="Breve descripción de tu agencia y especialidades..."
                className="w-full border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm text-on-surface bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors resize-none" />
            </div>

            {/* Responsable */}
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider pb-1 border-b border-border-subtle pt-2">Datos del responsable</p>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">Tu nombre completo</label>
              <input name="name" type="text" value={form.name} onChange={handleChange} required placeholder="María López" className={inputClass} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1.5">Correo</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="tu@agencia.com" className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1.5">Teléfono</label>
                <input name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="+1-305-000-0000" className={inputClass} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">Contraseña</label>
              <div className="relative">
                <input name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={handleChange} required placeholder="Mínimo 8 caracteres" className={inputClass + " pr-10"} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-on-surface">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">Confirmar contraseña</label>
              <input name="confirm" type="password" value={form.confirm} onChange={handleChange} required placeholder="Repite la contraseña" className={inputClass} />
            </div>

            <div className="flex items-start gap-2.5 text-xs text-on-surface bg-surface-container rounded-lg p-3 border border-border-subtle">
              <Info className="w-4 h-4 text-tertiary shrink-0 mt-0.5" />
              <span>Tu agencia quedará en estado <strong>pendiente de verificación</strong>. Un administrador la revisará en las próximas 24-48 horas.</span>
            </div>

            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-primary text-on-primary rounded-lg py-2.5 font-semibold text-sm hover:bg-primary-container disabled:opacity-60 transition-colors">
              {loading
                ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-on-primary" />
                : <><Building2 className="w-4 h-4" />Registrar Agencia</>}
            </button>
          </form>

          <p className="text-center text-sm text-text-muted mt-4">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-primary font-medium hover:underline">Inicia sesión</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
