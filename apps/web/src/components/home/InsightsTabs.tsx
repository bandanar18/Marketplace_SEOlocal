import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Quote, ArrowRight, BookOpen, Calendar, CheckCircle } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Rating } from '../ui/Rating';
import type { Review, BlogPost } from '../../lib/api';
import { sectionReveal, staggerContainer, fadeInUp, viewportOnce, spring, easeOut } from '../../lib/motion';

interface Props {
  reviews: Review[];
  posts: BlogPost[];
}
type Tab = 'reviews' | 'blog';

const CATEGORY_LABELS: Record<string, string> = {
  guide: 'Guía', news: 'Noticias', faq: 'FAQ', glossary: 'Glosario',
  case_study: 'Caso de Éxito', comparison: 'Comparativa', tutorial: 'Tutorial',
};

const CATEGORY_COLORS: Record<string, string> = {
  guide: 'bg-primary/10 text-primary',
  news: 'bg-tertiary/10 text-tertiary',
  case_study: 'bg-verified-green/10 text-verified-green',
  tutorial: 'bg-rating-gold/10 text-rating-gold',
};

export function InsightsTabs({ reviews, posts }: Props) {
  const [tab, setTab] = useState<Tab>('reviews');
  if (reviews.length === 0 && posts.length === 0) return null;

  return (
    <motion.section
      className="py-12 bg-surface" id="insights"
      initial="hidden" whileInView="show" viewport={viewportOnce}
      variants={sectionReveal}>
      <div className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-on-surface">Conoce más</h2>
            <p className="text-sm text-text-muted mt-1">Reseñas reales y contenido educativo para tomar la mejor decisión.</p>
          </div>
          <motion.div whileHover={{ x: 2 }} whileTap={{ scale: 0.97 }} transition={spring}>
            <Link to={tab === 'reviews' ? '#' : '/blog'} className="shrink-0">
              <Button variant="ghost" className="text-primary hover:text-primary-container">
                {tab === 'blog' ? 'Ver blog' : 'Ver más'} <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </motion.div>
        </div>

        {/* Sliding pill tabs */}
        <div className="relative inline-flex items-center bg-surface-container/80 backdrop-blur-sm border border-border-subtle rounded-full p-1 mb-6">
          {(['reviews', 'blog'] as Tab[]).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`relative z-10 inline-flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-full transition-colors duration-300 ${
                tab === t ? 'text-on-primary' : 'text-text-muted hover:text-on-surface'
              }`}>
              {tab === t && (
                <motion.div layoutId="pillInsights" transition={spring}
                  className="absolute inset-0 bg-primary rounded-full shadow-md shadow-primary/20" />
              )}
              <span className="relative inline-flex items-center gap-1.5">
                {t === 'reviews' ? <Star className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
                {t === 'reviews' ? 'Reseñas' : 'Blog'}
                <span className="ml-1.5 text-[10px] font-bold opacity-80">({t === 'reviews' ? reviews.length : posts.length})</span>
              </span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={tab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: easeOut }}>
            {tab === 'reviews' ? (
              <motion.div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                variants={staggerContainer(0.07)} initial="hidden" animate="show">
                {reviews.slice(0, 6).map(r => (
                  <motion.div key={r.id} variants={fadeInUp}
                    whileHover={{ y: -6, boxShadow: '0 18px 40px -16px rgba(0,0,0,0.15)' }}
                    transition={spring}
                    className="bg-surface-container-lowest rounded-2xl border border-border-subtle p-5">
                    <Quote className="w-5 h-5 text-primary/30 mb-2" />
                    <Rating value={r.rating} showText={false} className="mb-2" />
                    {r.title && <h3 className="font-semibold text-on-surface mb-1.5">{r.title}</h3>}
                    <p className="text-sm text-text-muted line-clamp-3 mb-3">{r.content}</p>
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 text-on-surface font-medium">
                        {r.authorName}
                        {r.isVerified && <CheckCircle className="w-3 h-3 text-verified-green" />}
                      </div>
                      <Link to={`/agencias/${r.agency.agencySlug}`} className="text-text-muted hover:text-primary truncate max-w-[120px] transition-colors">
                        {r.agency.agencyName}
                      </Link>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <motion.div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
                variants={staggerContainer(0.05)} initial="hidden" animate="show">
                {posts.slice(0, 8).map(p => (
                  <motion.div key={p.id} variants={fadeInUp}
                    whileHover={{ y: -6 }} transition={spring}>
                    <Link to={`/blog/${p.slug}`}
                      className="group block bg-surface-container-lowest rounded-2xl border border-border-subtle overflow-hidden h-full flex flex-col">
                      <div className="h-32 bg-gradient-to-br from-primary/10 via-surface-container to-tertiary/10 flex items-center justify-center overflow-hidden relative">
                        <motion.div
                          whileHover={{ scale: 1.25, rotate: 6 }} transition={spring}>
                          <BookOpen className="w-10 h-10 text-primary/40" />
                        </motion.div>
                      </div>
                      <div className="p-4 flex-1 flex flex-col">
                        <Badge variant="outline" className={`text-xs w-fit mb-2 border-0 ${CATEGORY_COLORS[p.category] ?? 'bg-surface-container text-text-muted'}`}>
                          {CATEGORY_LABELS[p.category] ?? p.category}
                        </Badge>
                        <h3 className="font-bold text-sm text-on-surface group-hover:text-primary transition-colors line-clamp-2 mb-2">
                          {p.title}
                        </h3>
                        <p className="text-xs text-text-muted line-clamp-2 flex-1">{p.excerpt}</p>
                        {p.publishedAt && (
                          <p className="text-xs text-text-muted mt-2 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(p.publishedAt).toLocaleDateString('es-US', { day: 'numeric', month: 'short' })}
                          </p>
                        )}
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
