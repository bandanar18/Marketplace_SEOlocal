import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Building2, MapPin, Phone, Globe, Link as LinkIcon } from 'lucide-react';
import { useAuth, API_URL } from '../../../context/AuthContext';

interface Business {
  id: string; name: string; industry?: string; city?: string; state?: string;
  address?: string; phone?: string; website?: string; gbpUrl?: string;
}

const inputClass = "w-full border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm bg-surface-container-lowest text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors";

const INDUSTRIES = [
  'Abogados', 'Médicos', 'Dentistas', 'Restaurantes', 'Contratistas',
  'Salones de Belleza', 'Tienda Retail', 'Gimnasio', 'Farmacia', 'Otro',
];

export function ClientBusinessesPage() {
  const { token } = useAuth();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  function emptyForm() {
    return { name: '', industry: '', city: '', state: '', address: '', phone: '', website: '', gbpUrl: '' };
  }

  const load = async () => {
    setLoading(true);
    const data = await fetch(`${API_URL}/client/businesses`, { headers }).then(r => r.json());
    setBusinesses(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { if (token) load(); }, [token]);

  const resetForm = () => { setForm(emptyForm()); setEditId(null); setShowForm(false); };

  const handleEdit = (b: Business) => {
    setForm({ name: b.name, industry: b.industry || '', city: b.city || '', state: b.state || '',
      address: b.address || '', phone: b.phone || '', website: b.website || '', gbpUrl: b.gbpUrl || '' });
    setEditId(b.id); setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este negocio?')) return;
    await fetch(`${API_URL}/client/businesses/${id}`, { method: 'DELETE', headers });
    load();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    const body = Object.fromEntries(Object.entries(form).filter(([, v]) => v !== ''));
    const url = editId ? `${API_URL}/client/businesses/${editId}` : `${API_URL}/client/businesses`;
    await fetch(url, { method: editId ? 'PATCH' : 'POST', headers, body: JSON.stringify(body) });
    resetForm(); load(); setSaving(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-on-surface">Mis Negocios</h1>
          <p className="text-sm text-text-muted mt-0.5">Registra los negocios para los que contratas servicios SEO</p>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 bg-primary text-on-primary text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary-container transition-colors">
          <Plus className="w-4 h-4" /> Nuevo negocio
        </button>
      </div>

      {showForm && (
        <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-6">
          <h2 className="font-semibold text-on-surface mb-4">{editId ? 'Editar negocio' : 'Registrar negocio'}</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-text-muted mb-1.5">Nombre del negocio *</label>
                <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  required placeholder="Ej: Clínica Dental Miami" className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1.5">Industria</label>
                <select value={form.industry} onChange={e => setForm(p => ({ ...p, industry: e.target.value }))}
                  className={inputClass}>
                  <option value="">Selecciona una industria</option>
                  {INDUSTRIES.map(i => <option key={i}>{i}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1.5">Teléfono</label>
                <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                  placeholder="+1 305 555 0100" className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1.5">Ciudad</label>
                <input value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))}
                  placeholder="Miami" className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1.5">Estado</label>
                <input value={form.state} onChange={e => setForm(p => ({ ...p, state: e.target.value }))}
                  placeholder="FL" className={inputClass} />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-text-muted mb-1.5">Dirección</label>
                <input value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                  placeholder="123 Main St, Suite 200" className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1.5">Sitio web</label>
                <input value={form.website} onChange={e => setForm(p => ({ ...p, website: e.target.value }))}
                  placeholder="https://minegocio.com" className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1.5">URL Google Business Profile</label>
                <input value={form.gbpUrl} onChange={e => setForm(p => ({ ...p, gbpUrl: e.target.value }))}
                  placeholder="https://g.page/..." className={inputClass} />
              </div>
            </div>
            <div className="flex gap-3 pt-1">
              <button type="submit" disabled={saving}
                className="flex items-center gap-2 bg-primary text-on-primary text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary-container disabled:opacity-60 transition-colors">
                {saving ? <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-on-primary" /> : null}
                {editId ? 'Guardar cambios' : 'Registrar negocio'}
              </button>
              <button type="button" onClick={resetForm} className="text-sm text-text-muted hover:text-on-surface px-4 py-2">
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center text-text-muted py-8">Cargando...</div>
      ) : businesses.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-12 text-center">
          <Building2 className="w-12 h-12 text-outline-variant mx-auto mb-3" />
          <p className="text-text-muted font-medium">No tienes negocios registrados</p>
          <p className="text-sm text-text-muted mt-1">Agrega tu primer negocio para asociarlo a tus servicios SEO.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {businesses.map(b => (
            <div key={b.id} className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5 flex items-start justify-between gap-4">
              <div className="flex items-start gap-4 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                  {b.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-semibold text-on-surface">{b.name}</h3>
                    {b.industry && (
                      <span className="text-xs bg-surface-container text-text-muted px-2 py-0.5 rounded-full">{b.industry}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-text-muted flex-wrap">
                    {(b.city || b.state) && (
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{[b.city, b.state].filter(Boolean).join(', ')}</span>
                    )}
                    {b.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{b.phone}</span>}
                    {b.website && (
                      <a href={b.website} target="_blank" rel="noreferrer"
                        className="flex items-center gap-1 hover:text-primary transition-colors">
                        <Globe className="w-3 h-3" />{b.website.replace(/^https?:\/\//, '')}
                      </a>
                    )}
                    {b.gbpUrl && (
                      <a href={b.gbpUrl} target="_blank" rel="noreferrer"
                        className="flex items-center gap-1 text-verified-green hover:underline">
                        <LinkIcon className="w-3 h-3" />Google Business
                      </a>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => handleEdit(b)} className="p-2 text-text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(b.id)} className="p-2 text-text-muted hover:text-error hover:bg-error/10 rounded-lg transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
