import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Map, Zap, BarChart3, ArrowUpRight, Check } from 'lucide-react';
import { sectionReveal, staggerContainer, fadeInUp, viewportOnce, spring } from '../../lib/motion';

/**
 * Bento Box — 3 cards, asymmetric layout. Only the unique value props
 * the rest of the home doesn't already show:
 *   1. Geo-Grid Live (the differentiator vs other marketplaces)
 *   2. Free 24h audit (high-intent entry point)
 *   3. Side-by-side comparison (unique selling point)
 */
export function BentoFeatures() {
  return (
    <motion.section
      className="py-14 bg-surface-container-low"
      initial="hidden" whileInView="show" viewport={viewportOnce}
      variants={sectionReveal}>
      <div className="container mx-auto px-4 max-w-6xl">

        {/* Heading — minimal */}
        <motion.div variants={fadeInUp} className="mb-8 max-w-2xl">
          <h2 className="text-3xl sm:text-4xl font-bold text-on-surface tracking-tight">
            Hecho para dominar el{' '}
            <span className="bg-gradient-to-r from-primary to-tertiary bg-clip-text text-transparent">
              Local Pack.
            </span>
          </h2>
          <p className="text-base text-text-muted mt-2">
            Tres cosas que no encontrarás en ningún otro marketplace de SEO.
          </p>
        </motion.div>

        {/* Asymmetric grid: big card on the left, 2 stacked on the right */}
        <motion.div
          variants={staggerContainer(0.1)}
          className="grid gap-4 lg:grid-cols-5 lg:auto-rows-fr"
          style={{ minHeight: 480 }}>

          {/* ── BIG CARD — Geo-Grid Live ────────────────────── */}
          <motion.div variants={fadeInUp}
            whileHover={{ y: -4 }} transition={spring}
            className="lg:col-span-3 lg:row-span-2 group relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-[#7a0010] text-on-primary cursor-pointer">
            <Link to="/servicios?categorySlug=mapas-calor-local" className="absolute inset-0 z-10" aria-label="Explorar Geo-Grid" />

            {/* Animated grid background */}
            <GeoGridBackground />

            <div className="relative z-[5] p-8 sm:p-10 h-full flex flex-col">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-80 mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-on-primary animate-pulse" />
                En vivo · Único en el mercado
              </div>

              <h3 className="text-3xl sm:text-4xl font-bold leading-[1.1] mb-3 max-w-md">
                Geo-Grid en cada esquina, no solo en tu pin.
              </h3>
              <p className="text-base opacity-85 max-w-md leading-relaxed">
                Visualiza tu posición en Google Maps en 25, 49 o 100 puntos alrededor de tu negocio. Igual que BrightLocal, integrado aquí.
              </p>

              <div className="mt-auto flex items-end justify-between">
                <ul className="space-y-1.5 text-sm opacity-90">
                  {['Cuadrículas 3×3 · 5×5 · 7×7', 'Comparativa antes / después', 'Export CSV con coordenadas'].map(t => (
                    <li key={t} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 shrink-0" /> {t}
                    </li>
                  ))}
                </ul>
                <motion.div whileHover={{ x: 4 }} transition={spring}
                  className="hidden sm:flex items-center gap-1 text-sm font-semibold backdrop-blur bg-on-primary/15 border border-on-primary/30 rounded-full px-3 py-1.5">
                  Explorar <ArrowUpRight className="w-4 h-4" />
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* ── Audit (dark card) ────────────────────────────── */}
          <motion.div variants={fadeInUp}
            whileHover={{ y: -4 }} transition={spring}
            className="lg:col-span-2 group relative overflow-hidden rounded-3xl bg-on-surface text-inverse-on-surface cursor-pointer">
            <Link to="/auditoria-seo-local" className="absolute inset-0 z-10" aria-label="Auditoría gratuita" />

            {/* Glow corner */}
            <div className="absolute -top-12 -right-12 w-44 h-44 bg-rating-gold/25 blur-3xl rounded-full" />

            <div className="relative z-[5] p-6 h-full flex flex-col justify-between">
              <div>
                <div className="inline-flex w-11 h-11 rounded-2xl bg-rating-gold/15 items-center justify-center mb-4">
                  <Zap className="w-5 h-5 text-rating-gold" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider opacity-60 mb-2">Gratis · 24 horas</p>
                <h3 className="text-2xl font-bold leading-tight">
                  Auditoría SEO Local sin compromiso.
                </h3>
                <p className="text-sm opacity-75 mt-2 max-w-xs">
                  Diagnóstico de NAP, GBP y posicionamiento en menos de un día.
                </p>
              </div>
              <motion.div whileHover={{ x: 4 }} transition={spring}
                className="flex items-center gap-1.5 text-sm font-semibold text-rating-gold">
                Solicitar auditoría <ArrowUpRight className="w-4 h-4" />
              </motion.div>
            </div>
          </motion.div>

          {/* ── Compare (light card) ─────────────────────────── */}
          <motion.div variants={fadeInUp}
            whileHover={{ y: -4 }} transition={spring}
            className="lg:col-span-2 group relative overflow-hidden rounded-3xl bg-surface-container-lowest border border-border-subtle cursor-pointer">
            <Link to="/agencias" className="absolute inset-0 z-10" aria-label="Comparar agencias" />

            <div className="relative z-[5] p-6 h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div className="inline-flex w-11 h-11 rounded-2xl bg-tertiary/10 items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-tertiary" />
                </div>
                <span className="text-xs font-semibold text-tertiary bg-tertiary/10 rounded-full px-2.5 py-1">
                  Hasta 4
                </span>
              </div>

              <h3 className="text-2xl font-bold text-on-surface leading-tight">
                Compara agencias y servicios lado a lado.
              </h3>

              {/* Mini preview of the compare table */}
              <div className="mt-4 grid grid-cols-3 gap-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="bg-surface-container rounded-lg p-2 group-hover:bg-tertiary/5 transition-colors">
                    <div className="h-1 bg-tertiary/30 rounded-full mb-1.5" style={{ width: `${100 - i * 15}%` }} />
                    <div className="h-1 bg-tertiary/20 rounded-full mb-1.5" style={{ width: `${90 - i * 10}%` }} />
                    <div className="h-1 bg-tertiary/15 rounded-full" style={{ width: `${70 - i * 5}%` }} />
                  </div>
                ))}
              </div>

              <motion.div whileHover={{ x: 4 }} transition={spring}
                className="mt-auto pt-4 flex items-center gap-1.5 text-sm font-semibold text-tertiary">
                Empezar comparativa <ArrowUpRight className="w-4 h-4" />
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </motion.section>
  );
}

