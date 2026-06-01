import { useEffect, useState } from 'react';
import { Building2, Mail, MapPin, Phone, ExternalLink, RefreshCw, Save } from 'lucide-react';
import { useAuth, API_URL } from '../../../context/AuthContext';

interface Lead {
  id: string;
  businessName: string;
  city: string;
  phone: string | null;
  website: string | null;
  gbpUrl: string | null;
  industry: string | null;
  email: string;
  contactConsent: boolean;
  status: string;
  notes: string | null;
  createdAt: string;
}

const STATUSES = [
  { value: 'new', label: 'Nuevo' },
  { value: 'contacted', label: 'Contactado' },
  { value: 'audited', label: 'Auditado' },
  { value: 'converted', label: 'Convertido a Cliente' },
];

const STATUS_BADGE: Record<string, string> = {
  new: 'bg-rating-gold/10 text-rating-gold',
  contacted: 'bg-tertiary/10 text-tertiary',
  audited: 'bg-primary/10 text-primary',
  converted: 'bg-verified-green/10 text-verified-green',
};

export function AgencyLeadsPage() {
  const { token } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const data = await fetch(`${API_URL}/agency-dashboard/leads`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(r => r.json());
    setLeads(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => {
    if (token) load();
  }, [token]);

  const handleSelect = (lead: Lead) => {
    setSelectedLead(lead);
    setNotes(lead.notes || '');
    setStatus(lead.status || 'new');
  };

  const handleSave = async () => {
    if (!selectedLead) return;
    setSaving(true);
    await fetch(`${API_URL}/agency-dashboard/leads/${selectedLead.id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, notes })
    });
    setSaving(false);
    setSelectedLead(null);
    load();
  };

  return (
    <div className="flex flex-col h-full space-y-6">
      <div>
        <h1 className="text-xl font-bold text-on-surface">Prospectos y Auditorías</h1>
        <p className="text-sm text-text-muted mt-0.5">Gestiona los leads que solicitaron auditorías SEO y fueron asignados a ti.</p>
      </div>

      {loading ? (
        <div className="text-center text-text-muted py-8">Cargando prospectos...</div>
      ) : leads.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-12 text-center">
          <Building2 className="w-12 h-12 text-outline-variant mx-auto mb-3" />
          <p className="text-text-muted font-medium">Aún no tienes prospectos asignados</p>
          <p className="text-sm text-text-muted mt-1">Cuando un cliente potencial en tu área solicite una auditoría, aparecerá aquí.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Listado de Leads */}
          <div className="lg:col-span-1 space-y-3 max-h-[70vh] overflow-y-auto pr-2">
            {leads.map(lead => (
              <button
                key={lead.id}
                onClick={() => handleSelect(lead)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  selectedLead?.id === lead.id
                    ? 'bg-primary/5 border-primary shadow-sm'
                    : 'bg-surface-container-lowest border-border-subtle hover:border-primary/30'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-on-surface truncate">{lead.businessName}</h3>
                  <span className={`shrink-0 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${STATUS_BADGE[lead.status] || STATUS_BADGE.new}`}>
                    {STATUSES.find(s => s.value === lead.status)?.label || lead.status}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-text-muted mb-1">
                  <MapPin className="w-3.5 h-3.5" /> {lead.city}
                </div>
                <div className="flex items-center gap-2 text-xs text-text-muted">
                  <Mail className="w-3.5 h-3.5" /> <span className="truncate">{lead.email}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Detalle del Lead */}
          <div className="lg:col-span-2">
            {selectedLead ? (
              <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-6 space-y-6">
                <div className="flex items-start justify-between border-b border-border-subtle pb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-on-surface mb-1">{selectedLead.businessName}</h2>
                    <p className="text-sm text-text-muted">
                      Solicitado el {new Date(selectedLead.createdAt).toLocaleDateString('es-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                  {selectedLead.industry && (
                    <span className="bg-surface-container px-3 py-1 rounded-lg text-sm text-on-surface">
                      {selectedLead.industry}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-on-surface">Datos de Contacto</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 text-sm">
                        <div className="w-8 h-8 rounded-full bg-surface flex items-center justify-center text-text-muted">
                          <Mail className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs text-text-muted">Correo electrónico</p>
                          <a href={`mailto:${selectedLead.email}`} className="text-primary hover:underline">{selectedLead.email}</a>
                        </div>
                      </div>
                      {selectedLead.phone && (
                        <div className="flex items-center gap-3 text-sm">
                          <div className="w-8 h-8 rounded-full bg-surface flex items-center justify-center text-text-muted">
                            <Phone className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs text-text-muted">Teléfono</p>
                            <a href={`tel:${selectedLead.phone}`} className="text-primary hover:underline">{selectedLead.phone}</a>
                          </div>
                        </div>
                      )}
                      <div className="flex items-center gap-3 text-sm">
                        <div className="w-8 h-8 rounded-full bg-surface flex items-center justify-center text-text-muted">
                          <MapPin className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs text-text-muted">Ubicación</p>
                          <p className="text-on-surface">{selectedLead.city}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-on-surface">Presencia Digital</h3>
                    <div className="space-y-3">
                      {selectedLead.website ? (
                        <a href={selectedLead.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-primary hover:underline p-3 rounded-lg border border-border-subtle hover:border-primary/30 transition-colors">
                          <ExternalLink className="w-4 h-4 shrink-0" />
                          <span className="truncate">{selectedLead.website}</span>
                        </a>
                      ) : (
                        <p className="text-sm text-text-muted italic">No proporcionó sitio web</p>
                      )}
                      {selectedLead.gbpUrl ? (
                        <a href={selectedLead.gbpUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-primary hover:underline p-3 rounded-lg border border-border-subtle bg-verified-green/5 border-verified-green/20 hover:border-verified-green/40 transition-colors">
                          <MapPin className="w-4 h-4 shrink-0 text-verified-green" />
                          <span className="truncate text-verified-green">Ver en Google Maps</span>
                        </a>
                      ) : (
                        <p className="text-sm text-text-muted italic">No proporcionó perfil de GBP</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="border-t border-border-subtle pt-6">
                  <h3 className="font-semibold text-on-surface mb-4">Gestión del Prospecto</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-text-muted mb-1.5">Estado actual</label>
                      <select
                        value={status}
                        onChange={e => setStatus(e.target.value)}
                        className="w-full md:w-1/2 border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
                      >
                        {STATUSES.map(s => (
                          <option key={s.value} value={s.value}>{s.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-text-muted mb-1.5">Notas internas (solo para ti)</label>
                      <textarea
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                        rows={4}
                        placeholder="Añade notas sobre llamadas, acuerdos, o detalles técnicos..."
                        className="w-full border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm bg-surface text-on-surface resize-none focus:outline-none focus:ring-2 focus:ring-primary/40"
                      />
                    </div>
                    <div className="flex justify-end pt-2">
                      <button
                        onClick={handleSave}
                        disabled={saving || (status === selectedLead.status && notes === (selectedLead.notes || ''))}
                        className="flex items-center gap-2 bg-primary text-on-primary text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-primary-container disabled:opacity-60 transition-colors"
                      >
                        {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Guardar cambios
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-surface-container-lowest rounded-xl border border-border-subtle">
                <Building2 className="w-16 h-16 text-surface-container-highest mb-4" />
                <h3 className="text-lg font-medium text-on-surface">Selecciona un prospecto</h3>
                <p className="text-text-muted max-w-sm mt-2">
                  Haz clic en un prospecto de la lista a la izquierda para ver sus detalles, tomar notas y actualizar su estado.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
