import { useState } from "react"
import { Search, MapPin, ArrowRight, Sparkles, ShieldCheck, Building2 } from "lucide-react"
import { Button } from "../ui/Button"
import { useNavigate } from "react-router-dom"

export function HeroSearch() {
  const [query, setQuery] = useState("")
  const [city, setCity] = useState("")
  const navigate = useNavigate()

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (query) params.set("q", query)
    if (city) params.set("city", city)
    navigate(`/servicios?${params.toString()}`)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch()
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-surface-container-low via-surface to-surface-container py-16 md:py-24">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-tertiary/5 blur-3xl" />
      </div>

      <div className="container relative mx-auto px-4 text-center">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6">
          <Sparkles className="h-4 w-4" />
          Marketplace #1 de SEO Local
        </div>

        <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight text-on-surface sm:text-5xl md:text-6xl leading-[1.1]">
          Encuentra la agencia de{" "}
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            SEO Local
          </span>{" "}
          ideal para tu negocio
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-text-muted leading-relaxed">
          Compara agencias verificadas, revisa su reputación, compra servicios especializados
          o solicita auditorías para dominar Google Maps.
        </p>

        {/* Search Bar */}
        <div className="mx-auto mt-10 flex max-w-3xl flex-col items-center gap-4 rounded-2xl bg-surface-container-lowest p-2 shadow-lg border border-border-subtle/50 md:flex-row md:rounded-full">
          <div className="flex w-full items-center border-b border-border-subtle px-4 py-3 md:w-1/2 md:border-b-0 md:border-r">
            <Search className="mr-3 h-5 w-5 text-text-muted shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Servicio, agencia o categoría..."
              className="w-full bg-transparent text-base outline-none placeholder:text-text-muted"
              id="hero-search-query"
            />
          </div>
          <div className="flex w-full items-center px-4 py-3 md:w-1/3">
            <MapPin className="mr-3 h-5 w-5 text-text-muted shrink-0" />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ciudad o Estado"
              className="w-full bg-transparent text-base outline-none placeholder:text-text-muted"
              id="hero-search-city"
            />
          </div>
          <Button
            size="lg"
            className="w-full rounded-xl md:w-auto md:rounded-full md:px-8 bg-primary hover:bg-primary-container text-on-primary font-semibold text-base shadow-md shadow-primary/20 transition-all hover:shadow-lg hover:shadow-primary/30"
            onClick={handleSearch}
            id="hero-search-button"
          >
            <Search className="mr-2 h-4 w-4 md:hidden" />
            Buscar
          </Button>
        </div>

        {/* Popular searches */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm text-text-muted">
          <span>Populares:</span>
          {["Auditoría GBP", "Rank Tracking", "Citaciones", "Gestión de Reseñas", "NAP"].map((term) => (
            <button
              key={term}
              onClick={() => navigate(`/servicios?q=${encodeURIComponent(term)}`)}
              className="rounded-full bg-surface-container px-3 py-1 font-medium transition-colors hover:bg-primary/10 hover:text-primary"
            >
              {term}
            </button>
          ))}
        </div>

        {/* CTA buttons */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            variant="outline"
            size="lg"
            className="group w-full sm:w-auto"
            onClick={() => navigate("/auditoria-seo-local")}
            id="hero-cta-audit"
          >
            <ShieldCheck className="mr-2 h-5 w-5 text-primary" />
            Auditar mi negocio local
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Button>
          <Button
            variant="ghost"
            size="lg"
            className="w-full sm:w-auto text-text-muted hover:text-primary"
            onClick={() => navigate("/registro/agencia")}
            id="hero-cta-agency"
          >
            <Building2 className="mr-2 h-5 w-5" />
            Registrar mi agencia
          </Button>
        </div>
      </div>
    </section>
  )
}
