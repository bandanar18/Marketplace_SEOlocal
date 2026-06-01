import { useState } from 'react';
import { Plus, Trash2, Check, Save } from 'lucide-react';
import { DELIVERABLE_BY_KEY, defaultDataForType } from '../../lib/deliverables';
import type { DeliverableType } from '../../lib/deliverables';
import { API_URL } from '../../context/AuthContext';

interface DeliverableResult {
  id: string;
  type: string;
  status: string;
  data: Record<string, unknown> | null;
}

interface Props {
  deliverable: DeliverableResult;
  token: string;
  onSaved: () => void;
}

const ic = 'w-full border border-border-subtle rounded-lg px-3 py-2 text-sm bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40';

// ── NAP Analysis Form ─────────────────────────────────────────────
function NapForm({ data, onChange }: { data: Record<string, unknown>; onChange: (d: Record<string, unknown>) => void }) {
  const platforms = (data.platforms as Array<{ name: string; nameOk: boolean; addressOk: boolean; phoneOk: boolean }>) ?? [];

  const addPlatform = () => onChange({
    ...data,
    platforms: [...platforms, { name: '', nameOk: false, addressOk: false, phoneOk: false }],
  });

  const updatePlatform = (i: number, field: string, value: unknown) => {
    const next = platforms.map((p, idx) => idx === i ? { ...p, [field]: value } : p);
    onChange({ ...data, platforms: next });
  };

  const removePlatform = (i: number) =>
    onChange({ ...data, platforms: platforms.filter((_, idx) => idx !== i) });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-text-muted mb-1">Nombre del negocio</label>
          <input value={(data.businessName as string) || ''} onChange={e => onChange({ ...data, businessName: e.target.value })} className={ic} placeholder="Clínica Dental Miami" />
        </div>
        <div>
          <label className="block text-xs text-text-muted mb-1">Dirección</label>
          <input value={(data.address as string) || ''} onChange={e => onChange({ ...data, address: e.target.value })} className={ic} placeholder="123 Main St, Miami, FL" />
        </div>
        <div>
          <label className="block text-xs text-text-muted mb-1">Teléfono</label>
          <input value={(data.phone as string) || ''} onChange={e => onChange({ ...data, phone: e.target.value })} className={ic} placeholder="+1 305 555 0100" />
        </div>
      </div>

      <div>
        <label className="block text-xs text-text-muted mb-1">
          Score de consistencia NAP: <span className="text-primary font-medium">{data.consistencyScore as number ?? 0}%</span>
        </label>
        <input type="range" min={0} max={100}
          value={(data.consistencyScore as number) ?? 0}
          onChange={e => onChange({ ...data, consistencyScore: Number(e.target.value) })}
          className="w-full accent-primary" />
        <div className="flex justify-between text-xs text-text-muted mt-0.5">
          <span>0% — Inconsistente</span><span>100% — Perfecto</span>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs text-text-muted">Plataformas verificadas</label>
          <button onClick={addPlatform} className="flex items-center gap-1 text-xs text-primary hover:underline">
            <Plus className="w-3 h-3" /> Agregar
          </button>
        </div>
        {platforms.length === 0 ? (
          <p className="text-xs text-text-muted italic">Agrega las plataformas donde verificaste el NAP</p>
        ) : (
          <div className="space-y-2">
            <div className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-2 px-2 text-xs text-text-muted">
              <span>Plataforma</span><span className="text-center">Nombre</span><span className="text-center">Dirección</span><span className="text-center">Teléfono</span><span />
            </div>
            {platforms.map((p, i) => (
              <div key={i} className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-2 items-center">
                <input value={p.name} onChange={e => updatePlatform(i, 'name', e.target.value)}
                  placeholder="Google Business, Yelp…" className={`${ic} text-xs py-1.5`} />
                {(['nameOk', 'addressOk', 'phoneOk'] as const).map(field => (
                  <button key={field} onClick={() => updatePlatform(i, field, !p[field])}
                    className={`w-7 h-7 rounded-md border flex items-center justify-center transition-colors ${
                      p[field] ? 'bg-verified-green/10 border-verified-green/30 text-verified-green' : 'border-border-subtle text-text-muted'
                    }`}>
                    {p[field] && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
                <button onClick={() => removePlatform(i)} className="p-1 text-text-muted hover:text-error">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs text-text-muted mb-1">Problemas encontrados</label>
        <textarea value={(data.issuesFound as string) || ''} onChange={e => onChange({ ...data, issuesFound: e.target.value })}
          rows={3} className={`${ic} resize-none`} placeholder="Lista los problemas de inconsistencia detectados..." />
      </div>
      <div>
        <label className="block text-xs text-text-muted mb-1">Recomendaciones</label>
        <textarea value={(data.recommendations as string) || ''} onChange={e => onChange({ ...data, recommendations: e.target.value })}
          rows={3} className={`${ic} resize-none`} placeholder="Acciones sugeridas para mejorar la consistencia..." />
      </div>
    </div>
  );
}

// ── Content list Form (posts/reviews/news/updates) ────────────────
function ContentListForm({ data, onChange }: { data: Record<string, unknown>; onChange: (d: Record<string, unknown>) => void }) {
  const items = (data.items as Array<{ title: string; platform: string; date: string; status: string }>) ?? [];

  const add = () => onChange({ ...data, items: [...items, { title: '', platform: '', date: '', status: 'published' }] });
  const upd = (i: number, field: string, value: string) =>
    onChange({ ...data, items: items.map((it, idx) => idx === i ? { ...it, [field]: value } : it) });
  const remove = (i: number) => onChange({ ...data, items: items.filter((_, idx) => idx !== i) });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-text-muted">{items.length} {items.length === 1 ? 'ítem' : 'ítems'}</p>
        <button onClick={add} className="flex items-center gap-1 text-xs text-primary hover:underline">
          <Plus className="w-3 h-3" /> Agregar ítem
        </button>
      </div>
      {items.map((it, i) => (
        <div key={i} className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-2 items-start p-3 bg-surface border border-border-subtle rounded-lg">
          <input value={it.title} onChange={e => upd(i, 'title', e.target.value)}
            placeholder="Título o descripción" className={`${ic} text-xs py-1.5 col-span-full sm:col-span-1`} />
          <input value={it.platform} onChange={e => upd(i, 'platform', e.target.value)}
            placeholder="Google, Facebook…" className={`${ic} text-xs py-1.5`} />
          <input type="date" value={it.date} onChange={e => upd(i, 'date', e.target.value)}
            className={`${ic} text-xs py-1.5`} />
          <select value={it.status} onChange={e => upd(i, 'status', e.target.value)} className={`${ic} text-xs py-1.5`}>
            <option value="published">Publicado</option>
            <option value="scheduled">Programado</option>
            <option value="draft">Borrador</option>
          </select>
          <button onClick={() => remove(i)} className="p-1.5 text-text-muted hover:text-error mt-0.5">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
      {items.length === 0 && (
        <p className="text-xs text-text-muted italic text-center py-3">Agrega los ítems creados para este entregable</p>
      )}
    </div>
  );
}

// ── Link list Form (backlinks/citations) ──────────────────────────
function LinkListForm({ data, onChange }: { data: Record<string, unknown>; onChange: (d: Record<string, unknown>) => void }) {
  const items = (data.items as Array<{ domain: string; url: string; anchorText: string; type: string; status: string }>) ?? [];

  const add = () => onChange({ ...data, items: [...items, { domain: '', url: '', anchorText: '', type: 'dofollow', status: 'live' }] });
  const upd = (i: number, field: string, value: string) =>
    onChange({ ...data, items: items.map((it, idx) => idx === i ? { ...it, [field]: value } : it) });
  const remove = (i: number) => onChange({ ...data, items: items.filter((_, idx) => idx !== i) });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-text-muted">{items.length} {items.length === 1 ? 'enlace' : 'enlaces'}</p>
        <button onClick={add} className="flex items-center gap-1 text-xs text-primary hover:underline">
          <Plus className="w-3 h-3" /> Agregar enlace
        </button>
      </div>
      {items.map((it, i) => (
        <div key={i} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto_auto_auto] gap-2 items-start p-3 bg-surface border border-border-subtle rounded-lg">
          <input value={it.domain} onChange={e => upd(i, 'domain', e.target.value)}
            placeholder="yellowpages.com" className={`${ic} text-xs py-1.5`} />
          <input value={it.anchorText} onChange={e => upd(i, 'anchorText', e.target.value)}
            placeholder="Texto ancla" className={`${ic} text-xs py-1.5`} />
          <select value={it.type} onChange={e => upd(i, 'type', e.target.value)} className={`${ic} text-xs py-1.5`}>
            <option value="dofollow">Dofollow</option>
            <option value="nofollow">Nofollow</option>
            <option value="ugc">UGC</option>
          </select>
          <select value={it.status} onChange={e => upd(i, 'status', e.target.value)} className={`${ic} text-xs py-1.5`}>
            <option value="live">Activo</option>
            <option value="pending">Pendiente</option>
            <option value="rejected">Rechazado</option>
          </select>
          <button onClick={() => remove(i)} className="p-1.5 text-text-muted hover:text-error mt-0.5">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
      {items.length === 0 && (
        <p className="text-xs text-text-muted italic text-center py-3">Agrega los enlaces generados para este entregable</p>
      )}
    </div>
  );
}

// ── Main wrapper ──────────────────────────────────────────────────
export function DeliverableForm({ deliverable, token, onSaved }: Props) {
  const def = DELIVERABLE_BY_KEY[deliverable.type as DeliverableType];
  const [localData, setLocalData] = useState<Record<string, unknown>>(
    (deliverable.data as Record<string, unknown>) ?? defaultDataForType(deliverable.type as DeliverableType)
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);

  const handleSave = async (complete: boolean) => {
    setSaving(true);
    await fetch(`${API_URL}/agency-dashboard/deliverables/${deliverable.id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: localData, status: complete ? 'completed' : 'in_progress' }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    onSaved();
  };

  const isNap    = deliverable.type === 'nap_analysis_before' || deliverable.type === 'nap_analysis_after';
  const isLinks  = deliverable.type === 'backlinks_generated' || deliverable.type === 'citations_generated';

  const statusCls = deliverable.status === 'completed'
    ? 'bg-verified-green/10 text-verified-green border-verified-green/20'
    : deliverable.status === 'in_progress'
      ? 'bg-rating-gold/10 text-rating-gold border-rating-gold/20'
      : 'bg-surface-container text-text-muted border-border-subtle';

  return (
    <div className="rounded-xl border border-border-subtle overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-surface-container border-b border-border-subtle">
        <div className="flex items-center gap-2">
          <span className="text-base">{def?.icon ?? '📦'}</span>
          <span className="font-medium text-sm text-on-surface">{def?.label ?? deliverable.type}</span>
        </div>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${statusCls}`}>
          {{ pending: 'Pendiente', in_progress: 'En progreso', completed: 'Completado' }[deliverable.status] ?? deliverable.status}
        </span>
      </div>

      {/* Form body */}
      <div className="p-4 bg-surface-container-lowest">
        {isNap   && <NapForm data={localData} onChange={setLocalData} />}
        {isLinks && <LinkListForm data={localData} onChange={setLocalData} />}
        {!isNap && !isLinks && <ContentListForm data={localData} onChange={setLocalData} />}

        <div className="flex gap-2 mt-4 pt-4 border-t border-border-subtle">
          <button onClick={() => handleSave(false)} disabled={saving}
            className="flex items-center gap-1.5 border border-border-subtle text-text-muted text-xs font-medium px-3 py-1.5 rounded-lg hover:text-on-surface hover:border-primary/30 disabled:opacity-50 transition-colors">
            {saving ? <span className="animate-spin rounded-full h-3 w-3 border-b-2 border-current" /> : <Save className="w-3.5 h-3.5" />}
            Guardar borrador
          </button>
          <button onClick={() => handleSave(true)} disabled={saving}
            className="flex items-center gap-1.5 bg-verified-green text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity">
            {saved
              ? <><Check className="w-3.5 h-3.5" /> ¡Guardado!</>
              : saving
                ? <span className="animate-spin rounded-full h-3 w-3 border-b-2 border-white" />
                : <><Check className="w-3.5 h-3.5" /> Marcar como completado</>}
          </button>
        </div>
      </div>
    </div>
  );
}
