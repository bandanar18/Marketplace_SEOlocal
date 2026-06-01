import { useState, useEffect } from 'react';
import { useAuth, API_URL } from '../../../context/AuthContext';
import { BookOpen, Plus, Edit2, Trash2, Loader2 } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';

export function AdminBlogPage() {
  const { token } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});

  const fetchData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/admin/blog`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setPosts(await res.json());
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [token]);

  const handleSave = async () => {
    if (!token) return;
    try {
      const url = editId ? `${API_URL}/admin/blog/${editId}` : `${API_URL}/admin/blog`;
      const method = editId ? 'PATCH' : 'POST';
      
      const payload = { ...formData };
      if (payload.status === 'published' && !payload.publishedAt) {
        payload.publishedAt = new Date().toISOString();
      }

      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        setShowForm(false);
        setEditId(null);
        setFormData({});
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id: string) => {
    if (!token || !confirm('¿Eliminar artículo?')) return;
    try {
      await fetch(`${API_URL}/admin/blog/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const openForm = (item?: any) => {
    if (item) {
      setEditId(item.id);
      setFormData({ ...item });
    } else {
      setEditId(null);
      setFormData({ title: '', slug: '', excerpt: '', content: '', authorName: 'Admin', category: 'guide', status: 'draft', isFeatured: false });
    }
    setShowForm(true);
  };

  if (loading && posts.length === 0) return <div className="p-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-on-surface">Gestión del Blog</h1>
        <p className="text-text-muted mt-1">Crea y edita artículos para el blog de SEO Local.</p>
      </div>

      <div className="space-y-4">
        <div className="flex justify-end">
          <button
            onClick={() => openForm()}
            className="flex items-center gap-2 bg-primary text-on-primary px-4 py-2 rounded-lg font-medium hover:bg-primary-container transition-colors"
          >
            <Plus className="w-4 h-4" /> Nuevo Artículo
          </button>
        </div>

        {showForm && (
          <div className="bg-surface-container-lowest border border-border-subtle p-5 rounded-xl space-y-4">
            <h3 className="font-semibold text-on-surface">{editId ? 'Editar' : 'Nuevo'} Artículo</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" placeholder="Título" value={formData.title || ''} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full border border-border-subtle rounded-lg px-4 py-2 bg-surface" />
              <input type="text" placeholder="Slug (URL)" value={formData.slug || ''} onChange={e => setFormData({...formData, slug: e.target.value})} className="w-full border border-border-subtle rounded-lg px-4 py-2 bg-surface" />
              <input type="text" placeholder="Nombre del Autor" value={formData.authorName || ''} onChange={e => setFormData({...formData, authorName: e.target.value})} className="w-full border border-border-subtle rounded-lg px-4 py-2 bg-surface" />
              <select value={formData.category || 'guide'} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full border border-border-subtle rounded-lg px-4 py-2 bg-surface">
                <option value="guide">Guía</option>
                <option value="news">Noticias</option>
                <option value="faq">FAQ</option>
                <option value="case_study">Caso de Éxito</option>
              </select>
              <input type="text" placeholder="URL de la imagen destacada" value={formData.imageUrl || ''} onChange={e => setFormData({...formData, imageUrl: e.target.value})} className="w-full border border-border-subtle rounded-lg px-4 py-2 bg-surface md:col-span-2" />
              <textarea placeholder="Resumen (Excerpt)" value={formData.excerpt || ''} onChange={e => setFormData({...formData, excerpt: e.target.value})} className="w-full border border-border-subtle rounded-lg px-4 py-2 bg-surface md:col-span-2" rows={2} />
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-text-muted mb-1">Contenido (HTML)</label>
                <textarea placeholder="<p>Escribe tu artículo aquí...</p>" value={formData.content || ''} onChange={e => setFormData({...formData, content: e.target.value})} className="w-full border border-border-subtle rounded-lg px-4 py-2 bg-surface font-mono text-sm" rows={8} />
              </div>

              <select value={formData.status || 'draft'} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full border border-border-subtle rounded-lg px-4 py-2 bg-surface">
                <option value="draft">Borrador</option>
                <option value="published">Publicado</option>
                <option value="archived">Archivado</option>
              </select>

              <label className="flex items-center gap-2">
                <input type="checkbox" checked={formData.isFeatured || false} onChange={e => setFormData({...formData, isFeatured: e.target.checked})} />
                <span className="text-sm font-medium">Artículo Destacado</span>
              </label>
            </div>
            
            <div className="flex justify-end gap-3 pt-4 border-t border-border-subtle mt-4">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 font-medium text-text-muted hover:bg-surface-container rounded-lg">Cancelar</button>
              <button onClick={handleSave} className="px-4 py-2 font-medium bg-primary text-on-primary rounded-lg hover:bg-primary-container">Guardar</button>
            </div>
          </div>
        )}

        <div className="bg-surface-container-lowest border border-border-subtle rounded-xl overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-container border-b border-border-subtle text-text-muted">
              <tr>
                <th className="px-6 py-3 font-medium">Título</th>
                <th className="px-6 py-3 font-medium">Categoría</th>
                <th className="px-6 py-3 font-medium">Autor</th>
                <th className="px-6 py-3 font-medium">Estado</th>
                <th className="px-6 py-3 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {posts.map(post => (
                <tr key={post.id} className="hover:bg-surface-container/50">
                  <td className="px-6 py-4 font-medium text-on-surface">
                    {post.title}
                    {post.isFeatured && <Badge variant="success" className="ml-2 scale-75 origin-left">Destacado</Badge>}
                  </td>
                  <td className="px-6 py-4">{post.category}</td>
                  <td className="px-6 py-4 text-text-muted">{post.authorName}</td>
                  <td className="px-6 py-4">
                    {post.status === 'published' ? <Badge variant="success">Publicado</Badge> : 
                     post.status === 'draft' ? <Badge variant="outline">Borrador</Badge> : 
                     <Badge variant="error">Archivado</Badge>}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => openForm(post)} className="p-1.5 text-text-muted hover:text-primary"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(post.id)} className="p-1.5 text-text-muted hover:text-error"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {posts.length === 0 && (
            <div className="p-8 text-center text-text-muted flex flex-col items-center">
              <BookOpen className="w-8 h-8 mb-2 opacity-50" />
              <p>No hay artículos en el blog</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