// ── Animated grid background for the big card ────────────────────
function GeoGridBackground() {
  // 5x5 grid of points where the center is highlighted (= Target Scan Center).
  // A subtle scanning sweep adds life without distracting.
  const cells = Array.from({ length: 25 });
  const cellSize = 70;
  const gridSize = 5;

  return (
    <div className="absolute inset-0 overflow-hidden opacity-30">
      {/* Subtle grid lines */}
      <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
        <defs>
          <pattern id="gridLines" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" stroke="currentColor" strokeWidth="0.4" fill="none" opacity="0.4" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#gridLines)" />
      </svg>

      {/* Floating pin grid in the bottom-right corner */}
      <div className="absolute -bottom-8 -right-8 sm:bottom-6 sm:right-6">
        <div className="relative" style={{ width: cellSize * gridSize, height: cellSize * gridSize }}>
          {/* Scanning sweep */}
          <motion.div
            className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-white to-transparent"
            animate={{ y: [0, cellSize * gridSize, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ filter: 'blur(3px)' }}
          />
          {cells.map((_, i) => {
            const row = Math.floor(i / gridSize);
            const col = i % gridSize;
            const isCenter = row === 2 && col === 2;
            return (
              <motion.div key={i}
                initial={{ scale: 0, opacity: 0 }}
                whileInView={{ scale: 1, opacity: isCenter ? 1 : 0.55 }}
                viewport={{ once: true }}
                transition={{ delay: 0.05 * i, type: 'spring', stiffness: 260, damping: 18 }}
                className={`absolute rounded-full ${isCenter ? 'bg-white shadow-[0_0_20px_rgba(255,255,255,0.8)]' : 'bg-white/70'}`}
                style={{
                  left: col * cellSize + cellSize / 2 - 6,
                  top: row * cellSize + cellSize / 2 - 6,
                  width: isCenter ? 14 : 10,
                  height: isCenter ? 14 : 10,
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Decorative Map icon */}
      <Map className="absolute top-8 right-8 w-7 h-7 opacity-30" />
    </div>
  );
}
