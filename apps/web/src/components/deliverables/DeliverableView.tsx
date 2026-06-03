import { useState } from 'react';
import { Check, X, Clock, FileText, FileSpreadsheet, Image, Download, ExternalLink, ChevronDown } from 'lucide-react';
import { DELIVERABLE_BY_KEY } from '../../lib/deliverables';
import type { DeliverableType } from '../../lib/deliverables';

interface DeliverableResult {
  id: string;
  type: string;
  status: string;
  data: Record<string, any> | null;
}

// ── File helpers ──────────────────────────────────────────────────
function getFileIcon(mimeType: string) {
  if (mimeType?.includes('pdf'))
    return <FileText className="w-10 h-10 text-error/60" />;
  if (mimeType?.includes('spreadsheet') || mimeType?.includes('excel') || mimeType?.includes('csv'))
    return <FileSpreadsheet className="w-10 h-10 text-verified-green/60" />;
  if (mimeType?.includes('image'))
    return <Image className="w-10 h-10 text-tertiary/60" />;
  return <FileText className="w-10 h-10 text-primary/60" />;
}

function formatFileSize(bytes: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// ── NAP View ──────────────────────────────────────────────────────
function NapView({ data }: { data: Record<string, any> }) {
  const platforms = (data.platforms as Array<{ name: string; nameOk: boolean; addressOk: boolean; phoneOk: boolean }>) ?? [];
  const score = (data.consistencyScore as number) ?? 0;
  const scoreColor = score >= 80 ? 'text-verified-green' : score >= 50 ? 'text-rating-gold' : 'text-error';

  return (
    <div className="space-y-4 text-sm">
      {/* NAP data */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { label: 'Nombre', value: data.businessName as string },
          { label: 'Dirección', value: data.address as string },
          { label: 'Teléfono', value: data.phone as string },
        ].map(({ label, value }) => value ? (
          <div key={label} className="bg-surface-container p-3 rounded-lg">
            <p className="text-xs text-text-muted mb-0.5">{label}</p>
            <p className="font-medium text-on-surface">{value}</p>
          </div>
        ) : null)}
      </div>

      {/* Score */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-text-muted">Score de consistencia NAP</span>
          <span className={`font-bold ${scoreColor}`}>{score}%</span>
        </div>
        <div className="h-2.5 bg-surface-container rounded-full overflow-hidden">
          <div className={`h-full rounded-full transition-all ${score >= 80 ? 'bg-verified-green' : score >= 50 ? 'bg-rating-gold' : 'bg-error'}`}
            style={{ width: `${score}%` }} />
        </div>
      </div>

      {/* Platforms table */}
      {platforms.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border-subtle">
                <th className="text-left text-text-muted font-medium py-1.5 pr-4">Plataforma</th>
                <th className="text-center text-text-muted font-medium py-1.5 px-2">Nombre</th>
                <th className="text-center text-text-muted font-medium py-1.5 px-2">Dirección</th>
                <th className="text-center text-text-muted font-medium py-1.5 px-2">Teléfono</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {platforms.map((p, i) => (
                <tr key={i}>
                  <td className="py-1.5 pr-4 font-medium text-on-surface">{p.name}</td>
                  {(['nameOk', 'addressOk', 'phoneOk'] as const).map(f => (
                    <td key={f} className="text-center py-1.5 px-2">
                      {p[f]
                        ? <Check className="w-4 h-4 text-verified-green mx-auto" />
                        : <X className="w-4 h-4 text-error mx-auto" />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Issues / recommendations */}
      {data.issuesFound && (
        <div className="bg-error/5 border border-error/15 rounded-lg p-3">
          <p className="text-xs font-semibold text-error mb-1">Problemas encontrados</p>
          <p className="text-xs text-on-surface whitespace-pre-line">{data.issuesFound as string}</p>
        </div>
      )}
      {data.recommendations && (
        <div className="bg-verified-green/5 border border-verified-green/15 rounded-lg p-3">
          <p className="text-xs font-semibold text-verified-green mb-1">Recomendaciones</p>
          <p className="text-xs text-on-surface whitespace-pre-line">{data.recommendations as string}</p>
        </div>
      )}
    </div>
  );
}

// ── Content List View ─────────────────────────────────────────────
function ContentListView({ data }: { data: Record<string, any> }) {
  const items = (data.items as Array<{ title: string; platform: string; date: string; status: string }>) ?? [];
  const statusCls: Record<string, string> = {
    published: 'bg-verified-green/10 text-verified-green',
    scheduled: 'bg-tertiary/10 text-tertiary',
    draft:     'bg-surface-container text-text-muted',
  };
  const statusLabel: Record<string, string> = { published: 'Publicado', scheduled: 'Programado', draft: 'Borrador' };

  if (!items.length) return <p className="text-xs text-text-muted italic">Sin ítems registrados</p>;

  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={i} className="flex items-center justify-between gap-3 p-2.5 bg-surface-container rounded-lg text-sm">
          <div className="flex-1 min-w-0">
            <p className="font-medium text-on-surface truncate">{it.title || 'Sin título'}</p>
            <p className="text-xs text-text-muted">{it.platform}{it.date && ` · ${it.date}`}</p>
          </div>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${statusCls[it.status] ?? 'bg-surface-container text-text-muted'}`}>
            {statusLabel[it.status] ?? it.status}
          </span>
        </div>
      ))}
    </div>
  );
}

// ── Link List View ────────────────────────────────────────────────
function LinkListView({ data }: { data: Record<string, any> }) {
  const items = (data.items as Array<{ domain: string; anchorText: string; type: string; status: string }>) ?? [];
  const statusCls: Record<string, string> = {
    live:     'bg-verified-green/10 text-verified-green',
    pending:  'bg-rating-gold/10 text-rating-gold',
    rejected: 'bg-error/10 text-error',
  };
  const statusLabel: Record<string, string> = { live: 'Activo', pending: 'Pendiente', rejected: 'Rechazado' };

  if (!items.length) return <p className="text-xs text-text-muted italic">Sin enlaces registrados</p>;

  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={i} className="flex items-center justify-between gap-3 p-2.5 bg-surface-container rounded-lg text-sm">
          <div className="flex-1 min-w-0">
            <p className="font-medium text-on-surface truncate">{it.domain || 'Sin dominio'}</p>
            {it.anchorText && <p className="text-xs text-text-muted truncate">Ancla: {it.anchorText}</p>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-text-muted uppercase">{it.type}</span>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusCls[it.status] ?? 'bg-surface-container text-text-muted'}`}>
              {statusLabel[it.status] ?? it.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Audit Document View ───────────────────────────────────────────
function AuditDocumentView({ data }: { data: Record<string, any> }) {
  const fileName = data.fileName as string | undefined;
  const fileUrl  = data.fileUrl  as string | undefined;
  const fileSize = data.fileSize as number | undefined;
  const mimeType = data.mimeType as string | undefined;
  const notes    = data.notes    as string | undefined;

  if (!fileName && !fileUrl) {
    return (
      <p className="text-xs text-text-muted italic">
        La agencia aún no ha subido el documento de esta auditoría.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {/* Document card */}
      <div className="flex items-center gap-4 p-4 bg-surface-container rounded-xl border border-border-subtle">
        <div className="shrink-0">
          {getFileIcon(mimeType ?? '')}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-on-surface truncate">{fileName}</p>
          {fileSize ? (
            <p className="text-xs text-text-muted mt-0.5">{formatFileSize(fileSize)}</p>
          ) : null}
        </div>
        {fileUrl && (
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs font-semibold bg-primary text-on-primary px-3 py-1.5 rounded-lg hover:bg-primary-container transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Descargar
            </a>
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 text-text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
              title="Abrir en nueva pestaña"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        )}
      </div>

      {/* Agency notes */}
      {notes && (
        <div className="bg-surface-container-lowest border border-border-subtle rounded-lg p-3">
          <p className="text-xs font-semibold text-text-muted mb-1">Notas de la agencia</p>
          <p className="text-xs text-on-surface whitespace-pre-line leading-relaxed">{notes}</p>
        </div>
      )}
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────
export function DeliverableView({ deliverable }: { deliverable: DeliverableResult }) {
  const def = DELIVERABLE_BY_KEY[deliverable.type as DeliverableType];
  const data = (deliverable.data as Record<string, any>) ?? {};
  const isPending   = deliverable.status === 'pending';
  const isCompleted = deliverable.status === 'completed';
  const [open, setOpen] = useState(false);

  const isAudit = def?.isAudit === true;
  const isNap   = deliverable.type === 'nap_analysis_before' || deliverable.type === 'nap_analysis_after';
  const isLinks = deliverable.type === 'backlinks_generated' || deliverable.type === 'citations_generated';

  const badgeCls = isCompleted
    ? 'bg-verified-green/10 text-verified-green border-verified-green/20'
    : isPending
      ? 'bg-surface-container text-text-muted border-border-subtle'
      : 'bg-rating-gold/10 text-rating-gold border-rating-gold/20';

  return (
    <div className="rounded-xl border border-border-subtle overflow-hidden self-start">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-2 px-3 py-3 bg-surface-container hover:bg-surface-container-high transition-colors text-left">
        <div className="flex items-center gap-2 min-w-0">
          <ChevronDown className={`w-4 h-4 text-text-muted shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
          <span className="text-base shrink-0">{def?.icon ?? '📦'}</span>
          <span className="font-medium text-sm text-on-surface truncate">{def?.label ?? deliverable.type}</span>
          {isAudit && open && (
            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full border border-primary/20 shrink-0">
              Documento
            </span>
          )}
        </div>
        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full border flex items-center gap-1 shrink-0 ${badgeCls}`}>
          {isCompleted ? <Check className="w-3 h-3" /> : isPending ? <Clock className="w-3 h-3" /> : null}
          {{ pending: 'Pendiente', in_progress: 'En curso', completed: 'Listo' }[deliverable.status] ?? deliverable.status}
        </span>
      </button>

      {open && (
        <div className="p-4 bg-surface-container-lowest border-t border-border-subtle">
          {isPending && !isAudit ? (
            <p className="text-xs text-text-muted italic">La agencia aún no ha subido los resultados de este entregable.</p>
          ) : (
            <>
              {isAudit  && <AuditDocumentView data={data} />}
              {!isAudit && isNap   && <NapView data={data} />}
              {!isAudit && isLinks && <LinkListView data={data} />}
              {!isAudit && !isNap && !isLinks && <ContentListView data={data} />}
            </>
          )}
        </div>
      )}
    </div>
  );
}
