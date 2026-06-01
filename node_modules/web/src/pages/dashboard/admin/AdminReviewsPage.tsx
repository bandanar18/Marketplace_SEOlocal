import { useEffect, useState } from 'react';
import { Star, CheckCircle, XCircle } from 'lucide-react';
import { useAuth, API_URL } from '../../../context/AuthContext';

interface Review {
  id: string;
  authorName: string;
  authorEmail?: string;
  rating: number;
  title?: string;
  content: string;
  moderationStatus: string;
  createdAt: string;
  agency: { agencyName: string; agencySlug: string };
}

export function AdminReviewsPage() {
  const { token } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  const load = () => {
    fetch(`${API_URL}/admin/reviews`, { headers })
      .then(r => r.json())
      .then(data => setReviews(Array.isArray(data) ? data : []))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { if (token) load(); }, [token]);

  const approve = async (id: string) => {
    await fetch(`${API_URL}/admin/reviews/${id}/approve`, { method: 'PATCH', headers });
    load();
  };

  const reject = async (id: string) => {
    await fetch(`${API_URL}/admin/reviews/${id}/reject`, { method: 'PATCH', headers });
    load();
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-on-surface">Moderación de Reseñas</h1>
      <p className="text-sm text-text-muted -mt-3">Reseñas pendientes de aprobación</p>

      {loading ? (
        <div className="text-center text-text-muted py-8">Cargando...</div>
      ) : reviews.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-12 text-center">
          <Star className="w-12 h-12 text-text-muted/30 mx-auto mb-3" />
          <p className="text-text-muted">No hay reseñas pendientes</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map(review => (
            <div key={review.id} className="bg-surface-container-lowest rounded-xl border border-border-subtle p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-on-surface">{review.authorName}</span>
                    <span className="flex items-center gap-0.5 text-tertiary text-sm">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-current' : 'text-text-muted/30'}`} />
                      ))}
                    </span>
                  </div>
                  <p className="text-xs text-primary mb-2">Para: {review.agency?.agencyName}</p>
                  {review.title && <p className="text-sm font-medium text-on-surface mb-1">"{review.title}"</p>}
                  <p className="text-sm text-text-muted line-clamp-3">{review.content}</p>
                  <p className="text-xs text-text-muted mt-2">{new Date(review.createdAt).toLocaleDateString('es-US')}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => approve(review.id)}
                    className="flex items-center gap-1.5 text-xs font-medium text-verified-green bg-verified-green/10 hover:bg-verified-green/20 border border-verified-green/20 px-3 py-1.5 rounded-lg transition-colors">
                    <CheckCircle className="w-3.5 h-3.5" /> Aprobar
                  </button>
                  <button onClick={() => reject(review.id)}
                    className="flex items-center gap-1.5 text-xs font-medium text-error bg-error/10 hover:bg-error/20 border border-error/20 px-3 py-1.5 rounded-lg transition-colors">
                    <XCircle className="w-3.5 h-3.5" /> Rechazar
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
