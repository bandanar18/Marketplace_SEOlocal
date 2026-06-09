import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Building2, Zap } from 'lucide-react';
import { AgencyCard } from '../AgencyCard';
import { ServiceCard } from './ServiceCard';
import { SkeletonAgencyCard, SkeletonCard } from '../ui/Skeleton';
import { Button } from '../ui/Button';
import type { FeaturedAgency, PopularService } from '../../lib/api';
import { sectionReveal, staggerContainer, fadeInUp, viewportOnce, spring } from '../../lib/motion';

interface Props {
  agencies: FeaturedAgency[];
  services: PopularService[];
  loading?: boolean;
}

type Tab = 'agencies' | 'services';

export function AgenciesServicesTabs({ agencies, services, loading }: Props) {
  const [tab, setTab] = useState<Tab>('agencies');

  return (
    <motion.section
      className="py-12 bg-surface" id="featured-grid"
      initial="hidden" whileInView="show" viewport={viewportOnce}
      variants={sectionReveal}>
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-on-surface">Lo más destacado</h2>
            <p className="text-sm text-text-muted mt-1">
              Agencias verificadas y servicios populares — selecciona varios para comparar.
            </p>
          </div>
          <motion.a
            href={tab === 'agencies' ? '/agencias' : '/servicios'}
            whileHover={{ x: 2 }} whileTap={{ scale: 0.97 }} transition={spring}
            className="shrink-0">
            <Button variant="ghost" className="text-primary hover:text-primary-container">
              Ver todo <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </motion.a>
        </div>

        {/* Sliding pill tabs (framer layoutId magic) */}
        <div className="relative inline-flex items-center bg-surface-container/80 backdrop-blur-sm border border-border-subtle rounded-full p-1 mb-6">
          {(['agencies', 'services'] as Tab[]).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`relative z-10 inline-flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-full transition-colors duration-300 ${
                tab === t ? 'text-on-primary' : 'text-text-muted hover:text-on-surface'
              }`}>
              {tab === t && (
                <motion.div layoutId="pillAg" transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 bg-primary rounded-full shadow-md shadow-primary/20" />
              )}
              <span className="relative inline-flex items-center gap-1.5">
                {t === 'agencies' ? <Building2 className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
                {t === 'agencies' ? 'Agencias destacadas' : 'Servicios populares'}
                <span className="ml-1.5 text-[10px] font-bold opacity-80">({t === 'agencies' ? agencies.length : services.length})</span>
              </span>
            </button>
          ))}
        </div>

        {/* Animated content swap */}
        <AnimatePresence mode="wait">
          <motion.div key={tab}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
            {tab === 'agencies' ? (
              <motion.div
                className="grid gap-4 sm:grid-cols-2"
                variants={staggerContainer(0.07)} initial="hidden" animate="show">
                {loading
                  ? [1, 2, 3, 4].map(i => <SkeletonAgencyCard key={i} />)
                  : agencies.map(a => (
                      <motion.div key={a.id} variants={fadeInUp}>
                        <AgencyCard
                          id={a.id}
                          name={a.agencyName}
                          rating={Number(a.ratingAverage)}
                          reviews={a.ratingCount}
                          city={a.gbpProfile?.city || ''}
                          state={a.gbpProfile?.state || ''}
                          categories={['SEO Local']}
                          description={a.agencyDescription || 'Agencia de SEO Local enfocada en maximizar tu visibilidad.'}
                          priceFrom={499}
                          isVerified={a.verificationStatus === 'verified'}
                          isPremium={a.isFeatured}
                          slug={a.agencySlug}
                        />
                      </motion.div>
                    ))}
              </motion.div>
            ) : (
              <motion.div
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                variants={staggerContainer(0.05)} initial="hidden" animate="show">
                {loading
                  ? [1, 2, 3, 4].map(i => <SkeletonCard key={i} />)
                  : services.map(s => (
                      <motion.div key={s.id} variants={fadeInUp}>
                        <ServiceCard service={s} />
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
