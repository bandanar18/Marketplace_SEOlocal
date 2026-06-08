import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { API_URL } from '../context/AuthContext';
import { BookOpen, Calendar, ArrowRight, Loader2 } from 'lucide-react';
import { Badge } from '../components/ui/Badge';

export function BlogPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/home/blog`)
      .then(res => res.json())
      .then(data => setPosts(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-surface min-h-screen">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary-container to-secondary py-20">
        {/* Decorative shapes */}
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-on-primary/5 -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full bg-on-primary/5 translate-y-1/2 -translate-x-1/3" />
        <div className="absolute top-1/2 left-1/4 w-36 h-36 rounded-full bg-on-primary/[0.03] -translate-y-1/2" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4 text-on-primary drop-shadow-sm">Blog de SEO Local</h1>
          <p className="text-lg sm:text-xl text-on-primary/80 max-w-2xl">
            Guías, noticias, tutoriales y casos de éxito para dominar tu presencia en Google.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 bg-surface-container-lowest rounded-2xl border border-border-subtle">
            <BookOpen className="w-16 h-16 text-text-muted mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-semibold text-on-surface mb-2">No hay artículos publicados</h3>
            <p className="text-text-muted">Pronto añadiremos más contenido educativo.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map(post => (
              <div key={post.id} className="bg-surface-container-lowest border border-border-subtle rounded-2xl overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
                {post.imageUrl && (
                  <img src={post.imageUrl} alt={post.title} className="w-full h-48 object-cover" />
                )}
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center justify-between mb-3">
                    <Badge variant="default">{post.category.replace('_', ' ')}</Badge>
                    {post.isFeatured && <Badge variant="success">Destacado</Badge>}
                  </div>
                  
                  <h3 className="text-xl font-bold text-on-surface mb-2 line-clamp-2">{post.title}</h3>
                  <p className="text-text-muted text-sm line-clamp-3 mb-4 flex-1">
                    {post.excerpt || 'Lee más sobre este artículo...'}
                  </p>

                  <div className="flex items-center gap-2 text-xs text-text-muted mb-4 border-t border-border-subtle pt-4">
                    <Calendar className="w-4 h-4" />
                    <span>{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('es-US') : 'Borrador'}</span>
                    <span className="ml-auto">Por {post.authorName}</span>
                  </div>

                  <Link 
                    to={`/blog/${post.slug}`}
                    className="w-full py-2.5 px-4 rounded-xl border border-primary text-primary font-medium flex items-center justify-center gap-2 hover:bg-primary/5 transition-colors"
                  >
                    Leer Artículo <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
