import { ArrowRight } from "lucide-react"
import { Button } from "../ui/Button"
import { AgencyCard } from "../AgencyCard"
import { SkeletonAgencyCard } from "../ui/Skeleton"
import type { FeaturedAgency } from "../../lib/api"

interface FeaturedAgenciesSectionProps {
  agencies: FeaturedAgency[]
  loading?: boolean
}

export function FeaturedAgenciesSection({ agencies, loading }: FeaturedAgenciesSectionProps) {
  return (
    <section className="py-16 bg-bg-surface" id="featured-agencies">
      <div className="container mx-auto px-4">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold text-on-surface">Agencias Destacadas</h2>
            <p className="mt-2 text-text-muted">
              Las agencias mejor valoradas por negocios locales este mes.
            </p>
          </div>
          <a href="/agencias">
            <Button variant="ghost" className="hidden sm:flex text-primary hover:text-primary-container">
              Ver todas <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </a>
        </div>

        {loading ? (
          <div className="grid gap-6">
            {[1, 2, 3].map((i) => (
              <SkeletonAgencyCard key={i} />
            ))}
          </div>
        ) : (
          <div className="grid gap-6">
            {agencies.map((agency) => (
              <AgencyCard
                key={agency.id}
                id={agency.id}
                name={agency.agencyName}
                rating={Number(agency.ratingAverage)}
                reviews={agency.ratingCount}
                city={agency.gbpProfile?.city || ""}
                state={agency.gbpProfile?.state || ""}
                categories={['SEO Local']}
                description={agency.agencyDescription || 'Agencia de SEO Local enfocada en maximizar tu visibilidad...'}
                priceFrom={499}
                isVerified={true}
                isPremium={agency.isFeatured}
                slug={agency.agencySlug}
              />
            ))}
          </div>
        )}

        <div className="mt-8 flex justify-center sm:hidden">
          <a href="/agencias" className="w-full">
            <Button variant="outline" className="w-full">
              Ver todas las agencias
            </Button>
          </a>
        </div>
      </div>
    </section>
  )
}
