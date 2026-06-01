import { useState, useEffect } from 'react';
import { useAuth, API_URL } from '../../../context/AuthContext';
import { User, Lock, Save, Loader2, CheckCircle2 } from 'lucide-react';

export function ClientAccountPage() {
  const { token, user } = useAuth(); // removed login

  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Profile data
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });

  // Password data
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (user) {
      setProfile({
        name: user.name || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const handleSaveProfile = async () => {
    if (!token) return;
    setSaving(true);
    setSuccess('');
    setError('');

    try {
      const res = await fetch(`${API_URL}/auth/me`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(profile)
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Error al actualizar perfil');
      }
      
      // We wait for the json to throw error if invalid, but we don't need the updatedUser variable
      await res.json();
      
      // Update local storage and context if necessary, but just showing success is fine for now
      // The user might need to login again to see changes reflected in the token, or we update context.
      // For simplicity, we just show success.
      setSuccess('Perfil actualizado correctamente. Los cambios se reflejarán en tu próxima sesión.');
      setTimeout(() => setSuccess(''), 5000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSavePassword = async () => {
    if (!token) return;
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('Las contraseñas nuevas no coinciden');
      return;
    }
    if (passwordData.newPassword.length < 8) {
      setError('La nueva contraseña debe tener al menos 8 caracteres');
      return;
    }

    setSaving(true);
    setSuccess('');
    setError('');

    try {
      const res = await fetch(`${API_URL}/auth/me/password`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Error al actualizar contraseña');
      }
      setSuccess('Contraseña actualizada correctamente');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-on-surface">Mi Cuenta</h1>
        <p className="text-text-muted mt-1">Gestiona tu información personal y seguridad.</p>
      </div>

      {/* TABS */}
      <div className="flex border-b border-border-subtle gap-6">
        <button
          onClick={() => { setActiveTab('profile'); setError(''); setSuccess(''); }}
          className={`pb-3 font-medium text-sm transition-colors border-b-2 flex items-center gap-2 ${
            activeTab === 'profile' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-on-surface'
          }`}
        >
          <User className="w-4 h-4" /> Información Personal
        </button>
        <button
          onClick={() => { setActiveTab('password'); setError(''); setSuccess(''); }}
          className={`pb-3 font-medium text-sm transition-colors border-b-2 flex items-center gap-2 ${
            activeTab === 'password' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-on-surface'
          }`}
        >
          <Lock className="w-4 h-4" /> Seguridad
        </button>
      </div>

      <div className="bg-surface-container-lowest border border-border-subtle rounded-xl p-6">
        {success && (
          <div className="mb-6 p-4 bg-verified-green/10 border border-verified-green/20 text-verified-green rounded-lg flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" /> {success}
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 bg-error/10 border border-error/20 text-error rounded-lg">
            {error}
          </div>
        )}

        {/* TAB CONTENT: PROFILE */}
        {activeTab === 'profile' && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1">Nombre Completo</label>
              <input
                type="text"
                value={profile.name}
                onChange={e => setProfile({...profile, name: e.target.value})}
                className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1">Correo Electrónico</label>
              <input
                type="email"
                value={profile.email}
                onChange={e => setProfile({...profile, email: e.target.value})}
                className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div className="pt-4 flex justify-end">
              <button
                onClick={handleSaveProfile}
                disabled={saving || !profile.name || !profile.email}
                className="flex items-center gap-2 bg-primary text-on-primary px-6 py-2.5 rounded-lg font-medium hover:bg-primary-container transition-colors disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                Guardar Cambios
              </button>
            </div>
          </div>
        )}

        {/* TAB CONTENT: PASSWORD */}
        {activeTab === 'password' && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1">Contraseña Actual</label>
              <input
                type="password"
                value={passwordData.currentPassword}
                onChange={e => setPasswordData({...passwordData, currentPassword: e.target.value})}
                className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1">Nueva Contraseña</label>
              <input
                type="password"
                value={passwordData.newPassword}
                onChange={e => setPasswordData({...passwordData, newPassword: e.target.value})}
                className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1">Confirmar Nueva Contraseña</label>
              <input
                type="password"
                value={passwordData.confirmPassword}
                onChange={e => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div className="pt-4 flex justify-end">
              <button
                onClick={handleSavePassword}
                disabled={saving || !passwordData.currentPassword || !passwordData.newPassword}
                className="flex items-center gap-2 bg-primary text-on-primary px-6 py-2.5 rounded-lg font-medium hover:bg-primary-container transition-colors disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                Actualizar Contraseña
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
