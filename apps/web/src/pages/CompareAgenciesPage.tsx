import { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  Scale, ChevronLeft, CheckCircle, XCircle, MapPin, Phone, Globe,
  Star, X, Trophy,
} from 'lucide-react';
import { API_URL } from '../context/AuthContext';
import { useCompare } from '../context/CompareContext';

interface Agency {
  id: string;
  agencyName: string;
  agencySlug: string;
  agencyDescription?: string;
  verificationStatus: string;
  ratingAverage: string | number;
  ratingCount: number;
  storefront?: { publicTitle?: string; shortDescription?: string };
  gbpProfile?: { city?: string; state?: string; primaryPhone?: string; websiteUrl?: string };
  servicePackages?: Array<{ price: string | number; status: string }>;
}

// ── Highlighters: mark the best column per metric ────────────────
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

export function CompareAgenciesPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { agencies: ctxSlugs, remove } = useCompare();

  // Resolve slugs from URL ?slugs=... or fallback to context
  const slugs = (params.get('slugs') ?? ctxSlugs.join(',')).split(',').map(s => s.trim()).filter(Boolean);

  const [agencies, setAgencies] = useState<(Agency | null)[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slugs.length) { setLoading(false); return; }
    setLoading(true);
    Promise.all(
      slugs.map(async slug => {
        try {
          const res = await fetch(`${API_URL}/agencies/${slug}`);
          if (!res.ok) return null;
          return (await res.json()) as Agency;
        } catch { return null; }
      })
    ).then(list => { setAgencies(list); setLoading(false); });
  }, [slugs.join(',')]); // eslint-disable-line

  if (!slugs.length) return (
    <div className="container mx-auto px-4 py-16 text-center">
      <Scale className="w-12 h-12 mx-auto text-text-muted mb-3" />
      <h1 className="text-xl font-bold text-on-surface mb-1">No hay agencias para comparar</h1>
      <p className="text-text-muted mb-6">Selecciona al menos 2 agencias desde el directorio para comparar lado a lado.</p>
      <Link to="/agencias" className="bg-primary text-on-primary text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary-container transition-colors">
        Ir al directorio
      </Link>
    </div>
  );

  if (loading) return (
    <div className="container mx-auto px-4 py-16 text-center text-text-muted">
      <span className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto block mb-3" />
      Cargando comparación...
    </div>
  );

  const valid = agencies.map((a, i) => ({ a, slug: slugs[i] })).filter(x => x.a) as { a: Agency; slug: string }[];
  if (valid.length === 0) return (
    <div className="container mx-auto px-4 py-16 text-center">
      <p className="text-text-muted">No se pudieron cargar las agencias.</p>
    </div>
  );

  // Compute metrics per column
  const ratings   = valid.map(({ a }) => Number(a.ratingAverage) || 0);
  const reviews   = valid.map(({ a }) => a.ratingCount || 0);
  const services  = valid.map(({ a }) => (a.servicePackages ?? []).filter(s => s.status === 'active').length);
  const avgPrices = valid.map(({ a }) => {
    const active = (a.servicePackages ?? []).filter(s => s.status === 'active');
    if (!active.length) return null;
    return active.reduce((sum, s) => sum + Number(s.price), 0) / active.length;
  });

  const bestRating  = findBestIdx(ratings, 'max');
  const bestReviews = findBestIdx(reviews, 'max');
  const bestServ    = findBestIdx(services, 'max');
  const bestPrice   = findBestIdx(avgPrices, 'min');

  const removeCol = (slug: string) => {
    remove('agencies', slug);
    const remaining = slugs.filter(s => s !== slug);
    if (remaining.length === 0) navigate('/agencias');
    else navigate(`/comparar/agencias?slugs=${remaining.join(',')}`, { replace: true });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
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
            <h1 className="text-xl font-bold text-on-surface">Comparar agencias</h1>
            <p className="text-xs text-text-muted">{valid.length} agencia{valid.length !== 1 ? 's' : ''} lado a lado</p>
          </div>
        </div>
      </div>

      {/* Comparison table */}
      <div className="overflow-x-auto rounded-2xl border border-border-subtle bg-surface-container-lowest">
        <table className="w-full text-sm" style={{ minWidth: 200 + valid.length * 220 }}>
          <thead>
            <tr>
              <th className="w-44 sticky left-0 bg-surface-container-lowest z-10 border-r border-border-subtle p-4 text-left text-xs text-text-muted uppercase tracking-wider">Atributo</th>
              {valid.map(({ a, slug }) => (
                <th key={slug} className="p-4 align-top min-w-[220px]">
                  <div className="flex items-start justify-between gap-1.5">
                    <div className="text-left flex-1 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary font-bold flex items-center justify-center text-base mb-2">
                        {a.agencyName.slice(0, 2).toUpperCase()}
                      </div>
                      <Link to={`/agencias/${slug}`} className="block font-bold text-on-surface hover:text-primary truncate">
                        {a.agencyName}
                      </Link>
                      {a.gbpProfile?.city && (
                        <p className="text-xs text-text-muted mt-0.5 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {a.gbpProfile.city}{a.gbpProfile.state ? `, ${a.gbpProfile.state}` : ''}
                        </p>
                      )}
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
            <Row label="✅ Verificada">
              {valid.map(({ a, slug }) =>
                <Cell key={slug}>
                  {a.verificationStatus === 'verified'
                    ? <span className="text-verified-green inline-flex items-center gap-1"><CheckCircle className="w-4 h-4" /> Sí</span>
                    : <span className="text-text-muted inline-flex items-center gap-1"><XCircle className="w-4 h-4" /> No</span>}
                </Cell>
              )}
            </Row>

            <Row label="⭐ Rating">
              {valid.map(({ a, slug }, i) =>
                <Cell key={slug} highlight={i === bestRating}>
                  <span className="inline-flex items-center gap-1 font-semibold text-on-surface">
                    <Star className="w-4 h-4 text-rating-gold fill-rating-gold" />
                    {Number(a.ratingAverage).toFixed(1)}
                  </span>
                </Cell>
              )}
            </Row>

            <Row label="💬 # Reseñas">
              {valid.map(({ a, slug }, i) =>
                <Cell key={slug} highlight={i === bestReviews}>
                  <span className="font-medium text-on-surface">{a.ratingCount || 0}</span>
                </Cell>
              )}
            </Row>

            <Row label="📦 Servicios activos">
              {valid.map(({ slug }, i) =>
                <Cell key={slug} highlight={i === bestServ}>
                  <span className="font-medium text-on-surface">{services[i]}</span>
                </Cell>
              )}
            </Row>

            <Row label="💰 Precio promedio">
              {valid.map(({ slug }, i) =>
                <Cell key={slug} highlight={i === bestPrice}>
                  {avgPrices[i] !== null
                    ? <span className="font-medium text-on-surface">${avgPrices[i]!.toFixed(0)}</span>
                    : <span className="text-text-muted">—</span>}
                </Cell>
              )}
            </Row>

            <Row label="📞 Teléfono">
              {valid.map(({ a, slug }) =>
                <Cell key={slug}>
                  {a.gbpProfile?.primaryPhone
                    ? <a href={`tel:${a.gbpProfile.primaryPhone}`} className="inline-flex items-center gap-1 text-on-surface hover:text-primary">
                        <Phone className="w-3.5 h-3.5" /> {a.gbpProfile.primaryPhone}
                      </a>
                    : <span className="text-text-muted">—</span>}
                </Cell>
              )}
            </Row>

            <Row label="🌐 Sitio web">
              {valid.map(({ a, slug }) =>
                <Cell key={slug}>
                  {a.gbpProfile?.websiteUrl
                    ? <a href={a.gbpProfile.websiteUrl} target="_blank" rel="noreferrer"
                        className="inline-flex items-center gap-1 text-primary hover:underline truncate max-w-[200px]">
                        <Globe className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">{a.gbpProfile.websiteUrl.replace(/^https?:\/\//, '')}</span>
                      </a>
                    : <span className="text-text-muted">—</span>}
                </Cell>
              )}
            </Row>

            <Row label="📝 Descripción">
              {valid.map(({ a, slug }) =>
                <Cell key={slug}>
                  <p className="text-xs text-text-muted line-clamp-3">{a.agencyDescription || a.storefront?.shortDescription || '—'}</p>
                </Cell>
              )}
            </Row>

            <Row label="🎯 Acción">
              {valid.map(({ slug }) =>
                <Cell key={slug}>
                  <Link to={`/agencias/${slug}`}
                    className="inline-flex items-center gap-1 bg-primary text-on-primary text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-primary-container transition-colors">
                    Ver perfil
                  </Link>
                </Cell>
              )}
            </Row>
          </tbody>
        </table>
      </div>

      {/* Winner summary */}
      <div className="mt-6 flex flex-wrap gap-2 text-xs">
        {bestRating >= 0 && (
          <span className="inline-flex items-center gap-1 bg-verified-green/10 text-verified-green border border-verified-green/20 px-2.5 py-1 rounded-full">
            <Trophy className="w-3 h-3" /> Mejor rating: <b>{valid[bestRating].a.agencyName}</b>
          </span>
        )}
        {bestPrice >= 0 && (
          <span className="inline-flex items-center gap-1 bg-tertiary/10 text-tertiary border border-tertiary/20 px-2.5 py-1 rounded-full">
            <Trophy className="w-3 h-3" /> Más económica: <b>{valid[bestPrice].a.agencyName}</b>
          </span>
        )}
      </div>
    </div>
  );
}

// ── Table cells ───────────────────────────────────────────────────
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
