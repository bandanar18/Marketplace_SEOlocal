import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { API_URL } from '../context/AuthContext';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || 'Error al solicitar el enlace');
      }
      
      setSuccess(data.message || 'Si el correo existe, se ha enviado un enlace para restablecer tu contraseña.');
      setEmail('');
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
          Recuperar Contraseña
        </h2>
        <p className="mt-2 text-center text-sm text-text-muted">
          Ingresa tu correo electrónico y te enviaremos un enlace.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-surface-container-lowest py-8 px-4 shadow sm:rounded-2xl sm:px-10 border border-border-subtle">
          {success && (
            <div className="mb-6 rounded-lg bg-verified-green/10 p-4 flex items-start gap-3 border border-verified-green/20">
              <CheckCircle2 className="h-5 w-5 text-verified-green mt-0.5 shrink-0" />
              <div className="text-sm text-verified-green">{success}</div>
            </div>
          )}

          {error && (
            <div className="mb-6 rounded-lg bg-error/10 p-4 flex items-start gap-3 border border-error/20">
              <AlertCircle className="h-5 w-5 text-error mt-0.5 shrink-0" />
              <div className="text-sm text-error">{error}</div>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-on-surface">
                Correo electrónico
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-text-muted" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none block w-full pl-10 pr-3 py-2.5 border border-border-subtle rounded-lg shadow-sm placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 sm:text-sm bg-surface transition-colors"
                  placeholder="tu@correo.com"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading || !email}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-on-primary bg-primary hover:bg-primary-container focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-70 transition-colors"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Enviar enlace'}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <Link to="/login" className="inline-flex items-center text-sm font-medium text-primary hover:text-primary-container">
              <ArrowLeft className="mr-1 h-4 w-4" /> Volver al inicio de sesión
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
