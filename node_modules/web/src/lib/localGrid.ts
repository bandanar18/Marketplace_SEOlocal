// ─────────────────────────────────────────────────────────────────
// Geo-Grid (Local Pack & Heatmap) — BrightLocal-style rank tracking
// Pure logic: grid geometry, colors, ARP & Share of Local Voice.
// ─────────────────────────────────────────────────────────────────

export interface LatLng { lat: number; lng: number }

export interface GeoSnapshot {
  label: string;
  date: string;
  ranks: number[];   // length = gridSize²; 1–20, or 21 = not found
}

export interface GeoGridData {
  keyword: string;
  locationLabel: string;
  center: LatLng;
  gridSize: 3 | 5 | 7;
  distanceMiles: number;
  snapshots: GeoSnapshot[];
  activeSnapshot: number;
}

// Rank used when a point has no value yet / not found
export const NOT_FOUND = 21;

export const DEFAULT_CENTER: LatLng = { lat: 40.7128, lng: -74.006 }; // NYC

export function emptyGeoGrid(center: LatLng = DEFAULT_CENTER): GeoGridData {
  const size = 5;
  return {
    keyword: '',
    locationLabel: '',
    center: { ...center },
    gridSize: size,
    distanceMiles: 1,
    snapshots: [{ label: 'Base', date: '', ranks: Array(size * size).fill(NOT_FOUND) }],
    activeSnapshot: 0,
  };
}

export function normalizeGeoGrid(raw: Record<string, unknown> | null | undefined): GeoGridData {
  const base = emptyGeoGrid();
  if (!raw) return base;
  const center = (raw.center as LatLng) ?? base.center;
  const gridSize = ([3, 5, 7].includes(raw.gridSize as number) ? raw.gridSize : 5) as 3 | 5 | 7;
  let snapshots = Array.isArray(raw.snapshots) ? (raw.snapshots as GeoSnapshot[]) : base.snapshots;
  // Ensure every snapshot has the right number of ranks for the current grid size
  const cells = gridSize * gridSize;
  snapshots = snapshots.map(s => ({
    label: s.label ?? 'Base',
    date: s.date ?? '',
    ranks: resizeRanks(Array.isArray(s.ranks) ? s.ranks : [], cells),
  }));
  if (snapshots.length === 0) snapshots = base.snapshots;
  const activeSnapshot = Math.min(
    Math.max(0, (raw.activeSnapshot as number) ?? 0),
    snapshots.length - 1,
  );
  return {
    keyword: (raw.keyword as string) ?? '',
    locationLabel: (raw.locationLabel as string) ?? '',
    center: { lat: Number(center.lat), lng: Number(center.lng) },
    gridSize,
    distanceMiles: Number(raw.distanceMiles) || 1,
    snapshots,
    activeSnapshot,
  };
}

export function resizeRanks(ranks: number[], cells: number): number[] {
  const out = ranks.slice(0, cells);
  while (out.length < cells) out.push(NOT_FOUND);
  return out.map(r => {
    const n = Number(r);
    return Number.isFinite(n) && n >= 1 ? Math.min(NOT_FOUND, Math.round(n)) : NOT_FOUND;
  });
}

// ── Grid geometry ─────────────────────────────────────────────────
// Build an NxN grid of points centered on `center`, spaced `distanceMiles`
// apart. Row 0 is the northern-most row (top of the map).
export function computeGridPoints(center: LatLng, gridSize: number, distanceMiles: number): LatLng[] {
  const half = (gridSize - 1) / 2;
  const milesPerDegLat = 69; // ~69 statute miles per degree latitude
  const latStep = distanceMiles / milesPerDegLat;
  const lngStep = distanceMiles / (milesPerDegLat * Math.cos((center.lat * Math.PI) / 180) || 1);

  const points: LatLng[] = [];
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const dLat = (half - row) * latStep; // north (top) positive
      const dLng = (col - half) * lngStep;
      points.push({ lat: center.lat + dLat, lng: center.lng + dLng });
    }
  }
  return points;
}

export function isCenterIndex(index: number, gridSize: number): boolean {
  return index === Math.floor((gridSize * gridSize) / 2);
}

// ── Colors (match BrightLocal screenshot) ─────────────────────────
export function rankColor(rank: number): string {
  if (!rank || rank >= NOT_FOUND) return '#9ca3af'; // gray — not found
  if (rank <= 3)  return '#16a34a';  // green
  if (rank <= 10) return '#f5a623';  // yellow/amber
  if (rank <= 15) return '#f97316';  // orange
  return '#dc2626';                  // red
}

export function rankLabel(rank: number): string {
  return !rank || rank >= NOT_FOUND ? '20+' : String(rank);
}

// ── Metrics ───────────────────────────────────────────────────────
// Average Rank Position (ARP) — lower is better. Not-found counts as 20.
export function computeARP(ranks: number[]): number {
  if (!ranks.length) return 0;
  const sum = ranks.reduce((a, r) => a + Math.min(r, 20), 0);
  return sum / ranks.length;
}

// CTR-ish weight per rank (approx Google local CTR curve)
export function ctrForRank(rank: number): number {
  if (!rank || rank >= NOT_FOUND) return 0;
  const table = [0, 0.32, 0.17, 0.11, 0.08, 0.06, 0.05, 0.04, 0.03, 0.025, 0.02];
  if (rank < table.length) return table[rank];
  // ranks 11–20 taper from ~0.018 down to ~0.004
  return Math.max(0, 0.018 - (rank - 11) * 0.0015);
}

// Share of Local Voice — average CTR weight across the grid, as a %.
export function computeSoLV(ranks: number[]): number {
  if (!ranks.length) return 0;
  const sum = ranks.reduce((a, r) => a + ctrForRank(r), 0);
  return (sum / ranks.length) * 100;
}

// ── CSV export ────────────────────────────────────────────────────
export function gridToCsv(data: GeoGridData): string {
  const snap = data.snapshots[data.activeSnapshot] ?? data.snapshots[0];
  const points = computeGridPoints(data.center, data.gridSize, data.distanceMiles);
  const rows = [['row', 'col', 'lat', 'lng', 'rank']];
  for (let i = 0; i < points.length; i++) {
    const row = Math.floor(i / data.gridSize);
    const col = i % data.gridSize;
    rows.push([
      String(row), String(col),
      points[i].lat.toFixed(6), points[i].lng.toFixed(6),
      rankLabel(snap?.ranks[i] ?? NOT_FOUND),
    ]);
  }
  const meta = [
    `# Keyword,${data.keyword}`,
    `# Location,${data.locationLabel}`,
    `# Snapshot,${snap?.label ?? ''}`,
    `# ARP,${computeARP(snap?.ranks ?? []).toFixed(1)}`,
    `# SoLV,${computeSoLV(snap?.ranks ?? []).toFixed(0)}%`,
  ].join('\n');
  return `${meta}\n${rows.map(r => r.join(',')).join('\n')}`;
}

// ── Nominatim geocoding (free, no key) ────────────────────────────
export async function geocodeLocation(query: string): Promise<(LatLng & { label: string }) | null> {
  if (!query.trim()) return null;
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, { headers: { 'Accept-Language': 'es' } });
    const data = await res.json();
    if (Array.isArray(data) && data[0]) {
      return { lat: Number(data[0].lat), lng: Number(data[0].lon), label: data[0].display_name };
    }
  } catch {
    /* ignore */
  }
  return null;
}
