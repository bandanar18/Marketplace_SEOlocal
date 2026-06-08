import { useEffect, useMemo, useState } from 'react';
import { Save, Check, Copy, Download, FileText, ChevronDown } from 'lucide-react';
import { API_URL } from '../../context/AuthContext';
import {
  normalizeMaster, CITATION_VARIANTS,
  type CitationMasterData,
} from '../../lib/citationMaster';

interface DeliverableResult {
  id: string;
  type: string;
  status: string;
  data: Record<string, unknown> | null;
}

const ic = 'w-full border border-border-subtle rounded-lg px-3 py-2 text-sm bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40';
const lbl = 'block text-xs text-text-muted mb-1';

function downloadTxt(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Static class maps (Tailwind can't see interpolated class names)
const VARIANT_STYLES: Record<string, { border: string; bg: string }> = {
  complete:    { border: 'border-verified-green/30', bg: 'bg-verified-green/5' },
  partial:     { border: 'border-rating-gold/30',    bg: 'bg-rating-gold/5' },
  referential: { border: 'border-tertiary/30',       bg: 'bg-tertiary/5' },
};

// ── Variant card (shared agency + client) ─────────────────────────
function VariantCard({ variant, master }: {
  variant: typeof CITATION_VARIANTS[number];
  master: CitationMasterData;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const text = useMemo(() => variant.generate(master), [variant, master]);
  const styles = VARIANT_STYLES[variant.key];

  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const slug = (master.businessName || 'negocio').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  return (
    <div className={`rounded-lg border overflow-hidden ${styles.border}`}>
      <div className={`flex items-center justify-between gap-2 px-3 py-2.5 ${styles.bg}`}>
        <button onClick={() => setOpen(o => !o)} className="flex items-center gap-2 min-w-0 text-left flex-1">
          <ChevronDown className={`w-4 h-4 text-text-muted shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
          <span className="text-sm shrink-0">{variant.icon}</span>
          <div className="min-w-0">
            <p className="font-semibold text-sm text-on-surface truncate">{variant.label}</p>
            <p className="text-xs text-text-muted truncate">{variant.description}</p>
          </div>
        </button>
        <div className="flex items-center gap-1 shrink-0">
          <button onClick={copy} title="Copiar"
            className="p-1.5 text-text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
            {copied ? <Check className="w-4 h-4 text-verified-green" /> : <Copy className="w-4 h-4" />}
          </button>
          <button onClick={() => downloadTxt(`citacion-${variant.key}-${slug}.txt`, text)} title="Descargar TXT"
            className="p-1.5 text-text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>
      {open && (
        <pre className="text-xs text-on-surface bg-surface-container-lowest p-3 whitespace-pre-wrap break-words max-h-80 overflow-y-auto font-mono leading-relaxed border-t border-border-subtle">
          {text || 'Completa el TXT maestro para generar esta variante.'}
        </pre>
      )}
    </div>
  );
}

// ── Generated variants block (shared) ─────────────────────────────
function VariantsBlock({ master }: { master: CitationMasterData }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <FileText className="w-4 h-4 text-primary" />
        <h4 className="text-sm font-semibold text-on-surface">Variantes de citación generadas</h4>
      </div>
      <p className="text-xs text-text-muted">
        Se generan automáticamente desde el TXT maestro. Cópialas o descárgalas según lo que acepte cada directorio.
      </p>
      {CITATION_VARIANTS.map(v => (
        <VariantCard key={v.key} variant={v} master={master} />
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// AGENCY — editable master form + live variants
// ═══════════════════════════════════════════════════════════════════
export function CitationMasterForm({ deliverable, token, onSaved }: {
  deliverable: DeliverableResult; token: string; onSaved: () => void;
}) {
  const [master, setMaster] = useState<CitationMasterData>(normalizeMaster(deliverable.data));

  // Resync local state when the deliverable data actually changes (e.g. after
  // a successful save the parent reloads from the API). Using JSON.stringify
  // ensures we only resync on real data changes — not every parent re-render —
  // so in-flight edits aren't overwritten by an unrelated load().
  useEffect(() => {
    setMaster(normalizeMaster(deliverable.data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deliverable.id, JSON.stringify(deliverable.data)]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);
  const [open, setOpen]     = useState(false);

  const f = <K extends keyof CitationMasterData>(k: K, v: CitationMasterData[K]) =>
    setMaster(p => ({ ...p, [k]: v }));
  const fs = (k: keyof CitationMasterData['social'], v: string) =>
    setMaster(p => ({ ...p, social: { ...p.social, [k]: v } }));

  const handleSave = async (complete: boolean) => {
    setSaving(true);
    await fetch(`${API_URL}/agency-dashboard/deliverables/${deliverable.id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: master, status: complete ? 'completed' : 'in_progress' }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    onSaved();
  };

  const statusCls = deliverable.status === 'completed'
    ? 'bg-verified-green/10 text-verified-green border-verified-green/20'
    : deliverable.status === 'in_progress'
      ? 'bg-rating-gold/10 text-rating-gold border-rating-gold/20'
      : 'bg-surface-container text-text-muted border-border-subtle';

  return (
    <div className="rounded-xl border border-primary/30 overflow-hidden self-start sm:col-span-2 xl:col-span-4">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-2 px-3 py-3 bg-primary/5 hover:bg-primary/10 transition-colors text-left">
        <div className="flex items-center gap-2 min-w-0">
          <ChevronDown className={`w-4 h-4 text-text-muted shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
          <span className="text-base shrink-0">🗂️</span>
          <span className="font-medium text-sm text-on-surface truncate">TXT Maestro de Citaciones</span>
        </div>
        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full border shrink-0 ${statusCls}`}>
          {{ pending: 'Pendiente', in_progress: 'En curso', completed: 'Listo' }[deliverable.status] ?? deliverable.status}
        </span>
      </button>

      {open && (
        <div className="p-4 bg-surface-container-lowest border-t border-border-subtle space-y-5">
          <p className="text-xs text-text-muted">
            Completa el TXT maestro con los datos del negocio. Las 3 variantes de citación (completa, parcial y referencial)
            se generan automáticamente al pie.
          </p>

          {/* NAP / basics */}
          <div>
            <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Información general (NAP)</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label className={lbl}>Nombre del negocio</label><input className={ic} value={master.businessName} onChange={e => f('businessName', e.target.value)} /></div>
              <div><label className={lbl}>Categoría / Tipo</label><input className={ic} value={master.category} onChange={e => f('category', e.target.value)} placeholder="Nail Salon / Beauty Spa" /></div>
              <div><label className={lbl}>Dirección</label><input className={ic} value={master.address} onChange={e => f('address', e.target.value)} placeholder="3999 Austell Rd Ste 715" /></div>
              <div className="grid grid-cols-3 gap-2">
                <div><label className={lbl}>Ciudad</label><input className={ic} value={master.city} onChange={e => f('city', e.target.value)} /></div>
                <div><label className={lbl}>Estado</label><input className={ic} value={master.state} onChange={e => f('state', e.target.value)} /></div>
                <div><label className={lbl}>ZIP</label><input className={ic} value={master.zip} onChange={e => f('zip', e.target.value)} /></div>
              </div>
              <div><label className={lbl}>Teléfono</label><input className={ic} value={master.phone} onChange={e => f('phone', e.target.value)} /></div>
              <div><label className={lbl}>Email</label><input className={ic} value={master.email} onChange={e => f('email', e.target.value)} /></div>
              <div><label className={lbl}>Sitio web</label><input className={ic} value={master.website} onChange={e => f('website', e.target.value)} /></div>
              <div><label className={lbl}>URL Google Business Profile</label><input className={ic} value={master.gbpUrl} onChange={e => f('gbpUrl', e.target.value)} /></div>
              <div><label className={lbl}>Métodos de pago</label><input className={ic} value={master.payments} onChange={e => f('payments', e.target.value)} placeholder="Cash, Visa, Mastercard..." /></div>
              <div><label className={lbl}>Año de fundación</label><input className={ic} value={master.initYear} onChange={e => f('initYear', e.target.value)} /></div>
              <div className="sm:col-span-2"><label className={lbl}>Slogan</label><input className={ic} value={master.slogan} onChange={e => f('slogan', e.target.value)} /></div>
              <div className="sm:col-span-2"><label className={lbl}>Horario (un día por línea)</label><textarea className={`${ic} resize-none`} rows={3} value={master.workHours} onChange={e => f('workHours', e.target.value)} placeholder={'Lunes 10:00 AM - 7:00 PM\nMartes 10:00 AM - 7:00 PM'} /></div>
            </div>
          </div>

          {/* Descriptions */}
          <div>
            <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Descripción</h4>
            <div className="space-y-3">
              <div><label className={lbl}>Descripción corta</label><textarea className={`${ic} resize-none`} rows={2} value={master.shortDescription} onChange={e => f('shortDescription', e.target.value)} /></div>
              <div><label className={lbl}>Descripción larga</label><textarea className={`${ic} resize-none`} rows={4} value={master.longDescription} onChange={e => f('longDescription', e.target.value)} /></div>
            </div>
          </div>

          {/* Services + areas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={lbl}>Servicios (uno por línea o separados por coma)</label><textarea className={`${ic} resize-none`} rows={4} value={master.services} onChange={e => f('services', e.target.value)} /></div>
            <div><label className={lbl}>Áreas de servicio</label><textarea className={`${ic} resize-none`} rows={4} value={master.serviceAreas} onChange={e => f('serviceAreas', e.target.value)} /></div>
          </div>

          {/* Social media (backlinks) */}
          <div>
            <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Redes sociales (backlinks)</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label className={lbl}>Facebook</label><input className={ic} value={master.social.facebook} onChange={e => fs('facebook', e.target.value)} /></div>
              <div><label className={lbl}>Instagram</label><input className={ic} value={master.social.instagram} onChange={e => fs('instagram', e.target.value)} /></div>
              <div><label className={lbl}>X (Twitter)</label><input className={ic} value={master.social.x} onChange={e => fs('x', e.target.value)} /></div>
              <div><label className={lbl}>TikTok</label><input className={ic} value={master.social.tiktok} onChange={e => fs('tiktok', e.target.value)} /></div>
              <div><label className={lbl}>YouTube</label><input className={ic} value={master.social.youtube} onChange={e => fs('youtube', e.target.value)} /></div>
              <div><label className={lbl}>LinkedIn</label><input className={ic} value={master.social.linkedin} onChange={e => fs('linkedin', e.target.value)} /></div>
            </div>
          </div>

          {/* Content */}
          <div>
            <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Contenido</h4>
            <div className="space-y-3">
              <div><label className={lbl}>Reseñas destacadas</label><textarea className={`${ic} resize-none`} rows={3} value={master.reviews} onChange={e => f('reviews', e.target.value)} /></div>
              <div><label className={lbl}>Preguntas y respuestas</label><textarea className={`${ic} resize-none`} rows={3} value={master.qanda} onChange={e => f('qanda', e.target.value)} /></div>
              <div><label className={lbl}>Noticias y actualizaciones</label><textarea className={`${ic} resize-none`} rows={2} value={master.news} onChange={e => f('news', e.target.value)} /></div>
            </div>
          </div>

          {/* Keywords */}
          <div>
            <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Keywords y hashtags</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div><label className={lbl}>Palabras clave</label><textarea className={`${ic} resize-none`} rows={4} value={master.keywords} onChange={e => f('keywords', e.target.value)} /></div>
              <div><label className={lbl}>Meta keywords</label><textarea className={`${ic} resize-none`} rows={4} value={master.metaKeywords} onChange={e => f('metaKeywords', e.target.value)} /></div>
              <div><label className={lbl}>Hashtags</label><textarea className={`${ic} resize-none`} rows={4} value={master.hashtags} onChange={e => f('hashtags', e.target.value)} /></div>
            </div>
          </div>

          {/* Save buttons */}
          <div className="flex gap-2 pt-1">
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

          {/* Generated variants — live */}
          <div className="pt-4 border-t border-border-subtle">
            <VariantsBlock master={master} />
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// CLIENT — read-only variants
// ═══════════════════════════════════════════════════════════════════
export function CitationMasterView({ deliverable }: { deliverable: DeliverableResult }) {
  const master = normalizeMaster(deliverable.data);
  const [open, setOpen] = useState(false);
  const isCompleted = deliverable.status === 'completed';
  const hasData = !!master.businessName;

  const badgeCls = isCompleted
    ? 'bg-verified-green/10 text-verified-green border-verified-green/20'
    : 'bg-surface-container text-text-muted border-border-subtle';

  return (
    <div className="rounded-xl border border-primary/30 overflow-hidden self-start sm:col-span-2 xl:col-span-4">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-2 px-3 py-3 bg-primary/5 hover:bg-primary/10 transition-colors text-left">
        <div className="flex items-center gap-2 min-w-0">
          <ChevronDown className={`w-4 h-4 text-text-muted shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
          <span className="text-base shrink-0">🗂️</span>
          <span className="font-medium text-sm text-on-surface truncate">Citaciones del negocio</span>
        </div>
        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full border shrink-0 ${badgeCls}`}>
          {{ pending: 'Pendiente', in_progress: 'En curso', completed: 'Listo' }[deliverable.status] ?? deliverable.status}
        </span>
      </button>
      {open && (
        <div className="p-4 bg-surface-container-lowest border-t border-border-subtle">
          {hasData
            ? <VariantsBlock master={master} />
            : <p className="text-xs text-text-muted italic">La agencia aún no ha cargado el TXT maestro de citaciones.</p>}
        </div>
      )}
    </div>
  );
}
