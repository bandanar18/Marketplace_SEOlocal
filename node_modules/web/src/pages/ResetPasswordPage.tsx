import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Lock, ArrowRight, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { API_URL } from '../context/AuthContext';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  if (!token) {
    return (
      <div className="min-h-screen bg-surface flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-error mb-4" />
          <h2 className="text-2xl font-bold text-on-surface">Token Inválido</h2>
          <p className="mt-2 text-text-muted">El enlace de recuperación es inválido o ha expirado.</p>
          <div className="mt-6">
            <Link to="/forgot-password" className="text-primary hover:underline font-medium">
              Solicitar un nuevo enlace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }
    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || 'Error al restablecer la contraseña');
      }
      
      setSuccess('Tu contraseña ha sido actualizada exitosamente.');
      setTimeout(() => navigate('/login'), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-on-primary font-bold text-xl shadow-sm">
            SL
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-on-surface">
          Restablecer Contraseña
        </h2>
        <p className="mt-2 text-center text-sm text-text-muted">
          Ingresa tu nueva contraseña a continuación.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-surface-container-lowest py-8 px-4 shadow sm:rounded-2xl sm:px-10 border border-border-subtle">
          {success ? (
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-verified-green/10 mb-4">
                <CheckCircle2 className="h-6 w-6 text-verified-green" />
              </div>
              <h3 className="text-lg font-medium text-on-surface mb-2">¡Contraseña actualizada!</h3>
              <p className="text-sm text-text-muted mb-6">{success}</p>
              <Link to="/login" className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-on-primary bg-primary hover:bg-primary-container">
                Ir a iniciar sesión <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-6 rounded-lg bg-error/10 p-4 flex items-start gap-3 border border-error/20">
                  <AlertCircle className="h-5 w-5 text-error mt-0.5 shrink-0" />
                  <div className="text-sm text-error">{error}</div>
                </div>
              )}

              <form className="space-y-6" onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-on-surface">
                    Nueva contraseña
                  </label>
                  <div className="mt-1 relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-text-muted" />
                    </div>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="appearance-none block w-full pl-10 pr-3 py-2.5 border border-border-subtle rounded-lg shadow-sm placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 sm:text-sm bg-surface transition-colors"
                      placeholder="Mínimo 8 caracteres"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-on-surface">
                    Confirmar nueva contraseña
                  </label>
                  <div className="mt-1 relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-text-muted" />
                    </div>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="appearance-none block w-full pl-10 pr-3 py-2.5 border border-border-subtle rounded-lg shadow-sm placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 sm:text-sm bg-surface transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={loading || !password || !confirmPassword}
                    className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-on-primary bg-primary hover:bg-primary-container focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-70 transition-colors"
                  >
                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Restablecer contraseña'}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
