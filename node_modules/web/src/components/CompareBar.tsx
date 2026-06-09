import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Scale, X, Trash2, ArrowRight } from 'lucide-react';
import { useCompare, type CompareKind } from '../context/CompareContext';

export function CompareBar() {
  const navigate = useNavigate();
  const { agencies, services, remove, clear, warning } = useCompare();
  const hasBoth = agencies.length > 0 && services.length > 0;
  const [tab, setTab] = useState<CompareKind>(agencies.length ? 'agencies' : 'services');

  // Auto-switch to the only active tab if one becomes empty
  useEffect(() => {
    if (tab === 'agencies' && agencies.length === 0 && services.length > 0) setTab('services');
    if (tab === 'services' && services.length === 0 && agencies.length > 0) setTab('agencies');
  }, [agencies.length, services.length, tab]);

  if (agencies.length === 0 && services.length === 0) {
    return warning ? <WarningToast message={warning} /> : null;
  }

  const items = tab === 'agencies' ? agencies : services;
  const targetRoute = tab === 'agencies' ? '/comparar/agencias' : '/comparar/servicios';

  const goToCompare = () => {
    if (items.length < 2) return;
    navigate(`${targetRoute}?slugs=${items.join(',')}`);
  };

  return (
    <>
      {warning && <WarningToast message={warning} />}
      <div className="fixed bottom-4 inset-x-4 sm:left-1/2 sm:right-auto sm:bottom-6 sm:-translate-x-1/2 z-40 max-w-3xl mx-auto animate-in slide-in-from-bottom-3 fade-in duration-500">
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl shadow-2xl shadow-primary/10 overflow-hidden backdrop-blur-sm">
          {/* Header / tabs */}
          <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-border-subtle bg-surface-container">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Scale className="w-4 h-4 text-primary" />
              </div>
              {hasBoth ? (
                <div className="flex gap-1">
                  <TabButton active={tab === 'agencies'} count={agencies.length} onClick={() => setTab('agencies')}>Agencias</TabButton>
                  <TabButton active={tab === 'services'} count={services.length} onClick={() => setTab('services')}>Servicios</TabButton>
                </div>
              ) : (
                <span className="text-sm font-semibold text-on-surface">
                  Comparar {tab === 'agencies' ? 'agencias' : 'servicios'} ({items.length})
                </span>
              )}
            </div>
            <button onClick={() => clear()} title="Limpiar todo"
              className="shrink-0 p-1.5 text-text-muted hover:text-error hover:bg-error/10 rounded-lg transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* Chips + CTA */}
          <div className="flex items-center gap-2 px-4 py-3 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap flex-1 min-w-0">
              {items.map(slug => (
                <div key={slug}
                  className="inline-flex items-center gap-1 bg-primary/10 text-primary text-xs font-medium pl-2.5 pr-1 py-1 rounded-full">
                  <span className="truncate max-w-[140px]">{slug}</span>
                  <button onClick={() => remove(tab, slug)} title="Quitar"
                    className="p-0.5 hover:bg-primary/20 rounded-full transition-colors">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {items.length < 2 && (
                <span className="text-xs text-text-muted ml-1">Agrega al menos 2 para comparar</span>
              )}
            </div>
            <button onClick={goToCompare} disabled={items.length < 2}
              className={`shrink-0 inline-flex items-center gap-1.5 bg-primary text-on-primary text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary-container disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 ${
                items.length >= 2 ? 'animate-shine animate-pulse-glow' : ''
              }`}>
              Comparar ({items.length}) <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function TabButton({ active, count, onClick, children }: {
  active: boolean; count: number; onClick: () => void; children: React.ReactNode;
}) {
  return (
    <button onClick={onClick}
      className={`text-xs font-semibold px-2.5 py-1 rounded-full transition-colors ${
        active ? 'bg-primary text-on-primary' : 'text-text-muted hover:bg-surface-container-high'
      }`}>
      {children} <span className={active ? 'opacity-80' : 'opacity-60'}>({count})</span>
    </button>
  );
}

function WarningToast({ message }: { message: string }) {
  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
      <div className="bg-error text-white text-sm px-4 py-2 rounded-lg shadow-lg max-w-md">
        {message}
      </div>
    </div>
  );
}
