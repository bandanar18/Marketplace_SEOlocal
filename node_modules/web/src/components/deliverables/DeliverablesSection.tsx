import { useState, type ReactNode } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { DELIVERABLE_BY_KEY, CATEGORY_LABELS, type DeliverableCategory } from '../../lib/deliverables';

interface Item { id: string; type: string; status: string; data: Record<string, unknown> | null }

// Render order of category groups
const GROUP_ORDER: DeliverableCategory[] = ['grid', 'citations', 'content', 'analysis', 'offpage', 'audit'];

function categoryOf(type: string): DeliverableCategory {
  return DELIVERABLE_BY_KEY[type as keyof typeof DELIVERABLE_BY_KEY]?.category ?? 'audit';
}

// ── Single collapsible category group ─────────────────────────────
function Group({ label, items, renderItem, defaultOpen }: {
  label: string; items: Item[]; renderItem: (dr: Item) => ReactNode; defaultOpen: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const done = items.filter(i => i.status === 'completed').length;
  const allDone = done === items.length && items.length > 0;

  return (
    <div className="rounded-xl border border-border-subtle overflow-hidden">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-2 px-4 py-2.5 bg-surface-container hover:bg-surface-container-high transition-colors text-left">
        <div className="flex items-center gap-2 min-w-0">
          <ChevronDown className={`w-4 h-4 text-text-muted shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
          <span className="font-semibold text-sm text-on-surface truncate">{label}</span>
        </div>
        <span className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${
          allDone ? 'bg-verified-green/10 text-verified-green' : 'bg-surface-container-high text-text-muted'
        }`}>
          {allDone && <Check className="w-3 h-3" />}
          {done}/{items.length}
        </span>
      </button>
      {open && (
        <div className="p-3 bg-surface-container-lowest border-t border-border-subtle">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
            {items.map(renderItem)}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Grouped, compact deliverables section ─────────────────────────
export function DeliverablesSection({ results, renderItem, defaultOpen = false }: {
  results: Item[];
  renderItem: (dr: Item) => ReactNode;
  defaultOpen?: boolean;
}) {
  if (!results || results.length === 0) return null;

  const groups = GROUP_ORDER
    .map(cat => ({ cat, items: results.filter(r => categoryOf(r.type) === cat) }))
    .filter(g => g.items.length > 0);

  return (
    <div className="space-y-2">
      {groups.map(g => (
        <Group key={g.cat} label={CATEGORY_LABELS[g.cat]} items={g.items}
          renderItem={renderItem} defaultOpen={defaultOpen} />
      ))}
    </div>
  );
}
