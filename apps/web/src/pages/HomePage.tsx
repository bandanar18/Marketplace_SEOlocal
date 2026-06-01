import { useHomeData } from "../hooks/useHomeData"
import { TopPromoBar } from "../components/home/TopPromoBar"
import { HeroSearch } from "../components/home/HeroSearch"
import { CategoryRibbon } from "../components/home/CategoryRibbon"
import { FeaturedAgenciesSection } from "../components/home/FeaturedAgenciesSection"
import { PopularServicesSection } from "../components/home/PopularServicesSection"
import { PromotionsSection } from "../components/home/PromotionsSection"
import { SeoAuditLeadSection } from "../components/home/SeoAuditLeadSection"
import { AgenciesByCitySection } from "../components/home/AgenciesByCitySection"
import { AgenciesByIndustrySection } from "../components/home/AgenciesByIndustrySection"
import { ReviewsSection } from "../components/home/ReviewsSection"
import { SeoBlogSection } from "../components/home/SeoBlogSection"
import { AgencyCtaSection } from "../components/home/AgencyCtaSection"

export function HomePage() {
  const { data, loading } = useHomeData()

  return (
    <div className="flex flex-col">
      {/* Cintillo informativo */}
      {data?.banners && <TopPromoBar banners={data.banners} />}

      {/* Hero con buscador */}
      <HeroSearch />

      {/* Cintillo de categorías */}
      {data?.categories && <CategoryRibbon categories={data.categories} />}

      {/* Agencias destacadas */}
      <FeaturedAgenciesSection
        agencies={data?.featuredAgencies || []}
        loading={loading}
      />

      {/* Servicios populares */}
      <PopularServicesSection
        services={data?.popularServices || []}
        loading={loading}
      />

      {/* Promociones */}
      {data?.promotions && <PromotionsSection promotions={data.promotions} />}

      {/* Auditoría SEO Local */}
      <SeoAuditLeadSection />

      {/* Agencias por ciudad */}
      {data?.cities && <AgenciesByCitySection cities={data.cities} />}

      {/* Agencias por industria */}
      {data?.industries && <AgenciesByIndustrySection industries={data.industries} />}

      {/* Reseñas y reputación */}
      {data?.reviews && <ReviewsSection reviews={data.reviews} />}

      {/* Blog SEO Local */}
      {data?.blogPosts && <SeoBlogSection posts={data.blogPosts} />}

      {/* CTA para agencias */}
      <AgencyCtaSection />
    </div>
  )
}
