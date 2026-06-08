import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus, Edit2, Trash2, Package, DollarSign, RefreshCw,
  ExternalLink, CheckSquare, Eye, EyeOff,
} from 'lucide-react';
import { useAuth, API_URL } from '../../../context/AuthContext';
import { DELIVERABLE_DEFS } from '../../../lib/deliverables';

interface ServicePackage {
  id: string; slug: string; title: string; shortDescription: string;
  longDescription?: string; price: string; currency: string;
  isRecurring: boolean; recurringCycle?: string; status: string;
  duration?: string; deliverables?: string[];
  templateId: string;
  template: { name: string; category: { name: string } };
}
interface Template { id: string; name: string; category: { name: string } }

const STATUS: Record<string, { label: string; class: string }> = {
  active: { label: 'Activo',   class: 'bg-verified-green/10 text-verified-green' },
  draft:  { label: 'Borrador', class: 'bg-surface-container text-text-muted' },
  paused: { label: 'Pausado',  class: 'bg-rating-gold/10 text-rating-gold' },
};

const ic = 'w-full border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm text-on-surface bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors';

const emptyForm = () => ({
  templateId: '', title: '', shortDescription: '', longDescription: '',
  price: '', currency: 'USD', duration: '', isRecurring: false,
  recurringCycle: 'monthly', deliverables: [] as string[], status: 'active',
});

