import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ChevronRight, CheckCircle, Clock, Package, Building2,
  MessageSquare, Send, AlertCircle, DollarSign, Star,
  CreditCard, Lock, ShieldCheck, ThumbsUp,
} from 'lucide-react';
import { useAuth, API_URL } from '../../../context/AuthContext';
import { ChatBox } from '../../../components/chat/ChatBox';
import { DeliverableView } from '../../../components/deliverables/DeliverableView';
import { CitationMasterView } from '../../../components/deliverables/CitationMaster';
import { ContentMasterView } from '../../../components/deliverables/ContentMaster';
import { DeliverablesSection } from '../../../components/deliverables/DeliverablesSection';
import { LocalGridView } from '../../../components/deliverables/LocalGrid';
import { normalizeMaster } from '../../../lib/citationMaster';

interface Update { id: string; authorRole: string; authorName: string; message: string; createdAt: string }
interface OrderLine {
  id: string; productName: string; status: string; priceUnit: string; priceSubtotal: string;
  agencyNotes?: string;
  rejectionReason?: string;
  deliverableResults?: Array<{ id: string; type: string; status: string; data: Record<string, unknown> | null }>;
  servicePackage?: { deliverables?: string[]; shortDescription: string; template: { category: { name: string } } };
  agencyProfile: { agencyName: string; agencySlug: string };
  clientBusiness?: { name: string; city?: string };
  updates: Update[];
}
interface Order {
  id: string; orderNumber: string; status: string; amountTotal: string; createdAt: string;
  orderLines: OrderLine[];
}

const STATUS_LABEL: Record<string, { label: string; class: string }> = {
  draft:            { label: 'En revisión',    class: 'bg-rating-gold/10 text-rating-gold' },
  pending_payment:  { label: 'Pago pendiente', class: 'bg-tertiary/10 text-tertiary' },
  rejected:         { label: 'Rechazado',      class: 'bg-error/10 text-error' },
  assigned:         { label: 'Asignado',       class: 'bg-tertiary/10 text-tertiary' },
  in_progress:      { label: 'En progreso',    class: 'bg-rating-gold/10 text-rating-gold' },
  delivered:        { label: 'Entregado',      class: 'bg-verified-green/10 text-verified-green' },
  completed:        { label: 'Completado',     class: 'bg-verified-green/10 text-verified-green' },
  paid:             { label: 'Pagado',         class: 'bg-verified-green/10 text-verified-green' },
  cancelled:        { label: 'Cancelado',      class: 'bg-error/10 text-error' },
};



