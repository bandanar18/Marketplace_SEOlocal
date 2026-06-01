import { useState, useEffect } from 'react';
import { useAuth, API_URL } from '../../../context/AuthContext';
import { Building2, Store, MapPin, Save, Loader2, CheckCircle2 } from 'lucide-react';

export function AgencySettingsPage() {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'storefront' | 'gbp'>('profile');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Profile data
  const [profile, setProfile] = useState({
    agencyName: '',
    agencyDescription: '',
    serviceAreaMode: 'local',
  });

  // Storefront data
  const [storefront, setStorefront] = useState({
    publicTitle: '',
    shortDescription: '',
    longDescription: '',
    seoTitle: '',
    seoDescription: '',
  });

  // GBP data
  const [gbp, setGbp] = useState({
    businessName: '',
    primaryPhone: '',
    websiteUrl: '',
    addressLine1: '',
    city: '',
    state: '',
    country: 'US',
  });

  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/agency-dashboard/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setProfile({
          agencyName: data.agencyName || '',
          agencyDescription: data.agencyDescription || '',
          serviceAreaMode: data.serviceAreaMode || 'local',
        });
        if (data.storefront) {
          setStorefront({
            publicTitle: data.storefront.publicTitle || '',
            shortDescription: data.storefront.shortDescription || '',
            longDescription: data.storefront.longDescription || '',
            seoTitle: data.storefront.seoTitle || '',
            seoDescription: data.storefront.seoDescription || '',
          });
        }
        if (data.gbpProfile) {
          setGbp({
            businessName: data.gbpProfile.businessName || '',
            primaryPhone: data.gbpProfile.primaryPhone || '',
            websiteUrl: data.gbpProfile.websiteUrl || '',
            addressLine1: data.gbpProfile.addressLine1 || '',
            city: data.gbpProfile.city || '',
            state: data.gbpProfile.state || '',
            country: data.gbpProfile.country || 'US',
          });
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [token]);

  const handleSave = async () => {
    if (!token) return;
    setSaving(true);
    setSuccess('');
    setError('');

    let endpoint = '';
    let bodyData = {};

    if (activeTab === 'profile') {
      endpoint = '/agency-dashboard/profile';
      bodyData = { agencyDescription: profile.agencyDescription, serviceAreaMode: profile.serviceAreaMode };
    } else if (activeTab === 'storefront') {
      endpoint = '/agency-dashboard/storefront';
      bodyData = storefront;
    } else if (activeTab === 'gbp') {
      endpoint = '/agency-dashboard/gbp-profile';
      bodyData = gbp;
    }

    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(bodyData)
      });
      if (!res.ok) throw new Error('Error al guardar');
      setSuccess('Configuración actualizada correctamente');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message || 'Error al actualizar');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-center"><Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" /></div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-on-surface">Configuración de Agencia</h1>
        <p className="text-text-muted mt-1">Gestiona tu perfil público, escaparate de servicios y datos de Google Business Profile.</p>
      </div>

      {/* TABS */}
      <div className="flex border-b border-border-subtle gap-6">
        <button
          onClick={() => setActiveTab('profile')}
          className={`pb-3 font-medium text-sm transition-colors border-b-2 flex items-center gap-2 ${
            activeTab === 'profile' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-on-surface'
          }`}
        >
          <Building2 className="w-4 h-4" /> Perfil de Agencia
        </button>
        <button
          onClick={() => setActiveTab('storefront')}
          className={`pb-3 font-medium text-sm transition-colors border-b-2 flex items-center gap-2 ${
            activeTab === 'storefront' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-on-surface'
          }`}
        >
          <Store className="w-4 h-4" /> Escaparate (Storefront)
        </button>
        <button
          onClick={() => setActiveTab('gbp')}
          className={`pb-3 font-medium text-sm transition-colors border-b-2 flex items-center gap-2 ${
            activeTab === 'gbp' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-on-surface'
          }`}
        >
          <MapPin className="w-4 h-4" /> Perfil GBP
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
              <label className="block text-sm font-medium text-on-surface mb-1">Nombre de la Agencia</label>
              <input
                type="text"
                value={profile.agencyName}
                disabled
                className="w-full bg-surface-container border border-border-subtle text-text-muted rounded-lg px-4 py-2.5 opacity-70 cursor-not-allowed"
                title="Para cambiar el nombre, contacta a soporte"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1">Descripción Interna</label>
              <textarea
                value={profile.agencyDescription}
                onChange={e => setProfile({...profile, agencyDescription: e.target.value})}
                className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40 min-h-[100px]"
                placeholder="Descripción interna o notas de la agencia..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1">Área de Servicio</label>
              <select
                value={profile.serviceAreaMode}
                onChange={e => setProfile({...profile, serviceAreaMode: e.target.value})}
                className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                <option value="local">Local (Mi ciudad y alrededores)</option>
                <option value="regional">Regional / Estatal</option>
                <option value="national">Nacional</option>
                <option value="international">Internacional / Online</option>
              </select>
            </div>
          </div>
        )}

        {/* TAB CONTENT: STOREFRONT */}
        {activeTab === 'storefront' && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1">Título Público</label>
              <input
                type="text"
                value={storefront.publicTitle}
                onChange={e => setStorefront({...storefront, publicTitle: e.target.value})}
                className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
                placeholder="Ej. SEO Masters Miami"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1">Descripción Corta</label>
              <input
                type="text"
                value={storefront.shortDescription}
                onChange={e => setStorefront({...storefront, shortDescription: e.target.value})}
                className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
                placeholder="Resumen de 1-2 líneas para tarjetas"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1">Descripción Completa</label>
              <textarea
                value={storefront.longDescription}
                onChange={e => setStorefront({...storefront, longDescription: e.target.value})}
                className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40 min-h-[120px]"
                placeholder="Descripción detallada de tu agencia, metodología, casos de éxito..."
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-border-subtle">
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1">SEO Title</label>
                <input
                  type="text"
                  value={storefront.seoTitle}
                  onChange={e => setStorefront({...storefront, seoTitle: e.target.value})}
                  className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1">SEO Description</label>
                <input
                  type="text"
                  value={storefront.seoDescription}
                  onChange={e => setStorefront({...storefront, seoDescription: e.target.value})}
                  className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB CONTENT: GBP */}
        {activeTab === 'gbp' && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1">Nombre Exacto del Negocio (GBP)</label>
              <input
                type="text"
                value={gbp.businessName}
                onChange={e => setGbp({...gbp, businessName: e.target.value})}
                className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1">Teléfono Principal</label>
                <input
                  type="text"
                  value={gbp.primaryPhone}
                  onChange={e => setGbp({...gbp, primaryPhone: e.target.value})}
                  className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1">URL del Sitio Web</label>
                <input
                  type="url"
                  value={gbp.websiteUrl}
                  onChange={e => setGbp({...gbp, websiteUrl: e.target.value})}
                  className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1">Dirección Principal</label>
              <input
                type="text"
                value={gbp.addressLine1}
                onChange={e => setGbp({...gbp, addressLine1: e.target.value})}
                className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1">Ciudad</label>
                <input
                  type="text"
                  value={gbp.city}
                  onChange={e => setGbp({...gbp, city: e.target.value})}
                  className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1">Estado / Región</label>
                <input
                  type="text"
                  value={gbp.state}
                  onChange={e => setGbp({...gbp, state: e.target.value})}
                  className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1">País</label>
                <select
                  value={gbp.country}
                  onChange={e => setGbp({...gbp, country: e.target.value})}
                  className="w-full border border-border-subtle rounded-lg px-4 py-2.5 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <option value="US">Estados Unidos</option>
                  <option value="MX">México</option>
                  <option value="CO">Colombia</option>
                  <option value="ES">España</option>
                  <option value="AR">Argentina</option>
                </select>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-primary text-on-primary px-6 py-2.5 rounded-lg font-medium hover:bg-primary-container transition-colors disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            {saving ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </div>
      </div>
    </div>
  );
}
