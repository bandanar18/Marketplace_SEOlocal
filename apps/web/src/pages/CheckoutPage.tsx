import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth, API_URL } from '../context/AuthContext';
import {
  Trash2, ShieldCheck, CreditCard, Building2,
  Plus, Check, MapPin, AlertCircle,
} from 'lucide-react';

interface Business { id: string; name: string; city?: string; industry?: string }

export function CheckoutPage() {
  const { items, removeFromCart, clearCart, total } = useCart();
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [businesses, setBusinesses]           = useState<Business[]>([]);
  const [loadingBiz, setLoadingBiz]           = useState(false);
  const [selectedBizId, setSelectedBizId]     = useState<string | null>(null);
  const [showNewBizForm, setShowNewBizForm]   = useState(false);
  const [newBizName, setNewBizName]           = useState('');
  const [newBizCity, setNewBizCity]           = useState('');
  const [creatingBiz, setCreatingBiz]         = useState(false);
  const [placing, setPlacing]                 = useState(false);
  const [error, setError]                     = useState('');

  const isClient = user?.role === 'client';

  // Load businesses for client users
  useEffect(() => {
    if (!token || !isClient) return;
    setLoadingBiz(true);
    fetch(`${API_URL}/client/businesses`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => {
        const list: Business[] = Array.isArray(data) ? data : [];
        setBusinesses(list);
        // Auto-select if only one
        if (list.length === 1) setSelectedBizId(list[0].id);
      })
      .catch(() => {})
      .finally(() => setLoadingBiz(false));
  }, [token, isClient]);

  const createBusiness = async () => {
    if (!newBizName.trim() || !token) return;
    setCreatingBiz(true);
    try {
      const res = await fetch(`${API_URL}/client/businesses`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newBizName.trim(),
          ...(newBizCity.trim() && { city: newBizCity.trim() }),
        }),
      });
      const biz: Business = await res.json();
      setBusinesses(prev => [...prev, biz]);
      setSelectedBizId(biz.id);
      setShowNewBizForm(false);
      setNewBizName('');
      setNewBizCity('');
    } catch {
      // silently ignore
    } finally {
      setCreatingBiz(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!token) { navigate('/login'); return; }
    setPlacing(true);
    setError('');
    try {
      // 1. Create the order
      const res = await fetch(`${API_URL}/orders/checkout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(item => ({
            servicePackageId: item.serviceId,
            quantity: item.quantity,
            clientBusinessId: selectedBizId || null,
          })),
        }),
      });
      if (!res.ok) throw new Error();
      const order = await res.json();

      // Redirect to order detail — payment step happens there
      clearCart();
      navigate(`/dashboard/client/orders/${order.id}`);
    } catch {
      setError('No se pudo completar el pedido. Intenta de nuevo.');
    } finally {
      setPlacing(false);
    }
  };

  /* ─── Empty cart ─── */
  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-bold text-on-surface mb-4">Tu carrito está vacío</h1>
        <p className="text-text-muted mb-8">Parece que no has seleccionado ningún servicio aún.</p>
        <button onClick={() => navigate('/servicios')}
          className="bg-primary text-on-primary font-semibold px-6 py-2.5 rounded-lg hover:bg-primary-container transition-colors">
          Explorar servicios
        </button>
      </div>
    );
  }

  const selectedBiz = businesses.find(b => b.id === selectedBizId);

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <h1 className="text-3xl font-bold text-on-surface mb-8">Finalizar Compra</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-6">

          {/* ── BUSINESS SELECTOR (clients only) ─────────────────────────── */}
          {isClient && (
            <div className="bg-surface-container-lowest rounded-xl border border-border-subtle overflow-hidden">
              {/* Header */}
              <div className="px-6 py-4 border-b border-border-subtle flex items-start gap-3">
                <Building2 className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <h2 className="font-semibold text-on-surface">
                    ¿Para qué negocio es este servicio?
                  </h2>
                  <p className="text-xs text-text-muted mt-0.5">
                    La agencia usará estos datos para ejecutar el trabajo de SEO Local
                  </p>
                </div>
              </div>

              <div className="p-4 space-y-2">
                {loadingBiz ? (
                  <p className="text-sm text-text-muted py-2 px-1">Cargando negocios...</p>
                ) : (
                  <>
                    {/* Business cards */}
                    {businesses.map(b => {
                      const active = selectedBizId === b.id;
                      return (
                        <button key={b.id} onClick={() => setSelectedBizId(b.id)}
                          className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all ${
                            active
                              ? 'border-primary bg-primary/5 shadow-sm'
                              : 'border-border-subtle hover:border-primary/30 hover:bg-surface-container'
                          }`}>
                          <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                            active ? 'bg-primary text-on-primary' : 'bg-surface-container text-text-muted'
                          }`}>
                            {b.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`font-medium text-sm truncate ${active ? 'text-primary' : 'text-on-surface'}`}>
                              {b.name}
                            </p>
                            {(b.city || b.industry) && (
                              <p className="text-xs text-text-muted flex items-center gap-1 mt-0.5">
                                {b.city && <><MapPin className="w-3 h-3 shrink-0" />{b.city}</>}
                                {b.city && b.industry && ' · '}
                                {b.industry}
                              </p>
                            )}
                          </div>
                          {active && <Check className="w-4 h-4 text-primary shrink-0" />}
                        </button>
                      );
                    })}

                    {/* "None" option if businesses exist */}
                    {businesses.length > 0 && (
                      <button onClick={() => setSelectedBizId(null)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all text-sm ${
                          selectedBizId === null
                            ? 'border-border-subtle bg-surface-container text-text-muted'
                            : 'border-border-subtle text-text-muted hover:bg-surface-container'
                        }`}>
                        <span className="flex-1">Sin negocio asociado</span>
                        {selectedBizId === null && <Check className="w-4 h-4 shrink-0" />}
                      </button>
                    )}

                    {/* Inline new business form */}
                    {showNewBizForm ? (
                      <div className="border border-primary/20 rounded-xl p-4 bg-primary/3 space-y-3">
                        <p className="text-sm font-semibold text-on-surface">Registrar negocio rápido</p>
                        <input
                          value={newBizName}
                          onChange={e => setNewBizName(e.target.value)}
                          placeholder="Nombre del negocio *"
                          className="w-full border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
                        />
                        <input
                          value={newBizCity}
                          onChange={e => setNewBizCity(e.target.value)}
                          placeholder="Ciudad (opcional)"
                          className="w-full border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
                        />
                        <p className="text-xs text-text-muted">
                          Puedes completar el resto de datos en{' '}
                          <span className="text-primary">Mis Negocios</span> después de comprar.
                        </p>
                        <div className="flex gap-2">
                          <button onClick={createBusiness} disabled={!newBizName.trim() || creatingBiz}
                            className="flex-1 flex items-center justify-center gap-2 bg-primary text-on-primary text-sm font-semibold py-2 rounded-lg hover:bg-primary-container disabled:opacity-60 transition-colors">
                            {creatingBiz
                              ? <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-on-primary" />
                              : <Check className="w-4 h-4" />}
                            Guardar y seleccionar
                          </button>
                          <button onClick={() => { setShowNewBizForm(false); setNewBizName(''); setNewBizCity(''); }}
                            className="px-4 py-2 text-sm text-text-muted hover:text-on-surface transition-colors rounded-lg">
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button onClick={() => setShowNewBizForm(true)}
                        className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-border-subtle text-text-muted hover:border-primary/40 hover:text-primary transition-colors text-sm">
                        <Plus className="w-4 h-4" />
                        {businesses.length === 0 ? 'Agregar mi primer negocio' : 'Agregar otro negocio'}
                      </button>
                    )}

                    {/* Empty state hint */}
                    {businesses.length === 0 && !showNewBizForm && (
                      <div className="flex items-start gap-2 px-1 pt-1">
                        <AlertCircle className="w-4 h-4 text-text-muted shrink-0 mt-0.5" />
                        <p className="text-xs text-text-muted">
                          Sin negocio, el servicio se registrará a tu nombre de usuario.
                          Puedes asociarlo más tarde desde tu panel de pedidos.
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {/* ── SERVICES LIST ─────────────────────────────────────────────── */}
          <div className="bg-surface-container-lowest rounded-xl border border-border-subtle overflow-hidden">
            <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between">
              <h2 className="font-semibold text-on-surface">Servicios seleccionados</h2>
              {selectedBiz && (
                <span className="text-xs text-primary bg-primary/5 border border-primary/20 rounded-full px-2.5 py-1 flex items-center gap-1.5">
                  <Building2 className="w-3 h-3" /> {selectedBiz.name}
                </span>
              )}
            </div>
            <div className="divide-y divide-border-subtle">
              {items.map(item => (
                <div key={item.id} className="flex items-start justify-between gap-4 px-6 py-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-on-surface">{item.title}</p>
                    <p className="text-sm text-text-muted">Agencia: {item.agencyName}</p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <p className="font-bold text-on-surface">${(item.price * item.quantity).toFixed(2)}</p>
                      <p className="text-xs text-text-muted">x{item.quantity}</p>
                    </div>
                    <button onClick={() => removeFromCart(item.id)}
                      className="p-1.5 text-text-muted hover:text-error hover:bg-error/10 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── PAYMENT ───────────────────────────────────────────────────── */}
          <div className="bg-surface-container-lowest rounded-xl border border-border-subtle overflow-hidden">
            <div className="px-6 py-4 border-b border-border-subtle">
              <h2 className="font-semibold text-on-surface">Método de Pago</h2>
            </div>
            <div className="px-6 py-4">
              <div className="border border-primary rounded-lg p-4 bg-primary/5 flex items-center gap-3">
                <CreditCard className="h-6 w-6 text-primary shrink-0" />
                <div>
                  <p className="font-medium text-on-surface">Pagar con Tarjeta de Crédito</p>
                  <p className="text-sm text-text-muted">Transacción segura procesada por Stripe</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── ORDER SUMMARY SIDEBAR ─────────────────────────────────────── */}
        <div className="w-full lg:w-80 shrink-0">
          <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-6 sticky top-24 space-y-4">
            <h2 className="font-semibold text-on-surface">Resumen de Orden</h2>

            {/* Business summary */}
            {isClient && (
              <div className={`rounded-lg px-3.5 py-3 text-sm flex items-center gap-2.5 ${
                selectedBiz
                  ? 'bg-verified-green/5 border border-verified-green/20'
                  : 'bg-surface-container border border-border-subtle'
              }`}>
                <Building2 className={`w-4 h-4 shrink-0 ${selectedBiz ? 'text-verified-green' : 'text-text-muted'}`} />
                {selectedBiz ? (
                  <span className="text-on-surface"><span className="font-medium">{selectedBiz.name}</span>{selectedBiz.city ? ` · ${selectedBiz.city}` : ''}</span>
                ) : (
                  <span className="text-text-muted">Sin negocio seleccionado</span>
                )}
              </div>
            )}

            <div className="space-y-2 text-sm text-text-muted">
              <div className="flex justify-between">
                <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} servicios)</span>
                <span className="text-on-surface">${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Impuestos (0%)</span>
                <span className="text-on-surface">$0.00</span>
              </div>
            </div>

            <div className="border-t border-border-subtle pt-4 flex justify-between font-bold text-lg">
              <span className="text-on-surface">Total</span>
              <span className="text-on-surface">${total.toFixed(2)}</span>
            </div>

            {error && (
              <p className="text-sm text-error bg-error/5 border border-error/20 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button onClick={handlePlaceOrder} disabled={placing}
              className="w-full flex items-center justify-center gap-2 bg-primary text-on-primary font-semibold py-3 rounded-lg hover:bg-primary-container disabled:opacity-60 transition-colors text-sm">
              {placing
                ? <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-on-primary" />
                : <ShieldCheck className="w-5 h-5" />}
              {placing ? 'Procesando...' : `Confirmar pedido · $${total.toFixed(2)}`}
            </button>

            <p className="text-xs text-center text-text-muted">
              Al completar la compra aceptas los Términos y Condiciones del marketplace.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
