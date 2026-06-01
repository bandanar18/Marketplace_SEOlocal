import { Check, X, Clock } from 'lucide-react';
import { DELIVERABLE_BY_KEY } from '../../lib/deliverables';
import type { DeliverableType } from '../../lib/deliverables';

interface DeliverableResult {
  id: string;
  type: string;
  status: string;
  data: Record<string, any> | null;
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

// ── Main ──────────────────────────────────────────────────────────
export function DeliverableView({ deliverable }: { deliverable: DeliverableResult }) {
  const def = DELIVERABLE_BY_KEY[deliverable.type as DeliverableType];
  const data = (deliverable.data as Record<string, any>) ?? {};
  const isPending   = deliverable.status === 'pending';
  const isCompleted = deliverable.status === 'completed';

  const isNap   = deliverable.type === 'nap_analysis_before' || deliverable.type === 'nap_analysis_after';
  const isLinks = deliverable.type === 'backlinks_generated' || deliverable.type === 'citations_generated';

  const badgeCls = isCompleted
    ? 'bg-verified-green/10 text-verified-green border-verified-green/20'
    : isPending
      ? 'bg-surface-container text-text-muted border-border-subtle'
      : 'bg-rating-gold/10 text-rating-gold border-rating-gold/20';

  return (
    <div className="rounded-xl border border-border-subtle overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-surface-container border-b border-border-subtle">
        <div className="flex items-center gap-2">
          <span className="text-base">{def?.icon ?? '📦'}</span>
          <span className="font-medium text-sm text-on-surface">{def?.label ?? deliverable.type}</span>
        </div>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full border flex items-center gap-1 ${badgeCls}`}>
          {isCompleted ? <Check className="w-3 h-3" /> : isPending ? <Clock className="w-3 h-3" /> : null}
          {{ pending: 'Pendiente', in_progress: 'En progreso', completed: 'Completado' }[deliverable.status] ?? deliverable.status}
        </span>
      </div>

      <div className="p-4 bg-surface-container-lowest">
        {isPending ? (
          <p className="text-xs text-text-muted italic">La agencia aún no ha subido los resultados de este entregable.</p>
        ) : (
          <>
            {isNap   && <NapView data={data} />}
            {isLinks && <LinkListView data={data} />}
            {!isNap && !isLinks && <ContentListView data={data} />}
          </>
        )}
      </div>
    </div>
  );
}
