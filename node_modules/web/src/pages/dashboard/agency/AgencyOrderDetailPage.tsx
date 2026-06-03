import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ChevronRight, Send, Package,
  Building2, MessageSquare, AlertCircle, Save, Phone,
  Globe, Link as LinkIcon, MapPin, Zap, Copy, Check,
  PlayCircle, CheckCircle2, Briefcase, ThumbsUp, ThumbsDown, XCircle,
} from 'lucide-react';
import { useAuth, API_URL } from '../../../context/AuthContext';
import { DeliverableForm } from '../../../components/deliverables/DeliverableForm';
import { CitationMasterForm } from '../../../components/deliverables/CitationMaster';
import { ContentMasterForm } from '../../../components/deliverables/ContentMaster';
import { normalizeMaster } from '../../../lib/citationMaster';

interface Update { id: string; authorRole: string; authorName: string; message: string; createdAt: string }
interface OrderLine {
  id: string; productName: string; status: string; priceUnit: string;
  agencyNotes?: string;
  rejectionReason?: string;
  deliverableResults?: Array<{ id: string; type: string; status: string; data: Record<string, unknown> | null }>;
  servicePackage?: { deliverables?: string[]; shortDescription: string; template: { category: { name: string } } };
  order: { orderNumber: string; partner: { name: string; email: string } };
  clientBusiness?: {
    name: string; city?: string; state?: string; industry?: string;
    address?: string; phone?: string; website?: string; gbpUrl?: string;
  };
  updates: Update[];
}

const STATUSES = [
  { value: 'draft',           label: 'En revisión' },
  { value: 'pending_payment', label: 'Pago pendiente' },
  { value: 'assigned',        label: 'Asignado' },
  { value: 'in_progress',     label: 'En progreso' },
  { value: 'delivered',       label: 'Entregado' },
  { value: 'completed',       label: 'Completado' },
];

const STATUS_BADGE: Record<string, string> = {
  draft:            'bg-rating-gold/10 text-rating-gold',
  pending_payment:  'bg-tertiary/10 text-tertiary',
  rejected:         'bg-error/10 text-error',
  assigned:         'bg-tertiary/10 text-tertiary',
  in_progress:      'bg-rating-gold/10 text-rating-gold',
  delivered:        'bg-verified-green/10 text-verified-green',
  completed:        'bg-verified-green/10 text-verified-green',
};

function CopyRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="flex items-start gap-2">
      <Icon className="w-4 h-4 shrink-0 mt-0.5 text-primary/60" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-text-muted mb-0.5">{label}</p>
        <div className="flex items-center gap-2">
          <span className="text-sm text-on-surface break-all leading-snug">{value}</span>
          <button onClick={copy}
            title="Copiar"
            className="shrink-0 p-1 text-text-muted hover:text-primary transition-colors rounded">
            {copied ? <Check className="w-3.5 h-3.5 text-verified-green" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AgencyOrderDetailPage() {
  const { lineId } = useParams<{ lineId: string }>();
  const { token } = useAuth();
  const [line, setLine] = useState<OrderLine | null>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [completed, setCompleted] = useState<string[]>([]);
  const [deliverableLinks, setDeliverableLinks] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [quickSaving,    setQuickSaving]    = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectReason,   setRejectReason]   = useState('');
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  const load = async () => {
    setLoading(true);
    const data = await fetch(`${API_URL}/agency-dashboard/orders/${lineId}`, { headers }).then(r => r.json());
    setLine(data);
    setStatus(data.status || 'draft');
    setNotes(data.agencyNotes || '');
    setCompleted(Array.isArray(data.completedDeliverables) ? data.completedDeliverables : []);
    setDeliverableLinks(data.deliverableLinks && typeof data.deliverableLinks === 'object' ? data.deliverableLinks : {});
    setLoading(false);
  };

  useEffect(() => { if (token && lineId) load(); }, [token, lineId]);

  const saveProgress = async () => {
    setSaving(true);
    await fetch(`${API_URL}/agency-dashboard/orders/${lineId}`, {
      method: 'PATCH', headers,
      body: JSON.stringify({ status, completedDeliverables: completed, deliverableLinks, agencyNotes: notes }),
    });
    setSaving(false);
  };

  const quickAction = async (newStatus: string, confirmMsg?: string) => {
    if (confirmMsg && !confirm(confirmMsg)) return;
    setQuickSaving(true);
    setStatus(newStatus);
    await fetch(`${API_URL}/agency-dashboard/orders/${lineId}`, {
      method: 'PATCH', headers,
      body: JSON.stringify({ status: newStatus, completedDeliverables: completed, deliverableLinks, agencyNotes: notes }),
    });
    const autoMsg = newStatus === 'in_progress'
      ? 'La agencia ha aceptado el pedido y ha comenzado a trabajar.'
      : newStatus === 'delivered'
        ? 'La agencia ha marcado el trabajo como entregado. Por favor revisa los entregables.'
        : null;
    if (autoMsg) {
      await fetch(`${API_URL}/agency-dashboard/orders/${lineId}/updates`, {
        method: 'POST', headers, body: JSON.stringify({ message: autoMsg }),
      });
    }
    await load();
    setQuickSaving(false);
  };

  const acceptOrder = async () => {
    setQuickSaving(true);
    await fetch(`${API_URL}/agency-dashboard/orders/${lineId}/accept`, { method: 'POST', headers });
    await load();
    setQuickSaving(false);
  };

  const rejectOrder = async () => {
    if (!rejectReason.trim()) return;
    setQuickSaving(true);
    await fetch(`${API_URL}/agency-dashboard/orders/${lineId}/reject`, {
      method: 'POST', headers, body: JSON.stringify({ reason: rejectReason.trim() }),
    });
    setRejectReason('');
    setShowRejectForm(false);
    await load();
    setQuickSaving(false);
  };

  const sendMessage = async () => {
    const msg = message.trim();
    if (!msg) return;
    setSending(true);
    await fetch(`${API_URL}/agency-dashboard/orders/${lineId}/updates`, {
      method: 'POST', headers, body: JSON.stringify({ message: msg }),
    });
    setMessage('');
    await load();
    setSending(false);
  };

  if (loading) return <div className="text-center text-text-muted py-12">Cargando...</div>;
  if (!line) return (
    <div className="text-center py-12">
      <AlertCircle className="w-10 h-10 text-error mx-auto mb-3" />
      <p className="text-text-muted">Línea de orden no encontrada</p>
      <Link to="/dashboard/agency/orders" className="text-sm text-primary hover:underline mt-2 inline-block">← Volver</Link>
    </div>
  );

  const deliverables: string[] = Array.isArray(line.servicePackage?.deliverables)
    ? (line.servicePackage!.deliverables as string[]) : [];
  const progress = deliverables.length > 0 ? Math.round((completed.length / deliverables.length) * 100) : 0;
  const statusBadge = STATUS_BADGE[line.status] || STATUS_BADGE.draft;
  const b = line.clientBusiness;

  // Shared business data for content TXT generation comes from the citation master
  const citationData = line.deliverableResults?.find(d => d.type === 'citation_master')?.data ?? null;
  const business = normalizeMaster(citationData);
  const CONTENT_TYPES = ['posts_created', 'news_created', 'updates_created', 'reviews_created'];

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-text-muted">
        <Link to="/dashboard/agency/orders" className="hover:text-primary">Pedidos</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-on-surface font-medium">{line.order.orderNumber}</span>
      </nav>

      <div className="flex flex-col lg:flex-row gap-5 items-start">

        {/* LEFT */}
        <div className="flex-1 min-w-0 space-y-5">

          {/* Service header */}
          <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-text-muted mb-1">{line.servicePackage?.template.category.name}</p>
                <h1 className="text-xl font-bold text-on-surface">{line.productName}</h1>
                {line.servicePackage && (
                  <p className="text-sm text-text-muted mt-1">{line.servicePackage.shortDescription}</p>
                )}
              </div>
              <div className="text-right shrink-0">
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusBadge}`}>
                  {STATUSES.find(s => s.value === line.status)?.label ?? line.status}
                </span>
                <p className="font-bold text-on-surface mt-1">${Number(line.priceUnit).toFixed(2)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 mt-3 text-xs text-text-muted flex-wrap">
              <span className="flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5" />
                Cliente: <span className="font-medium text-on-surface ml-1">{line.order.partner.name}</span>
              </span>
              <span>{line.order.partner.email}</span>
            </div>
          </div>

          {/* Client Business Profile */}
          {b && (
            <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5">
              <h2 className="font-semibold text-on-surface flex items-center gap-2 mb-4">
                <Briefcase className="w-4 h-4 text-primary" /> Datos del Negocio
              </h2>
              <div className="space-y-4">
                {/* Name + industry */}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                    {b.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-on-surface">{b.name}</p>
                    {b.industry && (
                      <span className="text-xs bg-surface-container text-text-muted px-2 py-0.5 rounded-full mt-1 inline-block">
                        {b.industry}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  {(b.city || b.state || b.address) && (
                    <div className="flex items-start gap-2 text-sm">
                      <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-primary/60" />
                      <div>
                        {b.address && <p className="text-on-surface">{b.address}</p>}
                        {(b.city || b.state) && (
                          <p className="text-text-muted">{[b.city, b.state].filter(Boolean).join(', ')}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {b.phone && <CopyRow icon={Phone} label="Teléfono" value={b.phone} />}
                  {b.website && <CopyRow icon={Globe} label="Sitio web" value={b.website} />}
                  {b.gbpUrl && (
                    <div className="rounded-lg bg-verified-green/5 border border-verified-green/20 p-3">
                      <div className="flex items-start gap-2">
                        <LinkIcon className="w-4 h-4 shrink-0 mt-0.5 text-verified-green" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-verified-green mb-0.5">Google Business Profile</p>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-on-surface break-all leading-snug">{b.gbpUrl}</span>
                            <CopyGbpButton value={b.gbpUrl} />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {!b.website && !b.gbpUrl && !b.phone && !b.city && (
                  <p className="text-xs text-text-muted italic">
                    El cliente no ha completado todos los datos del negocio todavía.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Deliverables — structured forms */}
          {line.deliverableResults && line.deliverableResults.length > 0 && (
            <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-on-surface flex items-center gap-2">
                  <Package className="w-4 h-4 text-primary" /> Entregables
                </h2>
                <span className="text-xs text-text-muted">
                  {line.deliverableResults.filter(d => d.status === 'completed').length}/{line.deliverableResults.length} completados
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                {token && line.deliverableResults.map(dr => (
                  dr.type === 'citation_master'
                    ? <CitationMasterForm key={dr.id} deliverable={dr} token={token} onSaved={load} />
                    : CONTENT_TYPES.includes(dr.type)
                      ? <ContentMasterForm key={dr.id} deliverable={dr} token={token} business={business} onSaved={load} />
                      : <DeliverableForm key={dr.id} deliverable={dr} token={token} onSaved={load} />
                ))}
              </div>
            </div>
          )}

          {/* Agency notes */}
          <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5">
            <h2 className="font-semibold text-on-surface mb-3">Notas para el cliente</h2>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={4}
              placeholder="Escribe notas sobre el trabajo realizado, avances o recomendaciones para el cliente..."
              className="w-full border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm bg-surface text-on-surface resize-none focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          {/* Chat */}
          <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5">
            <h2 className="font-semibold text-on-surface flex items-center gap-2 mb-4">
              <MessageSquare className="w-4 h-4 text-primary" /> Mensajes con el cliente
            </h2>
            {line.updates.length === 0 ? (
              <p className="text-xs text-text-muted py-2">No hay mensajes aún.</p>
            ) : (
              <div className="space-y-3 mb-4 max-h-80 overflow-y-auto">
                {line.updates.map(u => (
                  <div key={u.id} className={`flex gap-3 ${u.authorRole === 'agency' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      u.authorRole === 'agency' ? 'bg-primary/10 text-primary' : 'bg-surface-container text-text-muted'
                    }`}>
                      {u.authorName.slice(0, 1).toUpperCase()}
                    </div>
                    <div className={`max-w-[80%] flex flex-col ${u.authorRole === 'agency' ? 'items-end' : 'items-start'}`}>
                      <div className={`text-xs text-text-muted mb-0.5 ${u.authorRole === 'agency' ? 'text-right' : ''}`}>
                        {u.authorName} · {new Date(u.createdAt).toLocaleDateString('es-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </div>
                      <div className={`text-sm px-3.5 py-2.5 rounded-xl ${
                        u.authorRole === 'agency'
                          ? 'bg-primary text-on-primary'
                          : u.authorRole === 'system'
                            ? 'bg-surface-container border border-border-subtle text-text-muted italic'
                            : 'bg-surface border border-border-subtle text-on-surface'
                      }`}>
                        {u.message}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <input
                value={message}
                onChange={e => setMessage(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder="Escribe una actualización para el cliente..."
                className="flex-1 text-sm border border-border-subtle rounded-lg px-3.5 py-2 bg-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
              <button onClick={sendMessage} disabled={!message.trim() || sending}
                className="bg-primary text-on-primary p-2 rounded-lg hover:bg-primary-container disabled:opacity-40 transition-colors">
                {sending
                  ? <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-on-primary block" />
                  : <Send className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT sidebar */}
        <div className="w-full lg:w-72 shrink-0 space-y-4">

          {/* Quick actions */}
          {(status === 'draft' || status === 'assigned' || status === 'in_progress' || status === 'rejected') && (
            <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5 space-y-3">
              <h2 className="font-semibold text-on-surface flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" /> Acción rápida
              </h2>

              {/* DRAFT — review & decide */}
              {status === 'draft' && !showRejectForm && (
                <div className="space-y-2">
                  <p className="text-xs text-text-muted">
                    Revisa el pedido y decide si puedes atenderlo antes de que el cliente pague.
                  </p>
                  <button onClick={acceptOrder} disabled={quickSaving}
                    className="w-full flex items-center justify-center gap-2 bg-verified-green text-white text-sm font-semibold py-2.5 rounded-lg hover:opacity-90 disabled:opacity-60 transition-opacity">
                    {quickSaving ? <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" /> : <ThumbsUp className="w-4 h-4" />}
                    Aceptar pedido
                  </button>
                  <button onClick={() => setShowRejectForm(true)} disabled={quickSaving}
                    className="w-full flex items-center justify-center gap-2 border border-error text-error text-sm font-semibold py-2.5 rounded-lg hover:bg-error/5 disabled:opacity-60 transition-colors">
                    <ThumbsDown className="w-4 h-4" />
                    Rechazar pedido
                  </button>
                </div>
              )}

              {/* REJECT FORM */}
              {status === 'draft' && showRejectForm && (
                <div className="space-y-3">
                  <p className="text-xs font-medium text-on-surface">Motivo del rechazo</p>
                  {/* Quick reason chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'Contenido no permitido por nuestras políticas',
                      'Producto o servicio restringido',
                      'Fuera de mi área de servicio',
                      'Sin disponibilidad en este momento',
                    ].map(r => (
                      <button key={r} onClick={() => setRejectReason(r)}
                        className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                          rejectReason === r
                            ? 'bg-error/10 text-error border-error/30'
                            : 'border-border-subtle text-text-muted hover:border-error/30'
                        }`}>
                        {r}
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={rejectReason}
                    onChange={e => setRejectReason(e.target.value)}
                    rows={2}
                    placeholder="O escribe un motivo personalizado..."
                    className="w-full border border-border-subtle rounded-lg px-3 py-2 text-sm bg-surface text-on-surface resize-none focus:outline-none focus:ring-2 focus:ring-error/30"
                  />
                  <div className="flex gap-2">
                    <button onClick={rejectOrder} disabled={!rejectReason.trim() || quickSaving}
                      className="flex-1 flex items-center justify-center gap-2 bg-error text-white text-sm font-semibold py-2 rounded-lg hover:opacity-90 disabled:opacity-60 transition-opacity">
                      {quickSaving ? <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" /> : <XCircle className="w-4 h-4" />}
                      Confirmar rechazo
                    </button>
                    <button onClick={() => { setShowRejectForm(false); setRejectReason(''); }}
                      className="px-3 py-2 text-sm text-text-muted hover:text-on-surface transition-colors border border-border-subtle rounded-lg">
                      Cancelar
                    </button>
                  </div>
                </div>
              )}

              {/* REJECTED — show reason */}
              {status === 'rejected' && (
                <div className="bg-error/5 border border-error/20 rounded-lg p-3 text-sm text-error">
                  <p className="font-medium mb-1">Pedido rechazado</p>
                  {line?.rejectionReason && (
                    <p className="text-xs text-text-muted">{line.rejectionReason}</p>
                  )}
                </div>
              )}

              {/* ASSIGNED (paid) — start work */}
              {status === 'assigned' && (
                <button onClick={() => quickAction('in_progress')} disabled={quickSaving}
                  className="w-full flex items-center justify-center gap-2 bg-tertiary text-white text-sm font-semibold py-2.5 rounded-lg hover:opacity-90 disabled:opacity-60 transition-opacity">
                  {quickSaving ? <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" /> : <PlayCircle className="w-4 h-4" />}
                  Comenzar trabajo
                </button>
              )}

              {/* IN PROGRESS — deliver */}
              {status === 'in_progress' && (
                <button
                  onClick={() => quickAction('delivered', '¿Marcar este trabajo como entregado? El cliente recibirá una notificación.')}
                  disabled={quickSaving}
                  className="w-full flex items-center justify-center gap-2 bg-verified-green text-white text-sm font-semibold py-2.5 rounded-lg hover:opacity-90 disabled:opacity-60 transition-opacity">
                  {quickSaving ? <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" /> : <CheckCircle2 className="w-4 h-4" />}
                  Marcar como entregado
                </button>
              )}
            </div>
          )}

          {/* Status + save */}
          <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5 sticky top-6">
            <h2 className="font-semibold text-on-surface mb-4">Estado del trabajo</h2>
            <div className="space-y-2 mb-5">
              {STATUSES.map(s => (
                <button key={s.value} onClick={() => setStatus(s.value)}
                  className={`w-full text-left text-sm px-3 py-2.5 rounded-lg border transition-colors ${
                    status === s.value
                      ? 'bg-primary/10 text-primary border-primary/30 font-medium'
                      : 'border-border-subtle text-text-muted hover:border-primary/20'
                  }`}>
                  {s.label}
                </button>
              ))}
            </div>
            <button onClick={saveProgress} disabled={saving}
              className="w-full flex items-center justify-center gap-2 bg-primary text-on-primary text-sm font-semibold py-2.5 rounded-lg hover:bg-primary-container disabled:opacity-60 transition-colors">
              {saving
                ? <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-on-primary" />
                : <Save className="w-4 h-4" />}
              Guardar cambios
            </button>

            {deliverables.length > 0 && (
              <div className="mt-4 pt-4 border-t border-border-subtle">
                <div className="flex items-center justify-between text-xs text-text-muted mb-1.5">
                  <span>Progreso de entregables</span>
                  <span className="font-medium text-on-surface">{progress}%</span>
                </div>
                <div className="h-1.5 bg-surface-container rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progress}%` }} />
                </div>
                <p className="text-xs text-text-muted mt-1.5">{completed.length} de {deliverables.length} completados</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Standalone copy button for the GBP block to avoid hook-in-loop issues
function CopyGbpButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button onClick={copy} title="Copiar URL"
      className="shrink-0 p-1 text-verified-green/60 hover:text-verified-green transition-colors rounded">
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}
