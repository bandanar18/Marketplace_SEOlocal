import { useEffect, useMemo, useState } from 'react';
import { Save, Check, Copy, Download, Plus, Trash2, ChevronDown, FileText } from 'lucide-react';
import { API_URL } from '../../context/AuthContext';
import type { CitationMasterData } from '../../lib/citationMaster';
import {
  normalizeContent, emptyArticle, emptyReview,
  generateArticle, generateReview, CONTENT_KIND, RATING_FIELDS,
  type ContentData, type ArticleItem, type ReviewItem,
} from '../../lib/contentModels';

interface DeliverableResult {
  id: string;
  type: string;
  status: string;
  data: Record<string, unknown> | null;
}

const ic  = 'w-full border border-border-subtle rounded-lg px-3 py-2 text-sm bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40';
const lbl = 'block text-xs text-text-muted mb-1';

function downloadTxt(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

const slugify = (s: string) =>
  (s || 'item').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

// ── Generated TXT preview (collapsible + copy/download) ───────────
function TxtPreview({ text, filename }: { text: string; filename: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="rounded-lg border border-verified-green/30 overflow-hidden mt-2">
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-verified-green/5">
        <button onClick={() => setOpen(o => !o)} className="flex items-center gap-2 text-left flex-1 min-w-0">
          <ChevronDown className={`w-4 h-4 text-text-muted shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
          <FileText className="w-3.5 h-3.5 text-verified-green shrink-0" />
          <span className="text-xs font-medium text-on-surface truncate">TXT generado (listo para publicar)</span>
        </button>
        <div className="flex items-center gap-1 shrink-0">
          <button onClick={copy} title="Copiar" className="p-1.5 text-text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
            {copied ? <Check className="w-4 h-4 text-verified-green" /> : <Copy className="w-4 h-4" />}
          </button>
          <button onClick={() => downloadTxt(filename, text)} title="Descargar TXT" className="p-1.5 text-text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>
      {open && (
        <pre className="text-xs text-on-surface bg-surface-container-lowest p-3 whitespace-pre-wrap break-words max-h-80 overflow-y-auto font-mono leading-relaxed border-t border-border-subtle">
          {text || 'Completa los campos para generar el TXT.'}
        </pre>
      )}
    </div>
  );
}

// ── Article item editor ───────────────────────────────────────────
function ArticleEditor({ item, business, index, singular, onChange, onRemove }: {
  item: ArticleItem; business: CitationMasterData; index: number; singular: string;
  onChange: (it: ArticleItem) => void; onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);
  const f = <K extends keyof ArticleItem>(k: K, v: ArticleItem[K]) => onChange({ ...item, [k]: v });
  const text = useMemo(() => generateArticle(item, business), [item, business]);

  return (
    <div className="rounded-lg border border-border-subtle overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-surface-container">
        <button onClick={() => setOpen(o => !o)} className="flex items-center gap-2 text-left flex-1 min-w-0">
          <ChevronDown className={`w-4 h-4 text-text-muted shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
          <span className="text-xs font-semibold text-text-muted shrink-0">{singular} {index + 1}</span>
          <span className="text-sm text-on-surface truncate">{item.title || 'Sin título'}</span>
        </button>
        <button onClick={onRemove} className="p-1.5 text-text-muted hover:text-error shrink-0"><Trash2 className="w-3.5 h-3.5" /></button>
      </div>
      {open && (
        <div className="p-3 bg-surface-container-lowest space-y-3">
          <div><label className={lbl}>Título del artículo</label><input className={ic} value={item.title} onChange={e => f('title', e.target.value)} /></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={lbl}>Categoría</label><input className={ic} value={item.category} onChange={e => f('category', e.target.value)} placeholder="Beauty & Nail Salon" /></div>
            <div><label className={lbl}>Fecha de publicación</label><input className={ic} value={item.publicationDate} onChange={e => f('publicationDate', e.target.value)} placeholder="01/13/2026" /></div>
          </div>
          <label className="flex items-center gap-2 text-sm text-on-surface">
            <input type="checkbox" className="accent-primary" checked={item.homepage} onChange={e => f('homepage', e.target.checked)} />
            Aparece en la página de inicio
          </label>
          <div><label className={lbl}>Smart Tags (keywords, separados por coma)</label><textarea rows={2} className={`${ic} resize-none`} value={item.smartTags} onChange={e => f('smartTags', e.target.value)} /></div>
          <div><label className={lbl}>Contenido del artículo</label><textarea rows={8} className={`${ic} resize-none`} value={item.content} onChange={e => f('content', e.target.value)} /></div>
          <div className="grid grid-cols-1 gap-3">
            <div><label className={lbl}>Meta Title</label><input className={ic} value={item.metaTitle} onChange={e => f('metaTitle', e.target.value)} /></div>
            <div><label className={lbl}>Meta Description</label><textarea rows={2} className={`${ic} resize-none`} value={item.metaDescription} onChange={e => f('metaDescription', e.target.value)} /></div>
            <div><label className={lbl}>Meta Keywords</label><textarea rows={2} className={`${ic} resize-none`} value={item.metaKeywords} onChange={e => f('metaKeywords', e.target.value)} /></div>
          </div>
          <TxtPreview text={text} filename={`${singular.toLowerCase()}-${index + 1}-${slugify(item.title)}.txt`} />
        </div>
      )}
    </div>
  );
}

// ── Review item editor ────────────────────────────────────────────
function ReviewEditor({ item, business, benefits, index, onChange, onRemove }: {
  item: ReviewItem; business: CitationMasterData; benefits: string; index: number;
  onChange: (it: ReviewItem) => void; onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);
  const f = <K extends keyof ReviewItem>(k: K, v: ReviewItem[K]) => onChange({ ...item, [k]: v });
  const setRating = (k: keyof ReviewItem['ratings'], v: number) =>
    onChange({ ...item, ratings: { ...item.ratings, [k]: v } });
  const text = useMemo(() => generateReview(item, business, benefits), [item, business, benefits]);

  return (
    <div className="rounded-lg border border-border-subtle overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-surface-container">
        <button onClick={() => setOpen(o => !o)} className="flex items-center gap-2 text-left flex-1 min-w-0">
          <ChevronDown className={`w-4 h-4 text-text-muted shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
          <span className="text-xs font-semibold text-text-muted shrink-0">Review {index + 1}</span>
          <span className="text-sm text-on-surface truncate">{item.title || 'Sin título'}</span>
        </button>
        <button onClick={onRemove} className="p-1.5 text-text-muted hover:text-error shrink-0"><Trash2 className="w-3.5 h-3.5" /></button>
      </div>
      {open && (
        <div className="p-3 bg-surface-container-lowest space-y-3">
          <div><label className={lbl}>Título de la reseña</label><input className={ic} value={item.title} onChange={e => f('title', e.target.value)} /></div>
          <div><label className={lbl}>Reseña</label><textarea rows={5} className={`${ic} resize-none`} value={item.review} onChange={e => f('review', e.target.value)} /></div>
          <div>
            <label className={lbl}>Ratings (estrellas)</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {RATING_FIELDS.map(({ key, label }) => (
                <div key={key} className="flex items-center justify-between gap-2 bg-surface border border-border-subtle rounded-lg px-2.5 py-1.5">
                  <span className="text-xs text-text-muted">{label}</span>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map(n => (
                      <button key={n} onClick={() => setRating(key, n)}
                        className={`text-sm ${n <= item.ratings[key] ? 'text-rating-gold' : 'text-outline-variant'}`}>★</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <TxtPreview text={text} filename={`review-${index + 1}-${slugify(item.title)}.txt`} />
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// AGENCY — editable content master
// ═══════════════════════════════════════════════════════════════════
export function ContentMasterForm({ deliverable, token, business, onSaved }: {
  deliverable: DeliverableResult; token: string; business: CitationMasterData; onSaved: () => void;
}) {
  const meta = CONTENT_KIND[deliverable.type] ?? { kind: 'article', label: 'Contenido', singular: 'Ítem', icon: '📄' };
  const [content, setContent] = useState<ContentData>(normalizeContent(deliverable.data));

  // Resync local state when the persisted data changes (e.g. after save).
  // JSON.stringify dep prevents overwriting in-flight edits triggered by an
  // unrelated parent reload.
  useEffect(() => {
    setContent(normalizeContent(deliverable.data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deliverable.id, JSON.stringify(deliverable.data)]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);
  const [open, setOpen]     = useState(false);

  const isReview = meta.kind === 'review';
  const items = isReview ? content.reviews : content.articles;

  const addItem = () => setContent(c => isReview
    ? { ...c, reviews: [...c.reviews, emptyReview()] }
    : { ...c, articles: [...c.articles, emptyArticle()] });

  const updateArticle = (i: number, it: ArticleItem) =>
    setContent(c => ({ ...c, articles: c.articles.map((x, idx) => idx === i ? it : x) }));
  const updateReview = (i: number, it: ReviewItem) =>
    setContent(c => ({ ...c, reviews: c.reviews.map((x, idx) => idx === i ? it : x) }));
  const removeItem = (i: number) => setContent(c => isReview
    ? { ...c, reviews: c.reviews.filter((_, idx) => idx !== i) }
    : { ...c, articles: c.articles.filter((_, idx) => idx !== i) });

  const handleSave = async (complete: boolean) => {
    setSaving(true);
    await fetch(`${API_URL}/agency-dashboard/deliverables/${deliverable.id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: content, status: complete ? 'completed' : 'in_progress' }),
    });
    setSaving(false); setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    onSaved();
  };

  const statusCls = deliverable.status === 'completed'
    ? 'bg-verified-green/10 text-verified-green border-verified-green/20'
    : deliverable.status === 'in_progress'
      ? 'bg-rating-gold/10 text-rating-gold border-rating-gold/20'
      : 'bg-surface-container text-text-muted border-border-subtle';

  return (
    <div className="rounded-xl border border-border-subtle overflow-hidden self-start sm:col-span-2 xl:col-span-4">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-2 px-3 py-3 bg-surface-container hover:bg-surface-container-high transition-colors text-left">
        <div className="flex items-center gap-2 min-w-0">
          <ChevronDown className={`w-4 h-4 text-text-muted shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
          <span className="text-base shrink-0">{meta.icon}</span>
          <span className="font-medium text-sm text-on-surface truncate">{meta.label}</span>
          <span className="text-xs text-text-muted shrink-0">({items.length})</span>
        </div>
        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full border shrink-0 ${statusCls}`}>
          {{ pending: 'Pendiente', in_progress: 'En curso', completed: 'Listo' }[deliverable.status] ?? deliverable.status}
        </span>
      </button>

      {open && (
        <div className="p-4 bg-surface-container-lowest border-t border-border-subtle space-y-3">
          {!business.businessName && (
            <p className="text-xs text-rating-gold bg-rating-gold/5 border border-rating-gold/20 rounded-lg px-3 py-2">
              Completa primero el <b>TXT Maestro de Citaciones</b> — los datos del negocio (NAP, redes, web) se reutilizan
              automáticamente en cada {meta.singular.toLowerCase()}.
            </p>
          )}

          {isReview && (
            <div>
              <label className={lbl}>"Why Choose" — beneficios (uno por línea, se repiten en cada review)</label>
              <textarea rows={4} className={`${ic} resize-none`} value={content.benefits}
                onChange={e => setContent(c => ({ ...c, benefits: e.target.value }))}
                placeholder={'Modern & Relaxing Atmosphere: ...\nExpert Nail Technicians: ...'} />
            </div>
          )}

          <div className="space-y-2">
            {items.length === 0 && (
              <p className="text-xs text-text-muted italic">Aún no hay {meta.label.toLowerCase()}. Agrega el primero.</p>
            )}
            {isReview
              ? content.reviews.map((it, i) => (
                  <ReviewEditor key={i} item={it} business={business} benefits={content.benefits} index={i}
                    onChange={x => updateReview(i, x)} onRemove={() => removeItem(i)} />
                ))
              : content.articles.map((it, i) => (
                  <ArticleEditor key={i} item={it} business={business} index={i} singular={meta.singular}
                    onChange={x => updateArticle(i, x)} onRemove={() => removeItem(i)} />
                ))}
          </div>

          <button onClick={addItem}
            className="w-full flex items-center justify-center gap-2 p-2.5 rounded-lg border border-dashed border-border-subtle text-text-muted hover:border-primary/40 hover:text-primary transition-colors text-sm">
            <Plus className="w-4 h-4" /> Agregar {meta.singular}
          </button>

          <div className="flex gap-2 pt-2 border-t border-border-subtle">
            <button onClick={() => handleSave(false)} disabled={saving}
              className="flex items-center gap-1.5 border border-border-subtle text-text-muted text-xs font-medium px-3 py-1.5 rounded-lg hover:text-on-surface hover:border-primary/30 disabled:opacity-50 transition-colors">
              {saving ? <span className="animate-spin rounded-full h-3 w-3 border-b-2 border-current" /> : <Save className="w-3.5 h-3.5" />}
              Guardar borrador
            </button>
            <button onClick={() => handleSave(true)} disabled={saving}
              className="flex items-center gap-1.5 bg-verified-green text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity">
              {saved ? <><Check className="w-3.5 h-3.5" /> ¡Guardado!</> : <><Check className="w-3.5 h-3.5" /> Marcar como completado</>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// CLIENT — read-only content view (generated TXT per item)
// ═══════════════════════════════════════════════════════════════════
export function ContentMasterView({ deliverable, business }: {
  deliverable: DeliverableResult; business: CitationMasterData;
}) {
  const meta = CONTENT_KIND[deliverable.type] ?? { kind: 'article', label: 'Contenido', singular: 'Ítem', icon: '📄' };
  const content = normalizeContent(deliverable.data);
  const [open, setOpen] = useState(false);
  const isReview = meta.kind === 'review';
  const items = isReview ? content.reviews : content.articles;
  const isCompleted = deliverable.status === 'completed';

  const badgeCls = isCompleted
    ? 'bg-verified-green/10 text-verified-green border-verified-green/20'
    : 'bg-surface-container text-text-muted border-border-subtle';

  return (
    <div className="rounded-xl border border-border-subtle overflow-hidden self-start sm:col-span-2 xl:col-span-4">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-2 px-3 py-3 bg-surface-container hover:bg-surface-container-high transition-colors text-left">
        <div className="flex items-center gap-2 min-w-0">
          <ChevronDown className={`w-4 h-4 text-text-muted shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
          <span className="text-base shrink-0">{meta.icon}</span>
          <span className="font-medium text-sm text-on-surface truncate">{meta.label}</span>
          <span className="text-xs text-text-muted shrink-0">({items.length})</span>
        </div>
        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full border shrink-0 ${badgeCls}`}>
          {{ pending: 'Pendiente', in_progress: 'En curso', completed: 'Listo' }[deliverable.status] ?? deliverable.status}
        </span>
      </button>
      {open && (
        <div className="p-4 bg-surface-container-lowest border-t border-border-subtle space-y-2">
          {items.length === 0 ? (
            <p className="text-xs text-text-muted italic">La agencia aún no ha cargado {meta.label.toLowerCase()}.</p>
          ) : isReview ? (
            content.reviews.map((it, i) => (
              <div key={i}>
                <p className="text-xs font-semibold text-on-surface mb-1">{it.title || `Review ${i + 1}`}</p>
                <TxtPreview text={generateReview(it, business, content.benefits)} filename={`review-${i + 1}-${slugify(it.title)}.txt`} />
              </div>
            ))
          ) : (
            content.articles.map((it, i) => (
              <div key={i}>
                <p className="text-xs font-semibold text-on-surface mb-1">{it.title || `${meta.singular} ${i + 1}`}</p>
                <TxtPreview text={generateArticle(it, business)} filename={`${meta.singular.toLowerCase()}-${i + 1}-${slugify(it.title)}.txt`} />
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
