import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MapPin, Briefcase, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { CityLanding, IndustryLanding } from '../../lib/api';
import { sectionReveal, staggerContainer, fadeInUp, zoomIn, viewportOnce, spring } from '../../lib/motion';

interface Props {
  cities: CityLanding[];
  industries: IndustryLanding[];
}

export function ExploreSection({ cities, industries }: Props) {
  return (
    <motion.section
      className="py-12 bg-surface-container-low relative overflow-hidden"
      id="explore"
      initial="hidden" whileInView="show" viewport={viewportOnce}
      variants={sectionReveal}>

      <motion.div
        className="absolute -top-32 right-0 h-64 w-64 bg-primary/5 rounded-full blur-3xl pointer-events-none"
        animate={{ x: [0, 20, -10, 0], y: [0, -15, 10, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-0 -left-32 h-64 w-64 bg-tertiary/5 rounded-full blur-3xl pointer-events-none"
        animate={{ x: [0, -20, 10, 0], y: [0, 15, -10, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="container mx-auto px-4 relative">
        <motion.div variants={fadeInUp} className="mb-6">
          <h2 className="text-2xl font-bold text-on-surface">Explorar por…</h2>
          <p className="text-sm text-text-muted mt-1">Encuentra agencias por ubicación o por la industria que atienden.</p>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Panel
            icon={<MapPin className="w-5 h-5 text-primary" />}
            title="Por ciudad" count={cities.length}
            seeAll={{ to: '/agencias?type=city', label: 'Ver todas las ciudades' }}
            accent="primary">
            <motion.div
              variants={staggerContainer(0.04)} initial="hidden" whileInView="show" viewport={viewportOnce}
              className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {cities.slice(0, 9).map(c => (
                <Chip key={c.id} to={`/ciudades/${c.slug}`} accent="primary" name={c.name} count={c.agencyCount} />
              ))}
            </motion.div>
          </Panel>

          <Panel
            icon={<Briefcase className="w-5 h-5 text-tertiary" />}
            title="Por industria" count={industries.length}
            seeAll={{ to: '/agencias?type=industry', label: 'Ver todas las industrias' }}
            accent="tertiary">
            <motion.div
              variants={staggerContainer(0.04)} initial="hidden" whileInView="show" viewport={viewportOnce}
              className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {industries.slice(0, 9).map(ind => (
                <Chip key={ind.id} to={`/industrias/${ind.slug}`} accent="tertiary" name={ind.name} count={ind.agencyCount} />
              ))}
            </motion.div>
          </Panel>
        </div>
      </div>
    </motion.section>
  );
}

function Chip({ to, accent, name, count }: {
  to: string; accent: 'primary' | 'tertiary'; name: string; count: number;
}) {
  const hoverBorder = accent === 'primary' ? 'hover:border-primary/40 hover:bg-primary/5' : 'hover:border-tertiary/40 hover:bg-tertiary/5';
  const hoverText = accent === 'primary' ? 'group-hover:text-primary' : 'group-hover:text-tertiary';
  const arrowColor = accent === 'primary' ? 'text-primary' : 'text-tertiary';
  return (
    <motion.div variants={zoomIn} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} transition={spring}>
      <Link to={to}
        className={`group flex items-center justify-between gap-2 px-3 py-2 rounded-full bg-surface-container-lowest border border-border-subtle text-sm ${hoverBorder} transition-colors`}>
        <span className={`text-on-surface font-medium truncate ${hoverText} transition-colors`}>{name}</span>
        <span className={`text-xs text-text-muted shrink-0 tabular-nums ${hoverText} transition-colors`}>{count}</span>
        <ArrowUpRight className={`w-3 h-3 ${arrowColor} opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all shrink-0`} />
      </Link>
    </motion.div>
  );
}

function Panel({ icon, title, count, seeAll, accent, children }: {
  icon: React.ReactNode; title: string; count: number;
  seeAll: { to: string; label: string }; accent: 'primary' | 'tertiary';
  children: React.ReactNode;
}) {
  const accentText = accent === 'primary' ? 'text-primary' : 'text-tertiary';
  return (
    <motion.div variants={fadeInUp} whileHover={{ y: -3 }} transition={spring}
      className="bg-surface-container-lowest/70 backdrop-blur-sm rounded-2xl border border-border-subtle p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="font-semibold text-on-surface">{title}</h3>
          <span className="text-xs text-text-muted">({count})</span>
        </div>
        <Link to={seeAll.to} className={`text-xs ${accentText} hover:underline flex items-center gap-1 group`}>
          Ver todas <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
      {children}
    </motion.div>
  );
}
