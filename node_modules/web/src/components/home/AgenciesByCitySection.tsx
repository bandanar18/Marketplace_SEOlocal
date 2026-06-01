import { MapPin, ArrowRight } from "lucide-react"
import type { CityLanding } from "../../lib/api"

interface AgenciesByCitySectionProps {
  cities: CityLanding[]
}

export function AgenciesByCitySection({ cities }: AgenciesByCitySectionProps) {
  if (cities.length === 0) return null

  return (
    <section className="py-16 bg-surface-container-lowest" id="agencies-by-city">
      <div className="container mx-auto px-4">
        <div className="mb-10">
          <h2 className="text-3xl font-bold text-on-surface">Agencias por Ciudad</h2>
          <p className="mt-2 text-text-muted">
            Encuentra agencias SEO Local especializadas en tu ciudad.
          </p>
        </div>

        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {cities.map((city) => (
            <a
              key={city.id}
              href={`/ciudades/${city.slug}`}
              className="group flex items-center justify-between rounded-xl border border-border-subtle bg-surface p-4 transition-all hover:border-primary hover:shadow-md hover:bg-primary/5"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 transition-colors group-hover:bg-primary/20">
                  <MapPin className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-on-surface group-hover:text-primary transition-colors">
                    {city.name}
                  </p>
                  <p className="text-xs text-text-muted">
                    {city.agencyCount} agencia{city.agencyCount !== 1 ? "s" : ""}
                    {city.state ? ` · ${city.state}` : ""}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-text-muted opacity-0 transition-all group-hover:opacity-100 group-hover:text-primary" />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
