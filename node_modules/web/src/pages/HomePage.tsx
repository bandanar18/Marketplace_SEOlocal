import { useHomeData } from "../hooks/useHomeData"
import { TopPromoBar } from "../components/home/TopPromoBar"
import { HeroSearch } from "../components/home/HeroSearch"
import { CategoryRibbon } from "../components/home/CategoryRibbon"
import { AgenciesServicesTabs } from "../components/home/AgenciesServicesTabs"
import { BentoFeatures } from "../components/home/BentoFeatures"
import { PromotionsSection } from "../components/home/PromotionsSection"
import { ExploreSection } from "../components/home/ExploreSection"
import { SeoAuditLeadSection } from "../components/home/SeoAuditLeadSection"
import { InsightsTabs } from "../components/home/InsightsTabs"
import { AgencyCtaSection } from "../components/home/AgencyCtaSection"

export function HomePage() {
  const { data, loading } = useHomeData()

  return (
    <div className="flex flex-col">
      {/* 1. Banner promo (40px) */}
      {data?.banners && <TopPromoBar banners={data.banners} />}

      {/* 2. Hero compacto con KPIs (~360px) */}
      <HeroSearch />

      {/* 3. Cintillo de categorías */}
      {data?.categories && <CategoryRibbon categories={data.categories} />}

      {/* 4. Bento Box — features destacadas */}
      <BentoFeatures />

      {/* 5. Tabs Agencias / Servicios (con botón Comparar) */}
      <AgenciesServicesTabs
        agencies={data?.featuredAgencies || []}
        services={data?.popularServices || []}
        loading={loading}
      />

      {/* 5. Promociones (grid de 4 cols) */}
      {data?.promotions && <PromotionsSection promotions={data.promotions} />}

      {/* 6. Explorar por Ciudad / Industria (lado a lado) */}
      {(data?.cities || data?.industries) && (
        <ExploreSection cities={data?.cities ?? []} industries={data?.industries ?? []} />
      )}

      {/* 7. CTA auditoría */}
      <SeoAuditLeadSection />

      {/* 8. Insights — tabs Reseñas / Blog */}
      <InsightsTabs reviews={data?.reviews ?? []} posts={data?.blogPosts ?? []} />

      {/* 9. CTA para agencias */}
      <AgencyCtaSection />
    </div>
  )
}
