import { Link } from 'react-router-dom';
import { UserCircle, Building2, MapPin } from 'lucide-react';

export function RegisterPage() {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-10">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <MapPin className="w-5 h-5 text-on-primary" />
            </div>
            <span className="text-xl font-bold text-on-surface">SEO Local <span className="text-primary">Market</span></span>
          </Link>
          <h1 className="text-2xl font-bold text-on-surface">Crear cuenta</h1>
          <p className="mt-1.5 text-text-muted text-sm">¿Cómo quieres usar el marketplace?</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/registro/cliente"
            className="bg-surface-container-lowest rounded-2xl border-2 border-border-subtle hover:border-primary p-6 text-center group transition-all hover:shadow-sm"
          >
            <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/10 transition-colors">
              <UserCircle className="w-7 h-7 text-primary" />
            </div>
            <h2 className="font-bold text-on-surface text-lg">Soy Cliente</h2>
            <p className="mt-2 text-sm text-text-muted">
              Quiero contratar servicios SEO Local para mi negocio
            </p>
            <div className="mt-4 text-xs text-primary font-semibold">Registro gratuito →</div>
          </Link>

          <Link
            to="/registro/agencia"
            className="bg-surface-container-lowest rounded-2xl border-2 border-border-subtle hover:border-verified-green p-6 text-center group transition-all hover:shadow-sm"
          >
            <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center mx-auto mb-4 group-hover:bg-verified-green/10 transition-colors">
              <Building2 className="w-7 h-7 text-verified-green" />
            </div>
            <h2 className="font-bold text-on-surface text-lg">Soy Agencia</h2>
            <p className="mt-2 text-sm text-text-muted">
              Ofrezco servicios SEO Local y quiero venderlos en el marketplace
            </p>
            <div className="mt-4 text-xs text-verified-green font-semibold">Registrar agencia →</div>
          </Link>
        </div>

        <p className="text-center text-sm text-text-muted mt-6">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="text-primary font-medium hover:underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
