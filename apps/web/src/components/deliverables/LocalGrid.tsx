import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, CircleMarker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Save, Check, ChevronDown, Search, Download, Plus, Crosshair, MapPin,
} from 'lucide-react';
import { API_URL } from '../../context/AuthContext';
import {
  normalizeGeoGrid, computeGridPoints, isCenterIndex, rankColor, rankLabel,
  computeARP, computeSoLV, gridToCsv, geocodeLocation, resizeRanks, NOT_FOUND,
  type GeoGridData, type LatLng,
} from '../../lib/localGrid';

interface DeliverableResult {
  id: string; type: string; status: string; data: Record<string, unknown> | null;
}
type Variant = 'local_pack' | 'heatmap';

const ic = 'w-full border border-border-subtle rounded-lg px-3 py-2 text-sm bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40';
const DISTANCES = [0.25, 0.5, 1, 2, 5];

// ── Numbered pin (local_pack) ─────────────────────────────────────
function makePinIcon(rank: number, isCenter: boolean): L.DivIcon {
  const color = rankColor(rank);
  const ring = isCenter ? 'box-shadow:0 0 0 3px #2563eb;' : '';
  return L.divIcon({
    className: '',
    html: `<div style="width:30px;height:30px;border-radius:50%;background:${color};${ring}
      display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;
      font-size:12px;border:2px solid #fff;">${rankLabel(rank)}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

// ── Map helpers (must live inside MapContainer) ───────────────────
function MapController({ center, open }: { center: LatLng; open: boolean }) {
  const map = useMap();
  useEffect(() => { map.setView([center.lat, center.lng]); }, [center.lat, center.lng]); // eslint-disable-line
  useEffect(() => {
    if (open) { const t = setTimeout(() => map.invalidateSize(), 60); return () => clearTimeout(t); }
  }, [open]); // eslint-disable-line
  return null;
}

function ClickSetCenter({ onSet }: { onSet: (c: LatLng) => void }) {
  useMapEvents({ click(e) { onSet({ lat: e.latlng.lat, lng: e.latlng.lng }); } });
  return null;
}

// ── Markers layer ─────────────────────────────────────────────────
function GridMarkers({ points, ranks, gridSize, variant, onPick }: {
  points: LatLng[]; ranks: number[]; gridSize: number; variant: Variant;
  onPick?: (i: number) => void;
}) {
  return (
    <>
      {points.map((p, i) => {
        const rank = ranks[i] ?? NOT_FOUND;
        const center = isCenterIndex(i, gridSize);
        if (variant === 'heatmap') {
          return (
            <CircleMarker key={i} center={[p.lat, p.lng]} radius={26}
              pathOptions={{ color: rankColor(rank), fillColor: rankColor(rank), fillOpacity: 0.45, weight: center ? 2 : 0, opacity: center ? 1 : 0 }}
              eventHandlers={onPick ? { click: () => onPick(i) } : undefined}>
            </CircleMarker>
          );
        }
        return (
          <Marker key={i} position={[p.lat, p.lng]} icon={makePinIcon(rank, center)}
            eventHandlers={onPick ? { click: () => onPick(i) } : undefined} />
        );
      })}
    </>
  );
}

// ── Summary block ─────────────────────────────────────────────────
function Summary({ ranks }: { ranks: number[] }) {
  const arp = computeARP(ranks);
  const solv = computeSoLV(ranks);
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="bg-surface-container rounded-lg p-3">
        <p className="text-[10px] uppercase tracking-wider text-text-muted">Average Rank (ARP)</p>
        <p className="text-2xl font-bold text-on-surface">{arp ? arp.toFixed(1) : '—'}</p>
      </div>
      <div className="bg-surface-container rounded-lg p-3">
        <p className="text-[10px] uppercase tracking-wider text-text-muted">Share of Local Voice</p>
        <p className="text-2xl font-bold text-on-surface">{solv.toFixed(0)}%</p>
        <div className="h-1.5 bg-surface-container-high rounded-full overflow-hidden mt-1">
          <div className="h-full bg-verified-green rounded-full" style={{ width: `${Math.min(100, solv)}%` }} />
        </div>
      </div>
    </div>
  );
}

// ── Shared map card ───────────────────────────────────────────────
function GridMap({ data, points, ranks, variant, open, editable, onSetCenter, onPick }: {
  data: GeoGridData; points: LatLng[]; ranks: number[]; variant: Variant; open: boolean;
  editable: boolean; onSetCenter?: (c: LatLng) => void; onPick?: (i: number) => void;
}) {
  if (!open) return null;
  return (
    <div className="rounded-lg overflow-hidden border border-border-subtle" style={{ height: 380 }}>
      <MapContainer center={[data.center.lat, data.center.lng]} zoom={12} style={{ height: '100%', width: '100%' }} scrollWheelZoom>
        <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapController center={data.center} open={open} />
        {editable && onSetCenter && <ClickSetCenter onSet={onSetCenter} />}
        <GridMarkers points={points} ranks={ranks} gridSize={data.gridSize} variant={variant} onPick={onPick} />
      </MapContainer>
    </div>
  );
}

function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

const VARIANT_META: Record<Variant, { icon: string; label: string }> = {
  local_pack: { icon: '📍', label: 'Local Pack' },
  heatmap:    { icon: '🗺️', label: 'Mapa de Calor' },
};

// ═══════════════════════════════════════════════════════════════════
// AGENCY — editable
// ═══════════════════════════════════════════════════════════════════
export function LocalGridForm({ deliverable, token, variant, defaultCenter, onSaved }: {
  deliverable: DeliverableResult; token: string; variant: Variant;
  defaultCenter?: LatLng; onSaved: () => void;
}) {
  const [data, setData] = useState<GeoGridData>(() => {
    const d = normalizeGeoGrid(deliverable.data);
    if (!deliverable.data && defaultCenter) d.center = defaultCenter;
    return d;
  });

  // Resync local state when the persisted data changes (e.g. after save).
  // JSON.stringify dep prevents overwriting in-flight edits triggered by an
  // unrelated parent reload. We skip resync when data is still empty so the
  // `defaultCenter` chosen on mount sticks.
  useEffect(() => {
    if (!deliverable.data) return;
    setData(normalizeGeoGrid(deliverable.data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deliverable.id, JSON.stringify(deliverable.data)]);

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const pickRef = useRef<number | null>(null);

  const meta = VARIANT_META[variant];
  const snap = data.snapshots[data.activeSnapshot] ?? data.snapshots[0];
  const ranks = snap?.ranks ?? [];
  const points = useMemo(
    () => computeGridPoints(data.center, data.gridSize, data.distanceMiles),
    [data.center, data.gridSize, data.distanceMiles],
  );

  const patch = (fn: (d: GeoGridData) => GeoGridData) => setData(prev => fn(structuredClone(prev)));

  const setRank = (i: number, value: number) => patch(d => {
    d.snapshots[d.activeSnapshot].ranks[i] = value;
    return d;
  });

  const setGridSize = (size: 3 | 5 | 7) => patch(d => {
    d.gridSize = size;
    const cells = size * size;
    d.snapshots = d.snapshots.map(s => ({ ...s, ranks: resizeRanks(s.ranks, cells) }));
    return d;
  });

  const addSnapshot = () => patch(d => {
    const n = d.snapshots.length;
    d.snapshots.push({ label: `Mes ${n}`, date: new Date().toISOString().slice(0, 10), ranks: Array(d.gridSize * d.gridSize).fill(NOT_FOUND) });
    d.activeSnapshot = d.snapshots.length - 1;
    return d;
  });

  const doGeocode = async () => {
    setGeocoding(true);
    const r = await geocodeLocation(data.locationLabel);
    setGeocoding(false);
    if (r) patch(d => { d.center = { lat: r.lat, lng: r.lng }; return d; });
  };

  const handleSave = async (complete: boolean) => {
    setSaving(true);
    await fetch(`${API_URL}/agency-dashboard/deliverables/${deliverable.id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ data, status: complete ? 'completed' : 'in_progress' }),
    });
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2000); onSaved();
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
          {data.keyword && <span className="hidden sm:inline text-xs text-text-muted truncate">· {data.keyword}</span>}
        </div>
        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full border shrink-0 ${statusCls}`}>
          {{ pending: 'Pendiente', in_progress: 'En curso', completed: 'Listo' }[deliverable.status] ?? deliverable.status}
        </span>
      </button>

      {open && (
        <div className="p-4 bg-surface-container-lowest border-t border-border-subtle">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Settings + summary */}
            <div className="lg:w-72 shrink-0 space-y-3">
              <Summary ranks={ranks} />
              <div>
                <label className="block text-xs text-text-muted mb-1">Keyword</label>
                <input className={ic} value={data.keyword} onChange={e => patch(d => { d.keyword = e.target.value; return d; })} placeholder="personal injury lawyer" />
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1">Ubicación</label>
                <div className="flex gap-2">
                  <input className={ic} value={data.locationLabel}
                    onChange={e => patch(d => { d.locationLabel = e.target.value; return d; })}
                    onKeyDown={e => { if (e.key === 'Enter') doGeocode(); }} placeholder="Nueva York" />
                  <button onClick={doGeocode} disabled={geocoding} title="Buscar"
                    className="shrink-0 px-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container disabled:opacity-50">
                    {geocoding ? <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-on-primary block" /> : <Search className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1">Tamaño de cuadrícula</label>
                <div className="flex gap-1.5">
                  {[3, 5, 7].map(s => (
                    <button key={s} onClick={() => setGridSize(s as 3 | 5 | 7)}
                      className={`flex-1 text-sm py-1.5 rounded-lg border transition-colors ${
                        data.gridSize === s ? 'bg-primary/10 text-primary border-primary/30 font-medium' : 'border-border-subtle text-text-muted hover:border-primary/20'
                      }`}>{s}×{s}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1">Distancia entre pines</label>
                <select className={ic} value={data.distanceMiles}
                  onChange={e => patch(d => { d.distanceMiles = Number(e.target.value); return d; })}>
                  {DISTANCES.map(d => <option key={d} value={d}>{d} mi</option>)}
                </select>
              </div>
              <p className="text-xs text-text-muted flex items-center gap-1">
                <Crosshair className="w-3 h-3" /> Haz click en el mapa para fijar el centro.
              </p>
            </div>

            {/* Map + inputs */}
            <div className="flex-1 min-w-0 space-y-3">
              <GridMap data={data} points={points} ranks={ranks} variant={variant} open={open}
                editable onSetCenter={c => patch(d => { d.center = c; return d; })}
                onPick={i => { pickRef.current = i; document.getElementById(`rank-${deliverable.id}-${i}`)?.focus(); }} />

              {/* Timeline */}
              <div className="flex items-center gap-3">
                <span className="text-xs text-text-muted shrink-0">Timeline</span>
                <input type="range" min={0} max={data.snapshots.length - 1} value={data.activeSnapshot}
                  onChange={e => patch(d => { d.activeSnapshot = Number(e.target.value); return d; })}
                  className="flex-1 accent-primary" disabled={data.snapshots.length < 2} />
                <span className="text-xs font-medium text-on-surface shrink-0 w-16 text-right">{snap?.label}</span>
                <button onClick={addSnapshot} title="Agregar snapshot"
                  className="shrink-0 flex items-center gap-1 text-xs text-primary hover:underline"><Plus className="w-3 h-3" /> Snapshot</button>
              </div>

              {/* Rank inputs grid */}
              <div>
                <p className="text-xs text-text-muted mb-1.5">Rankings por punto ({snap?.label}) — 1 a 20, vacío = 20+</p>
                <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${data.gridSize}, minmax(0, 1fr))`, maxWidth: data.gridSize * 56 }}>
                  {points.map((_, i) => {
                    const r = ranks[i];
                    const val = !r || r >= NOT_FOUND ? '' : r;
                    return (
                      <input key={i} id={`rank-${deliverable.id}-${i}`} inputMode="numeric"
                        value={val}
                        onChange={e => {
                          const n = parseInt(e.target.value, 10);
                          setRank(i, Number.isFinite(n) && n >= 1 ? Math.min(20, n) : NOT_FOUND);
                        }}
                        className="w-full text-center text-xs py-1.5 rounded border border-border-subtle bg-surface focus:outline-none focus:ring-1 focus:ring-primary/40"
                        style={{ color: '#fff', background: rankColor(r ?? NOT_FOUND), fontWeight: 600 }}
                        placeholder="–" />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 mt-4 pt-4 border-t border-border-subtle">
            <button onClick={() => handleSave(false)} disabled={saving}
              className="flex items-center gap-1.5 border border-border-subtle text-text-muted text-xs font-medium px-3 py-1.5 rounded-lg hover:text-on-surface hover:border-primary/30 disabled:opacity-50 transition-colors">
              {saving ? <span className="animate-spin rounded-full h-3 w-3 border-b-2 border-current" /> : <Save className="w-3.5 h-3.5" />}
              Guardar borrador
            </button>
            <button onClick={() => handleSave(true)} disabled={saving}
              className="flex items-center gap-1.5 bg-verified-green text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity">
              {saved ? <><Check className="w-3.5 h-3.5" /> ¡Guardado!</> : <><Check className="w-3.5 h-3.5" /> Marcar como completado</>}
            </button>
            <button onClick={() => downloadCsv(`${variant}-${data.keyword || 'grid'}.csv`, gridToCsv(data))}
              className="flex items-center gap-1.5 border border-border-subtle text-text-muted text-xs font-medium px-3 py-1.5 rounded-lg hover:text-on-surface hover:border-primary/30 transition-colors ml-auto">
              <Download className="w-3.5 h-3.5" /> Exportar CSV
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// CLIENT — read-only
// ═══════════════════════════════════════════════════════════════════
export function LocalGridView({ deliverable, variant }: { deliverable: DeliverableResult; variant: Variant }) {
  const data = useMemo(() => normalizeGeoGrid(deliverable.data), [deliverable.data]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(data.activeSnapshot);
  const meta = VARIANT_META[variant];

  const snap = data.snapshots[active] ?? data.snapshots[0];
  const ranks = snap?.ranks ?? [];
  const points = useMemo(() => computeGridPoints(data.center, data.gridSize, data.distanceMiles), [data]);
  const hasData = ranks.some(r => r < NOT_FOUND);

  const isCompleted = deliverable.status === 'completed';
  const badgeCls = isCompleted ? 'bg-verified-green/10 text-verified-green border-verified-green/20' : 'bg-surface-container text-text-muted border-border-subtle';

  return (
    <div className="rounded-xl border border-border-subtle overflow-hidden self-start sm:col-span-2 xl:col-span-4">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-2 px-3 py-3 bg-surface-container hover:bg-surface-container-high transition-colors text-left">
        <div className="flex items-center gap-2 min-w-0">
          <ChevronDown className={`w-4 h-4 text-text-muted shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
          <span className="text-base shrink-0">{meta.icon}</span>
          <span className="font-medium text-sm text-on-surface truncate">{meta.label}</span>
          {data.keyword && <span className="hidden sm:inline text-xs text-text-muted truncate">· {data.keyword}</span>}
        </div>
        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full border shrink-0 ${badgeCls}`}>
          {{ pending: 'Pendiente', in_progress: 'En curso', completed: 'Listo' }[deliverable.status] ?? deliverable.status}
        </span>
      </button>

      {open && (
        <div className="p-4 bg-surface-container-lowest border-t border-border-subtle">
          {!hasData ? (
            <p className="text-xs text-text-muted italic">La agencia aún no ha cargado el escaneo de {meta.label}.</p>
          ) : (
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="lg:w-64 shrink-0 space-y-3">
                <Summary ranks={ranks} />
                <div className="text-xs text-text-muted space-y-1">
                  {data.keyword && <p><span className="text-on-surface font-medium">Keyword:</span> {data.keyword}</p>}
                  {data.locationLabel && <p className="flex items-center gap-1"><MapPin className="w-3 h-3" />{data.locationLabel}</p>}
                  <p>Cuadrícula {data.gridSize}×{data.gridSize} · {data.distanceMiles} mi</p>
                </div>
              </div>
              <div className="flex-1 min-w-0 space-y-3">
                <GridMap data={data} points={points} ranks={ranks} variant={variant} open={open} editable={false} />
                {data.snapshots.length > 1 && (
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-text-muted shrink-0">Timeline</span>
                    <input type="range" min={0} max={data.snapshots.length - 1} value={active}
                      onChange={e => setActive(Number(e.target.value))} className="flex-1 accent-primary" />
                    <span className="text-xs font-medium text-on-surface shrink-0 w-16 text-right">{snap?.label}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
