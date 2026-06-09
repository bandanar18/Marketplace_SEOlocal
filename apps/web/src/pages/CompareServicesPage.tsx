import { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Scale, ChevronLeft, CheckCircle, XCircle, X, Trophy, Star, Clock, RefreshCw, ShoppingCart } from 'lucide-react';
import { API_URL } from '../context/AuthContext';
import { useCompare } from '../context/CompareContext';
import { useCart } from '../context/CartContext';
import { DELIVERABLE_BY_KEY, type DeliverableType } from '../lib/deliverables';

interface Service {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  price: string | number;
  currency: string;
  duration?: string;
  isRecurring: boolean;
  recurringCycle?: string;
  deliverables?: string[];
  agencyProfile: { agencyName: string; agencySlug: string; ratingAverage: string | number };
  template?: { name: string; category?: { name: string } };
}

function findBestIdx(values: (number | null)[], mode: 'max' | 'min'): number {
  let best = -1;
  let bestValue: number | null = null;
  values.forEach((v, i) => {
    if (v === null) return;
    if (bestValue === null || (mode === 'max' ? v > bestValue : v < bestValue)) {
      bestValue = v; best = i;
    }
  });
  return best;
}

// Friendly label for a deliverable key. Falls back to humanizing unknown keys.
function deliverableLabel(key: string): { icon: string; label: string } {
  const def = DELIVERABLE_BY_KEY[key as DeliverableType];
  if (def) return { icon: def.icon, label: def.label };
  // Old free-text deliverables (no structured key) — show as plain text
  return { icon: '•', label: key };
}

