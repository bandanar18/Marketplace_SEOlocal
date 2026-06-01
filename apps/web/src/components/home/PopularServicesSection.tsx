import { ArrowRight } from "lucide-react"
import { Button } from "../ui/Button"
import { ServiceCard } from "./ServiceCard"
import { SkeletonCard } from "../ui/Skeleton"
import type { PopularService } from "../../lib/api"

interface PopularServicesSectionProps {
  services: PopularService[]
  loading?: boolean
}

export function PopularServicesSection({ services, loading }: PopularServicesSectionProps) {
  return (
    <section className="py-16 bg-surface-container-lowest" id="popular-services">
      <div className="container mx-auto px-4">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold text-on-surface">Servicios SEO Populares</h2>
            <p className="mt-2 text-text-muted">
              Auditorías, citaciones, rank tracking y más — compra directamente desde el marketplace.
            </p>
          </div>
          <a href="/servicios">
            <Button variant="ghost" className="hidden sm:flex text-primary hover:text-primary-container">
              Ver catálogo <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </a>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        )}

        <div className="mt-8 flex justify-center sm:hidden">
          <a href="/servicios" className="w-full">
            <Button variant="outline" className="w-full">
              Ver todos los servicios
            </Button>
          </a>
        </div>
      </div>
    </section>
  )
}
