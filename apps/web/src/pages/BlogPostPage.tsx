import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { API_URL } from '../context/AuthContext';
import { ArrowLeft, Calendar, Loader2 } from 'lucide-react';
import { Badge } from '../components/ui/Badge';

export function BlogPostPage() {
  const { slug } = useParams();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/home/blog/${slug}`)
      .then(res => res.json())
      .then(data => setPost(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-surface px-4 text-center">
        <h1 className="text-3xl font-bold text-on-surface mb-2">Artículo no encontrado</h1>
        <p className="text-text-muted mb-6">El artículo que buscas no existe o ha sido movido.</p>
        <Link to="/blog" className="px-6 py-2 bg-primary text-on-primary rounded-xl font-medium">Volver al Blog</Link>
      </div>
    );
  }

  return (
    <div className="bg-surface min-h-screen py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/blog" className="inline-flex items-center gap-2 text-primary hover:underline font-medium mb-8">
          <ArrowLeft className="w-4 h-4" /> Volver al Blog
        </Link>
        
        <div className="mb-8">
          <Badge variant="default" className="mb-4">{post.category.replace('_', ' ')}</Badge>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-on-surface mb-4 leading-tight">{post.title}</h1>
          <p className="text-xl text-text-muted mb-6">{post.excerpt}</p>
          
          <div className="flex items-center gap-4 text-sm text-text-muted border-b border-border-subtle pb-8">
            <span className="font-semibold text-on-surface">Por {post.authorName}</span>
            <span>|</span>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              <span>{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('es-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Borrador'}</span>
            </div>
          </div>
        </div>

        {post.imageUrl && (
          <img src={post.imageUrl} alt={post.title} className="w-full rounded-2xl mb-12 shadow-sm object-cover max-h-[500px]" />
        )}

        <div 
          className="prose prose-lg max-w-none text-on-surface prose-headings:text-on-surface prose-a:text-primary hover:prose-a:text-primary-container"
          dangerouslySetInnerHTML={{ __html: post.content || 'Sin contenido' }}
        />
      </div>
    </div>
  );
}