export function AgencyServicesPage() {
  const { token } = useAuth();
  const [services,  setServices]  = useState<ServicePackage[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [showForm,  setShowForm]  = useState(false);
  const [editId,    setEditId]    = useState<string | null>(null);
  const [saving,    setSaving]    = useState(false);
  const [form,      setForm]      = useState(emptyForm());

  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  const load = async () => {
    setLoading(true);
    const [svcs, tpls] = await Promise.all([
      fetch(`${API_URL}/agency-dashboard/services`, { headers }).then(r => r.json()),
      fetch(`${API_URL}/agency-dashboard/templates`, { headers }).then(r => r.json()),
    ]);
    setServices(Array.isArray(svcs) ? svcs : []);
    setTemplates(Array.isArray(tpls) ? tpls : []);
    setLoading(false);
  };

  useEffect(() => { if (token) load(); }, [token]);

  const reset = () => { setForm(emptyForm()); setEditId(null); setShowForm(false); };

  const handleEdit = (s: ServicePackage) => {
    setForm({
      templateId:      s.templateId ?? '',
      title:           s.title,
      shortDescription: s.shortDescription,
      longDescription:  s.longDescription ?? '',
      price:            s.price,
      currency:         s.currency,
      duration:         s.duration ?? '',
      isRecurring:      s.isRecurring,
      recurringCycle:   s.recurringCycle ?? 'monthly',
      deliverables:     Array.isArray(s.deliverables) ? (s.deliverables as string[]) : [],
      status:           s.status,
    });
    setEditId(s.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este servicio? Esta acción no se puede deshacer.')) return;
    await fetch(`${API_URL}/agency-dashboard/services/${id}`, { method: 'DELETE', headers });
    load();
  };

  const toggleStatus = async (s: ServicePackage) => {
    const next = s.status === 'active' ? 'paused' : 'active';
    await fetch(`${API_URL}/agency-dashboard/services/${s.id}`, {
      method: 'PATCH', headers,
      body: JSON.stringify({ status: next }),
    });
    load();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const body: Record<string, unknown> = {
      title:            form.title,
      shortDescription: form.shortDescription,
      price:            parseFloat(form.price),
      currency:         form.currency,
      isRecurring:      form.isRecurring,
      deliverables:     form.deliverables,
      status:           form.status,
    };
    if (form.templateId)     body.templateId     = form.templateId;
    if (form.longDescription) body.longDescription = form.longDescription;
    if (form.duration)        body.duration        = form.duration;
    if (form.isRecurring)     body.recurringCycle  = form.recurringCycle;

    const url = editId
      ? `${API_URL}/agency-dashboard/services/${editId}`
      : `${API_URL}/agency-dashboard/services`;
    await fetch(url, { method: editId ? 'PATCH' : 'POST', headers, body: JSON.stringify(body) });
    reset();
    load();
    setSaving(false);
  };

  const f = <K extends keyof ReturnType<typeof emptyForm>>(k: K, v: ReturnType<typeof emptyForm>[K]) =>
    setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-on-surface">Mis Servicios</h1>
        <button onClick={() => { reset(); setShowForm(true); }}
          className="flex items-center gap-2 bg-primary text-on-primary text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary-container transition-colors">
          <Plus className="w-4 h-4" /> Nuevo servicio
        </button>
      </div>

      {/* ── FORM ──────────────────────────────────────────────────── */}
      {showForm && (
        <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-6">
          <h2 className="font-semibold text-on-surface mb-4">
            {editId ? 'Editar servicio' : 'Nuevo servicio'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Template + title */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1.5">Categoría / Tipo</label>
                <select value={form.templateId} onChange={e => f('templateId', e.target.value)} className={ic}>
                  <option value="">Selecciona una plantilla</option>
                  {templates.map(t => (
                    <option key={t.id} value={t.id}>{t.category?.name} — {t.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1.5">Título del servicio *</label>
                <input value={form.title} onChange={e => f('title', e.target.value)}
                  required placeholder="Ej: Optimización GBP Básica" className={ic} />
              </div>
            </div>

            {/* Short description */}
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1.5">Descripción corta *</label>
              <input value={form.shortDescription} onChange={e => f('shortDescription', e.target.value)}
                required placeholder="¿Qué incluye este servicio? (visible en el catálogo)" className={ic} />
            </div>

            {/* Long description */}
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1.5">Descripción completa</label>
              <textarea value={form.longDescription} onChange={e => f('longDescription', e.target.value)}
                rows={4} placeholder="Descripción detallada del servicio, proceso de trabajo, resultados esperados..."
                className={`${ic} resize-none`} />
            </div>

            {/* Price + currency + duration + recurring */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1.5">Precio *</label>
                <input type="number" value={form.price} onChange={e => f('price', e.target.value)}
                  required min="0" step="0.01" placeholder="299.00" className={ic} />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1.5">Moneda</label>
                <select value={form.currency} onChange={e => f('currency', e.target.value)} className={ic}>
                  <option>USD</option><option>EUR</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1.5">Duración</label>
                <input value={form.duration} onChange={e => f('duration', e.target.value)}
                  placeholder="30 días" className={ic} />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1.5">Estado</label>
                <select value={form.status} onChange={e => f('status', e.target.value)} className={ic}>
                  <option value="active">Activo</option>
                  <option value="draft">Borrador</option>
                  <option value="paused">Pausado</option>
                </select>
              </div>
            </div>

            {/* Recurring */}
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-sm text-on-surface cursor-pointer">
                <input type="checkbox" checked={form.isRecurring}
                  onChange={e => f('isRecurring', e.target.checked)} className="rounded accent-primary" />
                Servicio recurrente
              </label>
              {form.isRecurring && (
                <select value={form.recurringCycle} onChange={e => f('recurringCycle', e.target.value)}
                  className="border border-border-subtle rounded-lg px-3 py-1.5 text-sm bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/40">
                  <option value="monthly">Mensual</option>
                  <option value="yearly">Anual</option>
                </select>
              )}
            </div>

            {/* Deliverables — checkbox grid by category */}
            <div>
              <label className="block text-xs font-medium text-text-muted mb-2">
                Entregables incluidos en este servicio
                {form.deliverables.length > 0 && (
                  <span className="ml-2 text-primary font-normal">({form.deliverables.length} seleccionados)</span>
                )}
              </label>

              {/* Geo-Grid, Analysis, Content, Off-Page */}
              {(['grid', 'analysis', 'content', 'offpage'] as const).map(cat => {
                const catLabel = { grid: '📍 Geo-Grid (Local Pack & Mapa de Calor)', analysis: '🔍 Análisis', content: '📝 Contenido', offpage: '🔗 Off-Page' }[cat];
                const defs = DELIVERABLE_DEFS.filter(d => d.category === cat);
                return (
                  <div key={cat} className="mb-3">
                    <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1.5">{catLabel}</p>
                    <div className="space-y-1.5">
                      {defs.map(def => {
                        const checked = form.deliverables.includes(def.key);
                        return (
                          <label key={def.key}
                            className={`flex items-start gap-3 p-2.5 rounded-lg border cursor-pointer transition-all ${
                              checked
                                ? 'bg-primary/5 border-primary/30'
                                : 'border-border-subtle hover:border-primary/20 hover:bg-surface-container'
                            }`}>
                            <input type="checkbox" checked={checked}
                              onChange={e => {
                                const next = e.target.checked
                                  ? [...form.deliverables, def.key]
                                  : form.deliverables.filter(k => k !== def.key);
                                f('deliverables', next);
                              }}
                              className="mt-0.5 accent-primary" />
                            <div>
                              <p className={`text-sm font-medium ${checked ? 'text-primary' : 'text-on-surface'}`}>
                                {def.icon} {def.label}
                              </p>
                              <p className="text-xs text-text-muted">{def.description}</p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* ── Auditorías y Documentos ───────────────────────── */}
              {(() => {
                const auditDefs = DELIVERABLE_DEFS.filter(d => d.category === 'audit');
                const selectedAuditKeys = auditDefs.map(d => d.key);
                const allSelected = selectedAuditKeys.every(k => form.deliverables.includes(k));
                const someSelected = selectedAuditKeys.some(k => form.deliverables.includes(k));

                const toggleAll = () => {
                  if (allSelected) {
                    // deselect all audits
                    f('deliverables', form.deliverables.filter(k => !selectedAuditKeys.includes(k as any)));
                  } else {
                    // select all audits
                    const withoutAudit = form.deliverables.filter(k => !selectedAuditKeys.includes(k as any));
                    f('deliverables', [...withoutAudit, ...selectedAuditKeys]);
                  }
                };

                return (
                  <div className="mt-4 border-t border-border-subtle pt-4">
                    {/* Section header with "Select all" */}
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                        📋 Auditorías y Documentos
                      </p>
                      <button
                        type="button"
                        onClick={toggleAll}
                        className={`text-xs font-medium px-2.5 py-1 rounded-full border transition-colors ${
                          allSelected
                            ? 'bg-primary/10 text-primary border-primary/30 hover:bg-primary/20'
                            : someSelected
                              ? 'bg-surface-container text-text-muted border-border-subtle hover:border-primary/30'
                              : 'bg-surface-container text-text-muted border-border-subtle hover:border-primary/30'
                        }`}
                      >
                        {allSelected ? '✓ Todas seleccionadas' : 'Seleccionar todas'}
                      </button>
                    </div>

                    <p className="text-xs text-text-muted mb-3">
                      Cada auditoría seleccionada generará una tarjeta de carga de documento en el pedido.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {auditDefs.map(def => {
                        const checked = form.deliverables.includes(def.key);
                        return (
                          <label key={def.key}
                            className={`flex items-start gap-3 p-2.5 rounded-lg border cursor-pointer transition-all ${
                              checked
                                ? 'bg-primary/5 border-primary/30'
                                : 'border-border-subtle hover:border-primary/20 hover:bg-surface-container'
                            }`}>
                            <input type="checkbox" checked={checked}
                              onChange={e => {
                                const next = e.target.checked
                                  ? [...form.deliverables, def.key]
                                  : form.deliverables.filter(k => k !== def.key);
                                f('deliverables', next);
                              }}
                              className="mt-0.5 accent-primary shrink-0" />
                            <div className="min-w-0">
                              <p className={`text-sm font-medium leading-snug ${checked ? 'text-primary' : 'text-on-surface'}`}>
                                {def.icon} {def.label}
                              </p>
                              <p className="text-xs text-text-muted line-clamp-2 mt-0.5">{def.description}</p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="flex gap-3 pt-1">
              <button type="submit" disabled={saving}
                className="flex items-center gap-2 bg-primary text-on-primary text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary-container disabled:opacity-60 transition-colors">
                {saving
                  ? <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-on-primary" />
                  : null}
                {editId ? 'Guardar cambios' : 'Crear servicio'}
              </button>
              <button type="button" onClick={reset}
                className="text-sm text-text-muted hover:text-on-surface px-4 py-2 transition-colors">
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── LIST ──────────────────────────────────────────────────── */}
      {loading ? (
        <div className="text-center text-text-muted py-8">Cargando...</div>
      ) : services.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-12 text-center">
          <Package className="w-12 h-12 text-outline-variant mx-auto mb-3" />
          <p className="text-text-muted font-medium">No tienes servicios aún</p>
          <p className="text-sm text-text-muted mt-1">Crea tu primer servicio para que los clientes puedan contratarte.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {services.map(s => {
            const badge = STATUS[s.status] || STATUS.draft;
            return (
              <div key={s.id}
                className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5 flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  {/* Status + category */}
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${badge.class}`}>
                      {badge.label}
                    </span>
                    <span className="text-xs text-text-muted">{s.template?.category?.name}</span>
                    {s.template?.name && (
                      <span className="text-xs text-text-muted">· {s.template.name}</span>
                    )}
                  </div>

                  {/* Title + description */}
                  <h3 className="font-semibold text-on-surface">{s.title}</h3>
                  <p className="text-sm text-text-muted mt-0.5 line-clamp-1">{s.shortDescription}</p>

                  {/* Price + meta */}
                  <div className="flex items-center gap-3 mt-2 text-sm flex-wrap">
                    <span className="flex items-center gap-1 font-bold text-on-surface">
                      <DollarSign className="w-3.5 h-3.5 text-primary" />
                      {Number(s.price).toFixed(2)} {s.currency}
                    </span>
                    {s.isRecurring && (
                      <span className="flex items-center gap-1 text-tertiary text-xs">
                        <RefreshCw className="w-3 h-3" /> {s.recurringCycle}
                      </span>
                    )}
                    {s.duration && <span className="text-xs text-text-muted">· {s.duration}</span>}
                    {Array.isArray(s.deliverables) && s.deliverables.length > 0 && (
                      <span className="flex items-center gap-1 text-xs text-text-muted">
                        <CheckSquare className="w-3 h-3" /> {s.deliverables.length} {s.deliverables.length === 1 ? 'entregable' : 'entregables'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  {/* Link to public page */}
                  <Link to={`/servicios/${s.slug}`}
                    title="Ver página pública"
                    className="p-2 text-text-muted hover:text-tertiary hover:bg-tertiary/10 rounded-lg transition-colors">
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                  {/* Toggle active/paused */}
                  <button onClick={() => toggleStatus(s)}
                    title={s.status === 'active' ? 'Pausar servicio' : 'Activar servicio'}
                    className="p-2 text-text-muted hover:text-rating-gold hover:bg-rating-gold/10 rounded-lg transition-colors">
                    {s.status === 'active'
                      ? <EyeOff className="w-4 h-4" />
                      : <Eye className="w-4 h-4" />}
                  </button>
                  <button onClick={() => handleEdit(s)}
                    title="Editar"
                    className="p-2 text-text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(s.id)}
                    title="Eliminar"
                    className="p-2 text-text-muted hover:text-error hover:bg-error/10 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
