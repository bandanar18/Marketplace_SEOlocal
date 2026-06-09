import { useState, useEffect } from "react"
import {
  Search, MapPin, ArrowRight, Sparkles, ShieldCheck, Building2,
  Star, Users, Zap, TrendingUp,
} from "lucide-react"
import { useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "../ui/Button"
import { useCountUp } from "../../hooks/useCountUp"
import { staggerContainer, fadeInUp, easeOut, spring } from "../../lib/motion"

const ROTATING_WORDS = ["SEO Local", "GBP", "Reseñas", "Citaciones", "Mapa de Calor"];

export function HeroSearch() {
  const [query, setQuery] = useState("")
  const [city, setCity] = useState("")
  const [focused, setFocused] = useState(false)
  const [wordIndex, setWordIndex] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    const id = setInterval(() => setWordIndex(i => (i + 1) % ROTATING_WORDS.length), 2500);
    return () => clearInterval(id);
  }, []);

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (query) params.set("q", query)
    if (city) params.set("city", city)
    navigate(`/servicios?${params.toString()}`)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch()
  }

  const currentWord = ROTATING_WORDS[wordIndex];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-surface via-surface-container-low to-primary/5 py-12 md:py-16">
      {/* Animated blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-32 -right-32 h-80 w-80 bg-primary/15 blur-3xl rounded-full"
          animate={{ x: [0, 30, -10, 0], y: [0, -20, 20, 0], scale: [1, 1.1, 0.95, 1] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-32 -left-32 h-80 w-80 bg-tertiary/15 blur-3xl rounded-full"
          animate={{ x: [0, -30, 20, 0], y: [0, 25, -15, 0], scale: [1, 0.95, 1.1, 1] }}
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {/* Floating decorative icons */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none hidden md:block">
        {[
          { Icon: Star,         pos: 'top-1/4 left-[8%]',     color: 'text-rating-gold/35',    delay: 0 },
          { Icon: Zap,          pos: 'top-[18%] right-[12%]', color: 'text-primary/35',        delay: 1 },
          { Icon: TrendingUp,   pos: 'bottom-1/4 left-[15%]', color: 'text-tertiary/35',       delay: 2 },
          { Icon: ShieldCheck,  pos: 'bottom-[22%] right-[8%]', color: 'text-verified-green/35', delay: 3 },
        ].map(({ Icon, pos, color, delay }, i) => (
          <motion.div key={i} className={`absolute ${pos}`}
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 6, delay, repeat: Infinity, ease: 'easeInOut' }}>
            <Icon className={`w-5 h-5 ${color}`} />
          </motion.div>
        ))}
      </div>

      <motion.div
        className="container relative mx-auto px-4 text-center"
        variants={staggerContainer(0.1)}
        initial="hidden" animate="show">

        {/* Live badge */}
        <motion.div variants={fadeInUp}
          className="mx-auto inline-flex items-center gap-2 rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-medium text-primary mb-4">
          <span className="relative flex h-2 w-2">
            <motion.span
              className="absolute inset-0 rounded-full bg-primary"
              animate={{ scale: [1, 2], opacity: [0.7, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
            />
            <span className="relative h-2 w-2 rounded-full bg-primary" />
          </span>
          <Sparkles className="h-3.5 w-3.5" />
          Marketplace #1 de SEO Local
        </motion.div>

        {/* Headline with rotating word */}
        <motion.h1 variants={fadeInUp}
          className="mx-auto max-w-3xl text-3xl font-extrabold tracking-tight text-on-surface sm:text-4xl md:text-5xl leading-[1.1]">
          La agencia de{" "}
          <span className="inline-block relative align-baseline" style={{ minWidth: '7ch' }}>
            <AnimatePresence mode="wait">
              <motion.span
                key={currentWord}
                initial={{ y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -24, opacity: 0 }}
                transition={{ duration: 0.5, ease: easeOut }}
                className="inline-block bg-gradient-to-r from-primary via-rating-gold to-tertiary bg-clip-text text-transparent">
                {currentWord}
              </motion.span>
            </AnimatePresence>
          </span>
          <br className="hidden sm:block" />
          ideal para tu negocio
        </motion.h1>

        <motion.p variants={fadeInUp}
          className="mx-auto mt-4 max-w-xl text-base text-text-muted leading-relaxed">
          Compara agencias verificadas, revisa su reputación y contrata servicios para dominar Google Maps.
        </motion.p>

        {/* Search bar with glow on focus */}
        <motion.div variants={fadeInUp}
          className="relative mx-auto mt-6 max-w-3xl"
          animate={{ scale: focused ? 1.01 : 1 }}
          transition={spring}>
          <motion.div
            className="absolute -inset-0.5 bg-gradient-to-r from-primary via-rating-gold to-tertiary rounded-2xl md:rounded-full blur-md"
            animate={{ opacity: focused ? 0.5 : 0 }}
            transition={{ duration: 0.3 }}
          />
          <div className="relative flex flex-col items-center gap-2 rounded-2xl bg-surface-container-lowest p-2 shadow-lg border border-border-subtle/50 md:flex-row md:rounded-full">
            <div className="flex w-full items-center border-b border-border-subtle px-4 py-2.5 md:w-1/2 md:border-b-0 md:border-r">
              <Search className={`mr-3 h-5 w-5 shrink-0 transition-colors ${focused ? 'text-primary' : 'text-text-muted'}`} />
              <input
                type="text" value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                placeholder="Servicio, agencia o categoría..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-text-muted"
                id="hero-search-query"
              />
            </div>
            <div className="flex w-full items-center px-4 py-2.5 md:w-1/3">
              <MapPin className="mr-3 h-5 w-5 text-text-muted shrink-0" />
              <input
                type="text" value={city}
                onChange={(e) => setCity(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                placeholder="Ciudad o Estado"
                className="w-full bg-transparent text-sm outline-none placeholder:text-text-muted"
                id="hero-search-city"
              />
            </div>
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }} transition={spring} className="w-full md:w-auto">
              <Button
                size="default"
                className="w-full rounded-xl md:w-auto md:rounded-full md:px-6 bg-primary hover:bg-primary-container text-on-primary font-semibold shadow-md shadow-primary/30 hover:shadow-xl hover:shadow-primary/40"
                onClick={handleSearch}
                id="hero-search-button"
              >
                <Search className="mr-2 h-4 w-4 md:hidden" /> Buscar
              </Button>
            </motion.div>
          </div>
        </motion.div>

        {/* Popular */}
        <motion.div variants={fadeInUp}
          className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-xs text-text-muted">
          <span>Populares:</span>
          {["Auditoría GBP", "Rank Tracking", "Citaciones", "Reseñas", "NAP"].map((term) => (
            <motion.button
              key={term}
              whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }} transition={spring}
              onClick={() => navigate(`/servicios?q=${encodeURIComponent(term)}`)}
              className="rounded-full bg-surface-container px-2.5 py-1 font-medium hover:bg-primary/10 hover:text-primary"
            >
              {term}
            </motion.button>
          ))}
        </motion.div>

        {/* CTAs */}
        <motion.div variants={fadeInUp}
          className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }} transition={spring} className="w-full sm:w-auto">
            <Button variant="outline" size="sm" className="group w-full" onClick={() => navigate("/auditoria-seo-local")}>
              <ShieldCheck className="mr-2 h-4 w-4 text-primary transition-transform group-hover:rotate-12" />
              Auditar mi negocio
              <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }} transition={spring} className="w-full sm:w-auto">
            <Button variant="ghost" size="sm" className="w-full text-text-muted hover:text-primary" onClick={() => navigate("/registro/agencia")}>
              <Building2 className="mr-2 h-4 w-4" /> Registrar mi agencia
            </Button>
          </motion.div>
        </motion.div>

        {/* KPIs */}
        <motion.div variants={fadeInUp}
          className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto">
          <Kpi icon={<Star className="w-4 h-4 text-rating-gold fill-rating-gold" />} target={48} decimals divisor={10} label="Rating promedio" />
          <Kpi icon={<ShieldCheck className="w-4 h-4 text-verified-green" />} target={150} suffix="+" label="Verificadas" />
          <Kpi icon={<Building2 className="w-4 h-4 text-tertiary" />} target={200} suffix="+" label="Agencias" />
          <Kpi icon={<Users className="w-4 h-4 text-primary" />} target={2400} suffix="+" comma label="Clientes" />
        </motion.div>
      </motion.div>
    </section>
  )
}

function Kpi({ icon, target, label, suffix = '', decimals, divisor = 1, comma }: {
  icon: React.ReactNode; target: number; label: string;
  suffix?: string; decimals?: boolean; divisor?: number; comma?: boolean;
}) {
  const { ref, value } = useCountUp(target, 1500);
  let display: string;
  if (decimals) display = (value / divisor).toFixed(1);
  else if (comma) display = value.toLocaleString('en-US');
  else display = String(value);

  return (
    <motion.div ref={ref as React.Ref<HTMLDivElement>}
      whileHover={{ y: -3 }} transition={spring}
      className="bg-surface-container-lowest/70 backdrop-blur-md border border-border-subtle/60 rounded-xl px-3 py-2 flex items-center gap-2 justify-center">
      <div className="shrink-0">{icon}</div>
      <div className="text-left">
        <p className="text-base font-bold text-on-surface leading-none tabular-nums">{display}{suffix}</p>
        <p className="text-[10px] text-text-muted uppercase tracking-wider">{label}</p>
      </div>
    </motion.div>
  )
}
