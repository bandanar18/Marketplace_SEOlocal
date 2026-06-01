import { useEffect, useState } from 'react';
import { Building2, CheckCircle, XCircle, Star, ExternalLink } from 'lucide-react';
import { useAuth, API_URL } from '../../../context/AuthContext';

interface Agency {
  id: string;
  agencyName: string;
  agencySlug: string;
  verificationStatus: string;
  isFeatured: boolean;
  ratingAverage: string;
  ratingCount: number;
  createdAt: string;
  ownerUser: { partner: { name: string; email: string } };
  _count: { servicePackages: number; reviews: number };
}

const statusBadge: Record<string, string> = {
  pending:  'bg-rating-gold/10 text-rating-gold',
  verified: 'bg-verified-green/10 text-verified-green',
  rejected: 'bg-error/10 text-error',
};

const filterLabel: Record<string, string> = {
  '': 'Todas', pending: 'Pendientes', verified: 'Verificadas', rejected: 'Rechazadas',
};

export function AdminAgenciesPage() {
  const { token } = useAuth();
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  const load = (status = '') => {
    setLoading(true);
    const url = status ? `${API_URL}/admin/agencies?status=${status}` : `${API_URL}/admin/agencies`;
    fetch(url, { headers })
      .then(r => r.json())
      .then(data => setAgencies(Array.isArray(data) ? data : []))
      .catch(() => setAgencies([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { if (token) load(filter); }, [token, filter]);

  const verify         = async (id: string) => { await fetch(`${API_URL}/admin/agencies/${id}/verify`, { method: 'PATCH', headers }); load(filter); };
  const reject         = async (id: string) => { await fetch(`${API_URL}/admin/agencies/${id}/reject`, { method: 'PATCH', headers }); load(filter); };
  const toggleFeatured = async (id: string, cur: boolean) => {
    await fetch(`${API_URL}/admin/agencies/${id}/featured`, { method: 'PATCH', headers, body: JSON.stringify({ isFeatured: !cur }) });
    load(filter);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-bold text-on-surface">Gestión de Agencias</h1>
        <div className="flex gap-2 flex-wrap">
          {(['', 'pending', 'verified', 'rejected'] as const).map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${
                filter === s
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container-lowest text-text-muted border-border-subtle hover:border-primary/40'
              }`}>
              {filterLabel[s]}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center text-text-muted py-8">Cargando...</div>
      ) : agencies.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-12 text-center">
          <Building2 className="w-12 h-12 text-outline-variant mx-auto mb-3" />
          <p className="text-text-muted">No hay agencias con este filtro</p>
        </div>
      ) : (
        <div className="space-y-3">
          {agencies.map(agency => (
            <div key={agency.id} className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-semibold text-on-surface">{agency.agencyName}</h3>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusBadge[agency.verificationStatus]}`}>
                      {agency.verificationStatus}
                    </span>
                    {agency.isFeatured && (
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-tertiary/10 text-tertiary">Destacada</span>
                    )}
                  </div>
                  <p className="text-sm text-text-muted">
                    Responsable: <span className="font-medium text-on-surface">{agency.ownerUser?.partner?.name}</span>
                    <span className="text-text-muted ml-1">({agency.ownerUser?.partner?.email})</span>
                  </p>
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-text-muted flex-wrap">
                    <span className="flex items-center gap-1">
                      <Star className="w-3 h-3 text-rating-gold" />
                      {Number(agency.ratingAverage).toFixed(1)} ({agency.ratingCount} reseñas)
                    </span>
                    <span>{agency._count?.servicePackages || 0} servicios</span>
                    <span>Registrada {new Date(agency.createdAt).toLocaleDateString('es-US')}</span>
                    <a href={`/agencias/${agency.agencySlug}`} target="_blank" rel="noreferrer"
                      className="flex items-center gap-1 text-primary hover:underline">
                      Ver perfil <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  {agency.verificationStatus !== 'verified' && (
                    <button onClick={() => verify(agency.id)}
                      className="flex items-center gap-1.5 text-xs font-medium text-verified-green bg-verified-green/10 hover:bg-verified-green/20 border border-verified-green/30 px-3 py-1.5 rounded-lg transition-colors">
                      <CheckCircle className="w-3.5 h-3.5" /> Verificar
                    </button>
                  )}
                  {agency.verificationStatus !== 'rejected' && (
                    <button onClick={() => reject(agency.id)}
                      className="flex items-center gap-1.5 text-xs font-medium text-error bg-error/10 hover:bg-error/20 border border-error/30 px-3 py-1.5 rounded-lg transition-colors">
                      <XCircle className="w-3.5 h-3.5" /> Rechazar
                    </button>
                  )}
                  <button onClick={() => toggleFeatured(agency.id, agency.isFeatured)}
                    className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors ${
                      agency.isFeatured
                        ? 'bg-tertiary/10 text-tertiary border-tertiary/30 hover:bg-tertiary/20'
                        : 'bg-surface-container text-text-muted border-border-subtle hover:border-primary/40'
                    }`}>
                    {agency.isFeatured ? '★ Destacada' : '☆ Destacar'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