function PaymentSimulator({ orderId, total, userName, token, onPaid }: {
  orderId: string; total: string; userName: string; token: string; onPaid: () => void;
}) {
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardName,   setCardName]   = useState(userName);
  const [expiry,     setExpiry]     = useState('12/28');
  const [cvv,        setCvv]        = useState('123');
  const [paying,     setPaying]     = useState(false);
  const [error,      setError]      = useState('');

  const formatCard = (v: string) =>
    v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

  const formatExpiry = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 4);
    return d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  };

  const handlePay = async () => {
    setPaying(true); setError('');
    try {
      const res = await fetch(`${API_URL}/orders/${orderId}/pay`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('No se pudo procesar el pago');
      onPaid();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setPaying(false);
    }
  };

  const inputCls = 'w-full border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40 font-mono';

  return (
    <div className="bg-surface-container-lowest rounded-xl border-2 border-rating-gold/40 overflow-hidden">
      {/* Header */}
      <div className="bg-rating-gold/10 px-5 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-rating-gold shrink-0" />
          <span className="font-semibold text-rating-gold text-sm">Pago pendiente · ${Number(total).toFixed(2)}</span>
        </div>
        <span className="flex items-center gap-1 text-xs text-text-muted bg-surface-container px-2 py-0.5 rounded-full">
          <Lock className="w-3 h-3" /> Simulación
        </span>
      </div>

      <div className="p-5 space-y-4">
        <p className="text-sm text-text-muted">
          Completa el pago para que la agencia pueda comenzar a trabajar en tu servicio.
        </p>

        {/* Card visual */}
        <div className="relative bg-gradient-to-br from-primary to-primary/70 rounded-xl p-5 text-on-primary overflow-hidden select-none">
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-on-primary/5 -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-on-primary/5 translate-y-1/2 -translate-x-1/2" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <CreditCard className="w-8 h-8 opacity-80" />
              <span className="text-xs font-bold tracking-widest opacity-70">VISA</span>
            </div>
            <p className="text-lg font-mono tracking-widest mb-4 opacity-90">{cardNumber || '•••• •••• •••• ••••'}</p>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[10px] opacity-60 uppercase tracking-wider mb-0.5">Titular</p>
                <p className="text-sm font-medium uppercase tracking-wide">{cardName || '—'}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] opacity-60 uppercase tracking-wider mb-0.5">Vence</p>
                <p className="text-sm font-mono">{expiry || 'MM/AA'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Form fields */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-text-muted mb-1.5">Número de tarjeta</label>
            <input value={cardNumber}
              onChange={e => setCardNumber(formatCard(e.target.value))}
              maxLength={19} placeholder="1234 5678 9012 3456"
              className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-muted mb-1.5">Nombre en la tarjeta</label>
            <input value={cardName}
              onChange={e => setCardName(e.target.value.toUpperCase())}
              placeholder="NOMBRE APELLIDO"
              className={`${inputCls} uppercase`} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1.5">Vencimiento</label>
              <input value={expiry}
                onChange={e => setExpiry(formatExpiry(e.target.value))}
                maxLength={5} placeholder="MM/AA"
                className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1.5">CVV</label>
              <input value={cvv}
                onChange={e => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                maxLength={4} placeholder="123" type="password"
                className={inputCls} />
            </div>
          </div>
        </div>

        {error && (
          <p className="text-sm text-error bg-error/5 border border-error/20 rounded-lg px-3 py-2">{error}</p>
        )}

        <button onClick={handlePay} disabled={paying || !cardNumber || !cardName || !expiry || !cvv}
          className="w-full flex items-center justify-center gap-2 bg-primary text-on-primary font-semibold py-3 rounded-xl hover:bg-primary-container disabled:opacity-50 transition-colors text-sm">
          {paying
            ? <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-on-primary" />
            : <ShieldCheck className="w-5 h-5" />}
          {paying ? 'Procesando...' : `Pagar $${Number(total).toFixed(2)}`}
        </button>

        <p className="text-xs text-center text-text-muted flex items-center justify-center gap-1">
          <Lock className="w-3 h-3" /> Pago simulado — no se realizará ningún cargo real
        </p>
      </div>
    </div>
  );
}

function ReviewForm({ lineId, agencyName, headers }: {
  lineId: string; agencyName: string;
  headers: Record<string, string>;
}) {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!rating || !content.trim()) return;
    setSubmitting(true); setError('');
    try {
      const res = await fetch(`${API_URL}/orders/order-lines/${lineId}/review`, {
        method: 'POST', headers,
        body: JSON.stringify({ rating, content: content.trim(), title: title.trim() || undefined }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Error al enviar la reseña');
      }
      setSubmitted(true);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) return (
    <div className="p-5 bg-verified-green/5 border-t border-border-subtle">
      <div className="flex items-center gap-2 text-verified-green font-medium text-sm">
        <CheckCircle className="w-4 h-4" />
        Reseña enviada — pendiente de aprobación. ¡Gracias por tu opinión!
      </div>
    </div>
  );

  return (
    <div className="p-5 border-t border-border-subtle">
      <h3 className="text-sm font-semibold text-on-surface flex items-center gap-2 mb-4">
        <Star className="w-4 h-4 text-rating-gold" />
        ¿Cómo fue tu experiencia con {agencyName}?
      </h3>
      {/* Stars */}
      <div className="flex items-center gap-1 mb-4">
        {[1, 2, 3, 4, 5].map(n => (
          <button key={n}
            onClick={() => setRating(n)}
            onMouseEnter={() => setHovered(n)}
            onMouseLeave={() => setHovered(0)}
            className="transition-transform hover:scale-110">
            <Star className={`w-7 h-7 transition-colors ${
              n <= (hovered || rating)
                ? 'text-rating-gold fill-rating-gold'
                : 'text-outline-variant'
            }`} />
          </button>
        ))}
        {rating > 0 && (
          <span className="ml-2 text-sm text-text-muted">
            {['', 'Muy malo', 'Malo', 'Regular', 'Bueno', 'Excelente'][rating]}
          </span>
        )}
      </div>
      <div className="space-y-3">
        <input value={title} onChange={e => setTitle(e.target.value)}
          placeholder="Título de tu reseña (opcional)"
          className="w-full border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40" />
        <textarea value={content} onChange={e => setContent(e.target.value)}
          rows={3} placeholder="Cuéntanos cómo fue el trabajo realizado..."
          className="w-full border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm bg-surface text-on-surface resize-none focus:outline-none focus:ring-2 focus:ring-primary/40" />
        {error && <p className="text-xs text-error">{error}</p>}
        <button onClick={submit} disabled={!rating || !content.trim() || submitting}
          className="flex items-center gap-2 bg-primary text-on-primary text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary-container disabled:opacity-50 transition-colors">
          {submitting ? <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-on-primary" /> : <Star className="w-4 h-4" />}
          Enviar reseña
        </button>
      </div>
    </div>
  );
}

export function ClientOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { token, user } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<Record<string, string>>({});
  const [sending, setSending] = useState<string | null>(null);
  const [accepting, setAccepting] = useState<string | null>(null);
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  const load = async () => {
    setLoading(true);
    const data = await fetch(`${API_URL}/orders/my-orders/${id}`, { headers }).then(r => r.json());
    setOrder(data);
    setLoading(false);
  };

  useEffect(() => { if (token && id) load(); }, [token, id]);

  const sendMessage = async (lineId: string) => {
    const msg = messages[lineId]?.trim();
    if (!msg) return;
    setSending(lineId);
    await fetch(`${API_URL}/orders/order-lines/${lineId}/updates`, {
      method: 'POST', headers, body: JSON.stringify({ message: msg }),
    });
    setMessages(p => ({ ...p, [lineId]: '' }));
    await load();
    setSending(null);
  };

  const acceptDelivery = async (lineId: string) => {
    if (!confirm('¿Confirmas que has revisado los entregables y aceptas la entrega?')) return;
    setAccepting(lineId);
    try {
      await fetch(`${API_URL}/orders/order-lines/${lineId}/accept-delivery`, {
        method: 'POST', headers,
      });
      await load();
    } catch (e) {
      console.error(e);
    } finally {
      setAccepting(null);
    }
  };

  if (loading) return <div className="text-center text-text-muted py-12">Cargando orden...</div>;
  if (!order) return (
    <div className="text-center py-12">
      <AlertCircle className="w-10 h-10 text-error mx-auto mb-3" />
      <p className="text-text-muted">Orden no encontrada</p>
      <Link to="/dashboard/client/orders" className="text-sm text-primary hover:underline mt-2 inline-block">← Volver</Link>
    </div>
  );

  const orderStatus = STATUS_LABEL[order.status] || { label: order.status, class: 'bg-surface-container text-text-muted' };

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-text-muted">
        <Link to="/dashboard/client/orders" className="hover:text-primary">Mis pedidos</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-on-surface font-medium">{order.orderNumber}</span>
      </nav>

      {/* Header */}
      <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-xl font-bold text-on-surface">{order.orderNumber}</h1>
            <p className="text-sm text-text-muted mt-0.5">
              {new Date(order.createdAt).toLocaleDateString('es-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${orderStatus.class}`}>{orderStatus.label}</span>
            <span className="font-bold text-on-surface flex items-center gap-0.5">
              <DollarSign className="w-3.5 h-3.5 text-primary" />{Number(order.amountTotal).toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Payment simulation — shown when order is pending_payment */}
      {order.status === 'pending_payment' && token && (
        <PaymentSimulator
          orderId={order.id}
          total={order.amountTotal}
          userName={user?.name ?? ''}
          token={token}
          onPaid={load}
        />
      )}

      {/* Order lines */}
      {order.orderLines.map(line => {
        const lineStatus = STATUS_LABEL[line.status] || STATUS_LABEL.draft;
        const citationData = line.deliverableResults?.find(d => d.type === 'citation_master')?.data ?? null;
        const business = normalizeMaster(citationData);
        const CONTENT_TYPES = ['posts_created', 'news_created', 'updates_created', 'reviews_created'];
        const GRID_TYPES = ['audit_local_pack', 'audit_heatmap'];

        return (
          <div key={line.id} className="bg-surface-container-lowest rounded-xl border border-border-subtle overflow-hidden">
            {/* Line header */}
            <div className="p-5 border-b border-border-subtle">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-xs text-text-muted">{line.servicePackage?.template.category.name}</span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${lineStatus.class}`}>{lineStatus.label}</span>
                  </div>
                  <h2 className="font-bold text-on-surface">{line.productName}</h2>
                  {line.servicePackage && (
                    <p className="text-sm text-text-muted mt-0.5">{line.servicePackage.shortDescription}</p>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-on-surface">${Number(line.priceUnit).toFixed(2)}</p>
                </div>
              </div>

              {/* Meta */}
              <div className="flex items-center gap-4 mt-3 text-xs text-text-muted flex-wrap">
                <span className="flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" />
                  <Link to={`/agencias/${line.agencyProfile.agencySlug}`} className="hover:text-primary hover:underline">
                    {line.agencyProfile.agencyName}
                  </Link>
                </span>
                {line.clientBusiness && (
                  <span className="flex items-center gap-1">
                    <Package className="w-3.5 h-3.5" />{line.clientBusiness.name}
                    {line.clientBusiness.city && ` · ${line.clientBusiness.city}`}
                  </span>
                )}
              </div>
            </div>

            {/* Deliverables — structured results */}
            {line.deliverableResults && line.deliverableResults.length > 0 && (
              <div className="p-5 border-b border-border-subtle space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-on-surface flex items-center gap-2">
                    <Package className="w-4 h-4 text-primary" /> Entregables
                  </h3>
                  <span className="text-xs text-text-muted">
                    {line.deliverableResults.filter(d => d.status === 'completed').length}/{line.deliverableResults.length} completados
                  </span>
                </div>
                <DeliverablesSection
                  results={line.deliverableResults}
                  renderItem={dr =>
                    dr.type === 'citation_master'
                      ? <CitationMasterView key={dr.id} deliverable={dr} />
                      : GRID_TYPES.includes(dr.type)
                        ? <LocalGridView key={dr.id} deliverable={dr}
                            variant={dr.type === 'audit_heatmap' ? 'heatmap' : 'local_pack'} />
                        : CONTENT_TYPES.includes(dr.type)
                          ? <ContentMasterView key={dr.id} deliverable={dr} business={business} />
                          : <DeliverableView key={dr.id} deliverable={dr} />
                  }
                />
              </div>
            )}

            {/* In-review banner */}
            {line.status === 'draft' && (
              <div className="px-5 py-4 border-b border-border-subtle bg-rating-gold/5 flex items-start gap-3">
                <Clock className="w-4 h-4 text-rating-gold shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-rating-gold">En revisión por la agencia</p>
                  <p className="text-xs text-text-muted mt-0.5">
                    La agencia está revisando si puede atender tu pedido. Recibirás una notificación cuando acepte o necesite rechazarlo.
                  </p>
                </div>
              </div>
            )}

            {/* Rejection notice */}
            {line.status === 'rejected' && (
              <div className="px-5 py-4 border-b border-border-subtle bg-error/5 flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-error shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-error">La agencia no puede atender este pedido</p>
                  {line.rejectionReason && (
                    <p className="text-xs text-text-muted mt-0.5">Motivo: {line.rejectionReason}</p>
                  )}
                  <p className="text-xs text-text-muted mt-1">
                    Puedes buscar otra agencia en el <a href="/servicios" className="text-primary hover:underline">catálogo de servicios</a>.
                  </p>
                </div>
              </div>
            )}

            {/* Delivered — accept delivery banner */}
            {line.status === 'delivered' && (
              <div className="px-5 py-5 border-b border-border-subtle bg-gradient-to-r from-verified-green/5 to-tertiary/5">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-verified-green/10 flex items-center justify-center shrink-0">
                    <Package className="w-5 h-5 text-verified-green" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-verified-green">¡La agencia ha entregado el trabajo!</p>
                    <p className="text-xs text-text-muted mt-0.5">
                      Revisa los entregables arriba y, si todo está correcto, acepta la entrega para completar el pedido y dejar tu reseña.
                    </p>
                    <button
                      onClick={() => acceptDelivery(line.id)}
                      disabled={accepting === line.id}
                      className="mt-3 inline-flex items-center gap-2 bg-verified-green text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-verified-green/90 disabled:opacity-60 transition-all shadow-sm hover:shadow-md"
                    >
                      {accepting === line.id
                        ? <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                        : <ThumbsUp className="w-4 h-4" />}
                      Aceptar entrega
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Agency notes */}
            {line.agencyNotes && (
              <div className="px-5 py-4 border-b border-border-subtle bg-tertiary/5">
                <p className="text-xs font-semibold text-tertiary mb-1">Notas de la agencia</p>
                <p className="text-sm text-on-surface whitespace-pre-line">{line.agencyNotes}</p>
              </div>
            )}

            {/* Updates / chat */}
            <div className="p-5">
              <h3 className="text-sm font-semibold text-on-surface flex items-center gap-2 mb-3">
                <MessageSquare className="w-4 h-4 text-primary" /> Actualizaciones
              </h3>

              {line.updates.length === 0 ? (
                <p className="text-xs text-text-muted py-2">Sin actualizaciones aún. La agencia publicará novedades aquí.</p>
              ) : (
                <div className="space-y-3 mb-4">
                  {line.updates.map(u => (
                    <div key={u.id} className={`flex gap-3 ${u.authorRole === 'client' ? 'flex-row-reverse' : ''}`}>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        u.authorRole === 'agency' ? 'bg-tertiary/10 text-tertiary' : 'bg-primary/10 text-primary'
                      }`}>
                        {u.authorName.slice(0, 1).toUpperCase()}
                      </div>
                      <div className={`max-w-[80%] ${u.authorRole === 'client' ? 'items-end' : 'items-start'} flex flex-col`}>
                        <div className={`text-xs text-text-muted mb-0.5 ${u.authorRole === 'client' ? 'text-right' : ''}`}>
                          {u.authorName} · {new Date(u.createdAt).toLocaleDateString('es-US', { month: 'short', day: 'numeric' })}
                        </div>
                        <div className={`text-sm px-3.5 py-2.5 rounded-xl ${
                          u.authorRole === 'agency'
                            ? 'bg-surface border border-border-subtle text-on-surface'
                            : 'bg-primary text-on-primary'
                        }`}>
                          {u.message}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Chat - Mensajería Interna */}
              <div className="mt-8">
                <ChatBox lineId={line.id} />
              </div>
            </div>

            {/* Review — only when completed */}
            {line.status === 'completed' && token && (
              <ReviewForm
                lineId={line.id}
                agencyName={line.agencyProfile.agencyName}
                headers={headers}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
