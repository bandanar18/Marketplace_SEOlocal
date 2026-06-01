import { useState, useEffect } from 'react';
import { useAuth, API_URL } from '../../../context/AuthContext';
import { FolderTree, FileText, Loader2, Plus, Edit2, Trash2 } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';

interface Category {
  id: string;
  name: string;
  description: string;
  active: boolean;
  createdAt: string;
}

interface Template {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  listPrice: number;
  active: boolean;
  category?: Category;
}

export function AdminCatalogPage() {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState<'categories' | 'templates'>('categories');
  const [categories, setCategories] = useState<Category[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [showCatForm, setShowCatForm] = useState(false);
  const [editCatId, setEditCatId] = useState<string | null>(null);
  const [catForm, setCatForm] = useState({ name: '', description: '', active: true });

  const [showTplForm, setShowTplForm] = useState(false);
  const [editTplId, setEditTplId] = useState<string | null>(null);
  const [tplForm, setTplForm] = useState({ categoryId: '', name: '', description: '', listPrice: 0, active: true });

  const fetchData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [catRes, tplRes] = await Promise.all([
        fetch(`${API_URL}/admin/categories`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_URL}/admin/templates`, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      if (catRes.ok) setCategories(await catRes.json());
      if (tplRes.ok) setTemplates(await tplRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  // Categories CRUD
  const saveCategory = async () => {
    if (!token) return;
    try {
      const url = editCatId ? `${API_URL}/admin/categories/${editCatId}` : `${API_URL}/admin/categories`;
      const method = editCatId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(catForm)
      });
      if (res.ok) {
        setShowCatForm(false);
        setEditCatId(null);
        setCatForm({ name: '', description: '', active: true });
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  const deleteCategory = async (id: string) => {
    if (!token || !confirm('¿Eliminar categoría?')) return;
    try {
      await fetch(`${API_URL}/admin/categories/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err) { console.error(err); }
  };

  // Templates CRUD
  const saveTemplate = async () => {
    if (!token) return;
    try {
      const url = editTplId ? `${API_URL}/admin/templates/${editTplId}` : `${API_URL}/admin/templates`;
      const method = editTplId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...tplForm, listPrice: Number(tplForm.listPrice) })
      });
      if (res.ok) {
        setShowTplForm(false);
        setEditTplId(null);
        setTplForm({ categoryId: '', name: '', description: '', listPrice: 0, active: true });
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  const deleteTemplate = async (id: string) => {
    if (!token || !confirm('¿Eliminar plantilla?')) return;
    try {
      await fetch(`${API_URL}/admin/templates/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err) { console.error(err); }
  };

  if (loading && categories.length === 0) return <div className="p-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-on-surface">Catálogo de Servicios</h1>
        <p className="text-text-muted mt-1">Gestiona las categorías principales y plantillas de servicios estandarizados.</p>
      </div>

      <div className="flex border-b border-border-subtle gap-6">
        <button
          onClick={() => setActiveTab('categories')}
          className={`pb-3 font-medium text-sm transition-colors border-b-2 flex items-center gap-2 ${
            activeTab === 'categories' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-on-surface'
          }`}
        >
          <FolderTree className="w-4 h-4" /> Categorías
        </button>
        <button
          onClick={() => setActiveTab('templates')}
          className={`pb-3 font-medium text-sm transition-colors border-b-2 flex items-center gap-2 ${
            activeTab === 'templates' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-on-surface'
          }`}
        >
          <FileText className="w-4 h-4" /> Plantillas de Servicio
        </button>
      </div>

      {/* CATEGORIES TAB */}
      {activeTab === 'categories' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => {
                setEditCatId(null);
                setCatForm({ name: '', description: '', active: true });
                setShowCatForm(true);
              }}
              className="flex items-center gap-2 bg-primary text-on-primary px-4 py-2 rounded-lg font-medium hover:bg-primary-container transition-colors"
            >
              <Plus className="w-4 h-4" /> Nueva Categoría
            </button>
          </div>

          {showCatForm && (
            <div className="bg-surface-container-lowest border border-border-subtle p-5 rounded-xl space-y-4">
              <h3 className="font-semibold text-on-surface">{editCatId ? 'Editar' : 'Nueva'} Categoría</h3>
              <div className="grid grid-cols-1 gap-4">
                <input
                  type="text"
                  placeholder="Nombre de la categoría"
                  value={catForm.name}
                  onChange={e => setCatForm({...catForm, name: e.target.value})}
                  className="w-full border border-border-subtle rounded-lg px-4 py-2 bg-surface"
                />
                <textarea
                  placeholder="Descripción"
                  value={catForm.description}
                  onChange={e => setCatForm({...catForm, description: e.target.value})}
                  className="w-full border border-border-subtle rounded-lg px-4 py-2 bg-surface"
                />
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={catForm.active} onChange={e => setCatForm({...catForm, active: e.target.checked})} />
                  <span className="text-sm font-medium">Categoría Activa</span>
                </label>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button onClick={() => setShowCatForm(false)} className="px-4 py-2 font-medium text-text-muted hover:bg-surface-container rounded-lg">Cancelar</button>
                <button onClick={saveCategory} className="px-4 py-2 font-medium bg-primary text-on-primary rounded-lg hover:bg-primary-container">Guardar</button>
              </div>
            </div>
          )}

          <div className="bg-surface-container-lowest border border-border-subtle rounded-xl overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-container border-b border-border-subtle text-text-muted">
                <tr>
                  <th className="px-6 py-3 font-medium">Nombre</th>
                  <th className="px-6 py-3 font-medium">Descripción</th>
                  <th className="px-6 py-3 font-medium">Estado</th>
                  <th className="px-6 py-3 font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {categories.map(cat => (
                  <tr key={cat.id} className="hover:bg-surface-container/50">
                    <td className="px-6 py-4 font-medium text-on-surface">{cat.name}</td>
                    <td className="px-6 py-4 text-text-muted">{cat.description}</td>
                    <td className="px-6 py-4">
                      {cat.active ? <Badge variant="success">Activa</Badge> : <Badge variant="outline">Inactiva</Badge>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => { setEditCatId(cat.id); setCatForm({ name: cat.name, description: cat.description || '', active: cat.active }); setShowCatForm(true); }} className="p-1.5 text-text-muted hover:text-primary"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => deleteCategory(cat.id)} className="p-1.5 text-text-muted hover:text-error"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TEMPLATES TAB */}
      {activeTab === 'templates' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => {
                setEditTplId(null);
                setTplForm({ categoryId: categories[0]?.id || '', name: '', description: '', listPrice: 0, active: true });
                setShowTplForm(true);
              }}
              className="flex items-center gap-2 bg-primary text-on-primary px-4 py-2 rounded-lg font-medium hover:bg-primary-container transition-colors"
            >
              <Plus className="w-4 h-4" /> Nueva Plantilla
            </button>
          </div>

          {showTplForm && (
            <div className="bg-surface-container-lowest border border-border-subtle p-5 rounded-xl space-y-4">
              <h3 className="font-semibold text-on-surface">{editTplId ? 'Editar' : 'Nueva'} Plantilla</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <select
                  value={tplForm.categoryId}
                  onChange={e => setTplForm({...tplForm, categoryId: e.target.value})}
                  className="w-full border border-border-subtle rounded-lg px-4 py-2 bg-surface md:col-span-2"
                >
                  <option value="">Selecciona Categoría...</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input
                  type="text"
                  placeholder="Nombre del servicio base"
                  value={tplForm.name}
                  onChange={e => setTplForm({...tplForm, name: e.target.value})}
                  className="w-full border border-border-subtle rounded-lg px-4 py-2 bg-surface"
                />
                <input
                  type="number"
                  placeholder="Precio sugerido ($)"
                  value={tplForm.listPrice || ''}
                  onChange={e => setTplForm({...tplForm, listPrice: Number(e.target.value)})}
                  className="w-full border border-border-subtle rounded-lg px-4 py-2 bg-surface"
                />
                <textarea
                  placeholder="Descripción"
                  value={tplForm.description}
                  onChange={e => setTplForm({...tplForm, description: e.target.value})}
                  className="w-full border border-border-subtle rounded-lg px-4 py-2 bg-surface md:col-span-2"
                />
                <label className="flex items-center gap-2 md:col-span-2">
                  <input type="checkbox" checked={tplForm.active} onChange={e => setTplForm({...tplForm, active: e.target.checked})} />
                  <span className="text-sm font-medium">Plantilla Activa</span>
                </label>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button onClick={() => setShowTplForm(false)} className="px-4 py-2 font-medium text-text-muted hover:bg-surface-container rounded-lg">Cancelar</button>
                <button onClick={saveTemplate} className="px-4 py-2 font-medium bg-primary text-on-primary rounded-lg hover:bg-primary-container">Guardar</button>
              </div>
            </div>
          )}

          <div className="bg-surface-container-lowest border border-border-subtle rounded-xl overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-container border-b border-border-subtle text-text-muted">
                <tr>
                  <th className="px-6 py-3 font-medium">Plantilla</th>
                  <th className="px-6 py-3 font-medium">Categoría</th>
                  <th className="px-6 py-3 font-medium">Precio Ref.</th>
                  <th className="px-6 py-3 font-medium">Estado</th>
                  <th className="px-6 py-3 font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {templates.map(tpl => (
                  <tr key={tpl.id} className="hover:bg-surface-container/50">
                    <td className="px-6 py-4 font-medium text-on-surface">{tpl.name}</td>
                    <td className="px-6 py-4 text-text-muted">{tpl.category?.name}</td>
                    <td className="px-6 py-4 font-semibold">${tpl.listPrice}</td>
                    <td className="px-6 py-4">
                      {tpl.active ? <Badge variant="success">Activa</Badge> : <Badge variant="outline">Inactiva</Badge>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => { setEditTplId(tpl.id); setTplForm({ categoryId: tpl.categoryId, name: tpl.name, description: tpl.description || '', listPrice: tpl.listPrice, active: tpl.active }); setShowTplForm(true); }} className="p-1.5 text-text-muted hover:text-primary"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => deleteTemplate(tpl.id)} className="p-1.5 text-text-muted hover:text-error"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