export function CompareServicesPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { services: ctxSlugs, remove } = useCompare();

  const slugs = (params.get('slugs') ?? ctxSlugs.join(',')).split(',').map(s => s.trim()).filter(Boolean);

  const [services, setServices] = useState<(Service | null)[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slugs.length) { setLoading(false); return; }
    setLoading(true);
    Promise.all(
      slugs.map(async slug => {
        try {
          const res = await fetch(`${API_URL}/catalog/service/${slug}`);
          if (!res.ok) return null;
          return (await res.json()) as Service;
        } catch { return null; }
      })
    ).then(list => { setServices(list); setLoading(false); });
  }, [slugs.join(',')]); // eslint-disable-line

  if (!slugs.length) return (
    <div className="container mx-auto px-4 py-16 text-center">
      <Scale className="w-12 h-12 mx-auto text-text-muted mb-3" />
      <h1 className="text-xl font-bold text-on-surface mb-1">No hay servicios para comparar</h1>
      <p className="text-text-muted mb-6">Selecciona al menos 2 servicios desde el catálogo para comparar lado a lado.</p>
      <Link to="/servicios" className="bg-primary text-on-primary text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary-container transition-colors">
        Ir al catálogo
      </Link>
    </div>
  );

  if (loading) return (
    <div className="container mx-auto px-4 py-16 text-center text-text-muted">
      <span className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto block mb-3" />
      Cargando comparación...
    </div>
  );

  const valid = services.map((s, i) => ({ s, slug: slugs[i] })).filter(x => x.s) as { s: Service; slug: string }[];
  if (valid.length === 0) return (
    <div className="container mx-auto px-4 py-16 text-center">
      <p className="text-text-muted">No se pudieron cargar los servicios.</p>
    </div>
  );

  // Union of all deliverable keys, in a consistent order:
  // 1. Known structured types (in DELIVERABLE_BY_KEY) come first, sorted by category then label
  // 2. Free-text fallbacks come last
  const allKeys = Array.from(new Set(valid.flatMap(v => v.s.deliverables ?? [])));
  allKeys.sort((a, b) => {
    const da = DELIVERABLE_BY_KEY[a as DeliverableType];
    const db = DELIVERABLE_BY_KEY[b as DeliverableType];
    if (da && !db) return -1;
    if (!da && db) return 1;
    if (!da && !db) return a.localeCompare(b);
    return da!.label.localeCompare(db!.label);
  });

  const prices  = valid.map(({ s }) => Number(s.price) || 0);
  const ratings = valid.map(({ s }) => Number(s.agencyProfile.ratingAverage) || 0);
  const counts  = valid.map(({ s }) => (s.deliverables ?? []).length);

  const bestPrice   = findBestIdx(prices, 'min');
  const bestRating  = findBestIdx(ratings, 'max');
  const bestCount   = findBestIdx(counts, 'max');

  const removeCol = (slug: string) => {
    remove('services', slug);
    const remaining = slugs.filter(s => s !== slug);
    if (remaining.length === 0) navigate('/servicios');
    else navigate(`/comparar/servicios?slugs=${remaining.join(',')}`, { replace: true });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex items-center gap-2 text-xs text-text-muted mb-3">
        <button onClick={() => navigate(-1)} className="hover:text-primary flex items-center gap-1">
          <ChevronLeft className="w-3 h-3" /> Volver
        </button>
      </div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <Scale className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-on-surface">Comparar servicios</h1>
            <p className="text-xs text-text-muted">{valid.length} servicio{valid.length !== 1 ? 's' : ''} lado a lado</p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border-subtle bg-surface-container-lowest">
        <table className="w-full text-sm" style={{ minWidth: 220 + valid.length * 220 }}>
          <thead>
            <tr>
              <th className="w-52 sticky left-0 bg-surface-container-lowest z-10 border-r border-border-subtle p-4 text-left text-xs text-text-muted uppercase tracking-wider">Atributo</th>
              {valid.map(({ s, slug }) => (
                <th key={slug} className="p-4 align-top min-w-[220px]">
                  <div className="flex items-start justify-between gap-1.5">
                    <div className="text-left flex-1 min-w-0">
                      <p className="text-xs text-text-muted uppercase tracking-wider mb-1">{s.template?.category?.name}</p>
                      <Link to={`/servicios/${slug}`} className="block font-bold text-on-surface hover:text-primary leading-tight">
                        {s.title}
                      </Link>
                      <Link to={`/agencias/${s.agencyProfile.agencySlug}`} className="block text-xs text-text-muted hover:text-primary mt-1 truncate">
                        {s.agencyProfile.agencyName}
                      </Link>
                    </div>
                    <button onClick={() => removeCol(slug)} title="Quitar"
                      className="p-1 text-text-muted hover:text-error hover:bg-error/10 rounded-md shrink-0">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            <Row label="💰 Precio">
              {valid.map(({ s, slug }, i) =>
                <Cell key={slug} highlight={i === bestPrice}>
                  <span className="text-lg font-bold text-on-surface">${Number(s.price).toFixed(0)} <span className="text-xs text-text-muted font-normal">{s.currency}</span></span>
                </Cell>
              )}
            </Row>

            <Row label="🔄 Tipo">
              {valid.map(({ s, slug }) =>
                <Cell key={slug}>
                  {s.isRecurring
                    ? <span className="inline-flex items-center gap-1 text-tertiary text-xs font-medium bg-tertiary/10 px-2 py-0.5 rounded-full">
                        <RefreshCw className="w-3 h-3" /> Recurrente {s.recurringCycle ? `(${s.recurringCycle})` : ''}
                      </span>
                    : <span className="text-text-muted text-xs">Único</span>}
                </Cell>
              )}
            </Row>

            <Row label="⏱ Duración">
              {valid.map(({ s, slug }) =>
                <Cell key={slug}>
                  {s.duration
                    ? <span className="inline-flex items-center gap-1 text-on-surface"><Clock className="w-3.5 h-3.5 text-text-muted" /> {s.duration}</span>
                    : <span className="text-text-muted">—</span>}
                </Cell>
              )}
            </Row>

            <Row label="⭐ Rating agencia">
              {valid.map(({ s, slug }, i) =>
                <Cell key={slug} highlight={i === bestRating}>
                  <span className="inline-flex items-center gap-1 font-semibold text-on-surface">
                    <Star className="w-4 h-4 text-rating-gold fill-rating-gold" />
                    {Number(s.agencyProfile.ratingAverage).toFixed(1)}
                  </span>
                </Cell>
              )}
            </Row>

            <Row label="📦 Total entregables">
              {valid.map(({ slug }, i) =>
                <Cell key={slug} highlight={i === bestCount}>
                  <span className="font-medium text-on-surface">{counts[i]}</span>
                </Cell>
              )}
            </Row>

            <Row label="📝 Descripción">
              {valid.map(({ s, slug }) =>
                <Cell key={slug}>
                  <p className="text-xs text-text-muted line-clamp-3">{s.shortDescription}</p>
                </Cell>
              )}
            </Row>

            {/* Deliverables matrix */}
            {allKeys.length > 0 && (
              <tr>
                <th colSpan={valid.length + 1}
                  className="text-left text-xs font-semibold text-text-muted uppercase tracking-wider px-4 pt-6 pb-2 sticky left-0 bg-surface-container-lowest">
                  Entregables incluidos
                </th>
              </tr>
            )}
            {allKeys.map(key => {
              const def = deliverableLabel(key);
              return (
                <Row key={key} label={`${def.icon} ${def.label}`}>
                  {valid.map(({ s, slug }) => {
                    const has = (s.deliverables ?? []).includes(key);
                    return (
                      <Cell key={slug}>
                        {has
                          ? <CheckCircle className="w-5 h-5 text-verified-green" />
                          : <XCircle className="w-5 h-5 text-outline-variant" />}
                      </Cell>
                    );
                  })}
                </Row>
              );
            })}

            <Row label="🎯 Acción">
              {valid.map(({ s, slug }) =>
                <Cell key={slug}>
                  <button onClick={() => addToCart({
                    serviceId: s.id, title: s.title, price: Number(s.price), quantity: 1,
                    agencyName: s.agencyProfile.agencyName,
                  })}
                    className="inline-flex items-center gap-1 bg-primary text-on-primary text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-primary-container transition-colors">
                    <ShoppingCart className="w-3.5 h-3.5" /> Agregar
                  </button>
                </Cell>
              )}
            </Row>
          </tbody>
        </table>
      </div>

      {/* Winner summary */}
      <div className="mt-6 flex flex-wrap gap-2 text-xs">
        {bestPrice >= 0 && (
          <span className="inline-flex items-center gap-1 bg-verified-green/10 text-verified-green border border-verified-green/20 px-2.5 py-1 rounded-full">
            <Trophy className="w-3 h-3" /> Más económico: <b>{valid[bestPrice].s.title}</b>
          </span>
        )}
        {bestRating >= 0 && (
          <span className="inline-flex items-center gap-1 bg-rating-gold/10 text-rating-gold border border-rating-gold/20 px-2.5 py-1 rounded-full">
            <Trophy className="w-3 h-3" /> Mejor rating: <b>{valid[bestRating].s.title}</b>
          </span>
        )}
        {bestCount >= 0 && counts[bestCount] > 0 && (
          <span className="inline-flex items-center gap-1 bg-tertiary/10 text-tertiary border border-tertiary/20 px-2.5 py-1 rounded-full">
            <Trophy className="w-3 h-3" /> Más completo: <b>{valid[bestCount].s.title}</b> ({counts[bestCount]} entregables)
          </span>
        )}
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr className="hover:bg-surface-container/30">
      <th className="sticky left-0 bg-surface-container-lowest z-10 border-r border-border-subtle p-4 text-left text-xs font-medium text-text-muted">{label}</th>
      {children}
    </tr>
  );
}

function Cell({ children, highlight }: { children: React.ReactNode; highlight?: boolean }) {
  return (
    <td className={`p-4 ${highlight ? 'bg-verified-green/5 ring-1 ring-inset ring-verified-green/30' : ''}`}>
      {children}
    </td>
  );
}
