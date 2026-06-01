import { useEffect, useState } from 'react';
import { ClipboardList, Mail, Phone, Globe } from 'lucide-react';
import { useAuth, API_URL } from '../../../context/AuthContext';

interface Lead {
  id: string;
  businessName: string;
  city: string;
  phone?: string;
  website?: string;
  email: string;
  industry?: string;
  status: string;
  notes?: string;
  createdAt: string;
}

const statusOptions = ['new', 'contacted', 'assigned', 'audited', 'converted'];
const statusLabel: Record<string, string> = {
  new: 'Nuevo',
  contacted: 'Contactado',
  assigned: 'Asignado',
  audited: 'Auditado',
  converted: 'Convertido',
};
const statusColor: Record<string, string> = {
  new: 'bg-primary/10 text-primary',
  contacted: 'bg-tertiary/10 text-tertiary',
  assigned: 'bg-primary/20 text-primary',
  audited: 'bg-tertiary/20 text-tertiary',
  converted: 'bg-verified-green/10 text-verified-green',
};

export function AdminLeadsPage() {
  const { token } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  const load = () => {
    fetch(`${API_URL}/admin/audit-leads`, { headers })
      .then(r => r.json())
      .then(data => setLeads(Array.isArray(data) ? data : []))
      .catch(() => setLeads([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { if (token) load(); }, [token]);

  const updateStatus = async (id: string, status: string) => {
    await fetch(`${API_URL}/admin/audit-leads/${id}`, {
      method: 'PATCH', headers,
      body: JSON.stringify({ status }),
    });
    load();
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-on-surface">Audit Leads</h1>
      <p className="text-sm text-text-muted -mt-3">Solicitudes de auditoría SEO gratuita recibidas</p>

      {loading ? (
        <div className="text-center text-text-muted py-8">Cargando...</div>
      ) : leads.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-12 text-center">
          <ClipboardList className="w-12 h-12 text-text-muted/30 mx-auto mb-3" />
          <p className="text-text-muted">No hay leads registrados</p>
        </div>
      ) : (
        <div className="space-y-3">
          {leads.map(lead => (
            <div key={lead.id} className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-on-surface">{lead.businessName}</h3>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColor[lead.status] || 'bg-surface-container text-text-muted'}`}>
                      {statusLabel[lead.status] || lead.status}
                    </span>
                  </div>
                  <p className="text-sm text-text-muted">{lead.city}{lead.industry && ` · ${lead.industry}`}</p>
                  <div className="flex items-center gap-4 mt-2 flex-wrap">
                    <a href={`mailto:${lead.email}`} className="flex items-center gap-1 text-xs text-primary hover:underline">
                      <Mail className="w-3.5 h-3.5" />{lead.email}
                    </a>
                    {lead.phone && (
                      <span className="flex items-center gap-1 text-xs text-text-muted">
                        <Phone className="w-3.5 h-3.5" />{lead.phone}
                      </span>
                    )}
                    {lead.website && (
                      <a href={lead.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline">
                        <Globe className="w-3.5 h-3.5" />Website
                      </a>
                    )}
                  </div>
                  <p className="text-xs text-text-muted mt-1">{new Date(lead.createdAt).toLocaleDateString('es-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-muted mb-1">Cambiar estado</label>
                  <select
                    value={lead.status}
                    onChange={e => updateStatus(lead.id, e.target.value)}
                    className="border border-border-subtle bg-surface rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    {statusOptions.map(s => (
                      <option key={s} value={s}>{statusLabel[s]}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
