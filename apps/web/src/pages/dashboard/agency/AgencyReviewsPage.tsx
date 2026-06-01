import { useEffect, useState } from 'react';
import { Star, MessageCircle, Send } from 'lucide-react';
import { useAuth, API_URL } from '../../../context/AuthContext';
import { Rating } from '../../../components/ui/Rating';

interface Review {
  id: string;
  authorName: string;
  rating: number;
  title: string | null;
  content: string;
  isVerified: boolean;
  agencyResponse: string | null;
  createdAt: string;
}

export function AgencyReviewsPage() {
  const { token } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);

  const load = async () => {
    setLoading(true);
    const data = await fetch(`${API_URL}/agency-dashboard/reviews`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(r => r.json());
    setReviews(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => {
    if (token) load();
  }, [token]);

  const handleReply = async (reviewId: string) => {
    if (!replyText.trim()) return;
    setSending(true);
    await fetch(`${API_URL}/agency-dashboard/reviews/${reviewId}/reply`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: replyText })
    });
    setReplyingTo(null);
    setReplyText('');
    setSending(false);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-on-surface">Reseñas de Clientes</h1>
        <p className="text-sm text-text-muted mt-0.5">Gestiona y responde las valoraciones de tus servicios.</p>
      </div>

      {loading ? (
        <div className="text-center text-text-muted py-8">Cargando reseñas...</div>
      ) : reviews.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-12 text-center">
          <Star className="w-12 h-12 text-outline-variant mx-auto mb-3" />
          <p className="text-text-muted font-medium">Aún no tienes reseñas</p>
          <p className="text-sm text-text-muted mt-1">Cuando finalices pedidos, los clientes podrán dejarte una reseña.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map(review => (
            <div key={review.id} className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5">
              <div className="flex flex-col sm:flex-row justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-on-surface">{review.authorName}</span>
                    {review.isVerified && (
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-verified-green/10 text-verified-green px-2 py-0.5 rounded-full">
                        Verificado
                      </span>
                    )}
                    <span className="text-xs text-text-muted">· {new Date(review.createdAt).toLocaleDateString()}</span>
                  </div>
                  <Rating value={review.rating} />
                </div>
              </div>

              {review.title && <h3 className="font-semibold text-on-surface mb-1">{review.title}</h3>}
              <p className="text-sm text-on-surface-variant whitespace-pre-wrap">{review.content}</p>

              {review.agencyResponse ? (
                <div className="mt-4 bg-surface rounded-lg p-4 border border-border-subtle">
                  <div className="flex items-center gap-2 text-xs font-semibold text-primary mb-1">
                    <MessageCircle className="w-3.5 h-3.5" />
                    Tu respuesta
                  </div>
                  <p className="text-sm text-on-surface-variant whitespace-pre-wrap">{review.agencyResponse}</p>
                </div>
              ) : replyingTo === review.id ? (
                <div className="mt-4 space-y-3">
                  <textarea
                    autoFocus
                    rows={3}
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    placeholder="Escribe tu respuesta pública..."
                    className="w-full border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm bg-surface text-on-surface resize-none focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleReply(review.id)}
                      disabled={sending || !replyText.trim()}
                      className="flex items-center gap-2 bg-primary text-on-primary text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary-container disabled:opacity-60 transition-colors"
                    >
                      {sending ? <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-on-primary" /> : <Send className="w-3.5 h-3.5" />}
                      Responder
                    </button>
                    <button
                      onClick={() => { setReplyingTo(null); setReplyText(''); }}
                      className="text-sm text-text-muted hover:text-on-surface px-3 py-2"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setReplyingTo(review.id)}
                  className="mt-4 flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  <MessageCircle className="w-4 h-4" /> Responder a esta reseña
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
