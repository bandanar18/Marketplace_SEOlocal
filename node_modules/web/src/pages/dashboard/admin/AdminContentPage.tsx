import { useState, useEffect } from 'react';
import { useAuth, API_URL } from '../../../context/AuthContext';
import { MonitorPlay, MapPin, Briefcase, Loader2, Plus, Edit2, Trash2, Tag } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';

type Tab = 'banners' | 'cities' | 'industries' | 'promotions';

const inputCls = 'w-full border border-border-subtle rounded-lg px-3.5 py-2 text-sm bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40';

export function AdminContentPage() {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('banners');

  const [banners,    setBanners]    = useState<any[]>([]);
  const [cities,     setCities]     = useState<any[]>([]);
  const [industries, setIndustries] = useState<any[]>([]);
  const [promotions, setPromotions] = useState<any[]>([]);
  const [loading,    setLoading]    = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editId,   setEditId]   = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});

  const h = { Authorization: `Bearer ${token}` };

  const fetchData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [banRes, citRes, indRes, proRes] = await Promise.all([
        fetch(`${API_URL}/admin/banners`,    { headers: h }),
        fetch(`${API_URL}/admin/cities`,     { headers: h }),
        fetch(`${API_URL}/admin/industries`, { headers: h }),
        fetch(`${API_URL}/admin/promotions`, { headers: h }),
      ]);
      if (banRes.ok) setBanners(await banRes.json());
      if (citRes.ok) setCities(await citRes.json());
      if (indRes.ok) setIndustries(await indRes.json());
      if (proRes.ok) setPromotions(await proRes.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [token]);

  const endpoint = (tab: Tab) =>
    ({ banners: 'banners', cities: 'cities', industries: 'industries', promotions: 'promotions' }[tab]);

  const handleSave = async () => {
    if (!token) return;
    const ep = endpoint(activeTab);
    const url = editId ? `${API_URL}/admin/${ep}/${editId}` : `${API_URL}/admin/${ep}`;
    const payload = { ...formData };

    // Date defaults for banners
    if (activeTab === 'banners') {
      if (!payload.startDate) payload.startDate = new Date().toISOString();
      if (!payload.endDate) {
        const d = new Date(); d.setFullYear(d.getFullYear() + 1);
        payload.endDate = d.toISOString();
      }
    }
    // Date defaults for promotions
    if (activeTab === 'promotions') {
      if (!payload.startDate) payload.startDate = new Date().toISOString();
      if (!payload.endDate) {
        const d = new Date(); d.setFullYear(d.getFullYear() + 1);
        payload.endDate = d.toISOString();
      }
      if (payload.discountValue) payload.discountValue = Number(payload.discountValue);
      if (payload.promoPrice)    payload.promoPrice    = Number(payload.promoPrice);
      if (payload.originalPrice) payload.originalPrice = Number(payload.originalPrice);
    }

    const res = await fetch(url, {
      method: editId ? 'PATCH' : 'POST',
      headers: { ...h, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) { setShowForm(false); setEditId(null); setFormData({}); fetchData(); }
  };

  const handleDelete = async (id: string) => {
    if (!token || !confirm('¿Eliminar este elemento?')) return;
    await fetch(`${API_URL}/admin/${endpoint(activeTab)}/${id}`, { method: 'DELETE', headers: h });
    fetchData();
  };

  const f = (k: string, v: any) => setFormData((p: any) => ({ ...p, [k]: v }));

  const openForm = (item?: any) => {
    setEditId(item?.id ?? null);
    if (item) {
      setFormData({ ...item });
    } else {
      const defaults: Record<Tab, any> = {
        banners:    { message: '', variant: 'info', targetProfile: 'all', active: true },
        cities:     { name: '', slug: '', active: true, isFeatured: false },
        industries: { name: '', slug: '', icon: 'Briefcase', active: true, isFeatured: false },
        promotions: { title: '', promotionType: 'percentage', active: true, badgeLabel: '' },
      };
      setFormData(defaults[activeTab]);
    }
    setShowForm(true);
  };

  const tabs: { key: Tab; label: string; icon: React.ElementType }[] = [
    { key: 'banners',    label: 'Banners',     icon: MonitorPlay },
    { key: 'cities',     label: 'Ciudades',    icon: MapPin },
    { key: 'industries', label: 'Industrias',  icon: Briefcase },
    { key: 'promotions', label: 'Promociones', icon: Tag },
  ];

  const currentData = { banners, cities, industries, promotions }[activeTab];
  const newLabel    = { banners: 'Banner', cities: 'Ciudad', industries: 'Industria', promotions: 'Promoción' }[activeTab];

  if (loading && !banners.length) return (
    <div className="p-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-on-surface">Contenido</h1>
        <p className="text-text-muted mt-1">Gestiona banners, ciudades, industrias y promociones del marketplace.</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border-subtle gap-6">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button key={key}
            onClick={() => { setActiveTab(key); setShowForm(false); }}
            className={`pb-3 font-medium text-sm transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === key ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-on-surface'
            }`}>
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex justify-end">
          <button onClick={() => openForm()}
            className="flex items-center gap-2 bg-primary text-on-primary text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary-container transition-colors">
            <Plus className="w-4 h-4" /> Nuevo {newLabel}
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="bg-surface-container-lowest border border-border-subtle p-5 rounded-xl space-y-4">
            <h3 className="font-semibold text-on-surface">{editId ? 'Editar' : 'Nuevo'} {newLabel}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

              {activeTab === 'banners' && <>
                <input className={`${inputCls} md:col-span-2`} placeholder="Mensaje del banner *" value={formData.message || ''} onChange={e => f('message', e.target.value)} />
                <input className={inputCls} placeholder="URL del enlace" value={formData.linkUrl || ''} onChange={e => f('linkUrl', e.target.value)} />
                <input className={inputCls} placeholder="Texto del enlace" value={formData.linkLabel || ''} onChange={e => f('linkLabel', e.target.value)} />
                <select className={inputCls} value={formData.variant || 'info'} onChange={e => f('variant', e.target.value)}>
                  <option value="info">Info</option><option value="promo">Promo</option><option value="alert">Alerta</option><option value="launch">Lanzamiento</option>
                </select>
                <select className={inputCls} value={formData.targetProfile || 'all'} onChange={e => f('targetProfile', e.target.value)}>
                  <option value="all">Todos</option><option value="client">Solo clientes</option><option value="agency">Solo agencias</option>
                </select>
                <label className="flex items-center gap-2 text-sm col-span-full">
                  <input type="checkbox" checked={!!formData.active} onChange={e => f('active', e.target.checked)} /> Activo
                </label>
              </>}

              {(activeTab === 'cities' || activeTab === 'industries') && <>
                <input className={inputCls} placeholder="Nombre *" value={formData.name || ''} onChange={e => f('name', e.target.value)} />
                <input className={inputCls} placeholder="Slug (URL) *" value={formData.slug || ''} onChange={e => f('slug', e.target.value)} />
                {activeTab === 'industries' && (
                  <input className={inputCls} placeholder="Icono (nombre Lucide)" value={formData.icon || ''} onChange={e => f('icon', e.target.value)} />
                )}
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!formData.active} onChange={e => f('active', e.target.checked)} /> Activo</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!formData.isFeatured} onChange={e => f('isFeatured', e.target.checked)} /> Destacado</label>
              </>}

              {activeTab === 'promotions' && <>
                <input className={`${inputCls} md:col-span-2`} placeholder="Título *" value={formData.title || ''} onChange={e => f('title', e.target.value)} />
                <input className={inputCls} placeholder="Descripción" value={formData.description || ''} onChange={e => f('description', e.target.value)} />
                <input className={inputCls} placeholder="Badge (ej: -20%)" value={formData.badgeLabel || ''} onChange={e => f('badgeLabel', e.target.value)} />
                <select className={inputCls} value={formData.promotionType || 'percentage'} onChange={e => f('promotionType', e.target.value)}>
                  <option value="percentage">Porcentaje</option>
                  <option value="fixed_price">Precio fijo</option>
                  <option value="bundle">Bundle</option>
                  <option value="featured_agency">Agencia destacada</option>
                </select>
                <input className={inputCls} type="number" placeholder="% de descuento" value={formData.discountValue || ''} onChange={e => f('discountValue', e.target.value)} />
                <input className={inputCls} type="number" placeholder="Precio original" value={formData.originalPrice || ''} onChange={e => f('originalPrice', e.target.value)} />
                <input className={inputCls} type="number" placeholder="Precio promo" value={formData.promoPrice || ''} onChange={e => f('promoPrice', e.target.value)} />
                <input className={inputCls} placeholder="Código de cupón" value={formData.couponCode || ''} onChange={e => f('couponCode', e.target.value)} />
                <input className={inputCls} placeholder="Slug de categoría" value={formData.categorySlug || ''} onChange={e => f('categorySlug', e.target.value)} />
                <input className={inputCls} placeholder="Slug de ciudad" value={formData.citySlug || ''} onChange={e => f('citySlug', e.target.value)} />
                <label className="flex items-center gap-2 text-sm col-span-full"><input type="checkbox" checked={!!formData.active} onChange={e => f('active', e.target.checked)} /> Activo</label>
              </>}

            </div>
            <div className="flex justify-end gap-3 pt-1">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-text-muted hover:text-on-surface transition-colors">Cancelar</button>
              <button onClick={handleSave} className="px-4 py-2 text-sm font-semibold bg-primary text-on-primary rounded-lg hover:bg-primary-container transition-colors">Guardar</button>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-surface-container-lowest border border-border-subtle rounded-xl overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-container border-b border-border-subtle text-text-muted">
              <tr>
                <th className="px-6 py-3 font-medium">{activeTab === 'banners' ? 'Mensaje' : activeTab === 'promotions' ? 'Título' : 'Nombre'}</th>
                {activeTab === 'banners' && <th className="px-6 py-3 font-medium">Variante</th>}
                {(activeTab === 'cities' || activeTab === 'industries') && <th className="px-6 py-3 font-medium">Slug</th>}
                {activeTab === 'promotions' && <th className="px-6 py-3 font-medium">Tipo</th>}
                {activeTab === 'promotions' && <th className="px-6 py-3 font-medium">Badge</th>}
                <th className="px-6 py-3 font-medium">Estado</th>
                <th className="px-6 py-3 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {currentData.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-text-muted">Sin elementos todavía</td></tr>
              ) : currentData.map((item: any) => (
                <tr key={item.id} className="hover:bg-surface-container/50">
                  <td className="px-6 py-4 font-medium text-on-surface max-w-xs truncate">
                    {activeTab === 'banners' ? item.message : activeTab === 'promotions' ? item.title : item.name}
                  </td>
                  {activeTab === 'banners' && <td className="px-6 py-4 text-text-muted">{item.variant}</td>}
                  {(activeTab === 'cities' || activeTab === 'industries') && <td className="px-6 py-4 text-text-muted">{item.slug}</td>}
                  {activeTab === 'promotions' && <td className="px-6 py-4 text-text-muted">{item.promotionType}</td>}
                  {activeTab === 'promotions' && <td className="px-6 py-4"><span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">{item.badgeLabel || '—'}</span></td>}
                  <td className="px-6 py-4">
                    {item.active ? <Badge variant="success">Activo</Badge> : <Badge variant="outline">Inactivo</Badge>}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => openForm(item)} className="p-1.5 text-text-muted hover:text-primary transition-colors"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(item.id)} className="p-1.5 text-text-muted hover:text-error transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
