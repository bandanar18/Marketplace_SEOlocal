import { Tag, Percent, Star, Calendar } from "lucide-react"
import { Card, CardContent } from "../ui/Card"
import { Badge } from "../ui/Badge"
import { Button } from "../ui/Button"
import type { Promotion } from "../../lib/api"

interface PromotionsSectionProps {
  promotions: Promotion[]
}

const TYPE_ICONS: Record<string, typeof Tag> = {
  percentage: Percent,
  fixed_price: Tag,
  bundle: Tag,
  featured_agency: Star,
  plan: Calendar,
  city: Tag,
  industry: Tag,
}

const TYPE_COLORS: Record<string, string> = {
  percentage: "from-primary/10 to-secondary/10 border-primary/20",
  fixed_price: "from-tertiary/10 to-tertiary/5 border-tertiary/20",
  bundle: "from-[#7C3AED]/10 to-primary/10 border-[#7C3AED]/20",
  featured_agency: "from-rating-gold/10 to-rating-gold/5 border-rating-gold/20",
  plan: "from-verified-green/10 to-verified-green/5 border-verified-green/20",
}

export function PromotionsSection({ promotions }: PromotionsSectionProps) {
  if (promotions.length === 0) return null

  return (
    <section className="py-16 bg-bg-surface" id="promotions">
      <div className="container mx-auto px-4">
        <div className="mb-10">
          <h2 className="text-3xl font-bold text-on-surface">Promociones y Ofertas</h2>
          <p className="mt-2 text-text-muted">
            Ofertas especiales, paquetes con descuento y planes destacados para tu negocio.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {promotions.map((promo) => {
            const IconComp = TYPE_ICONS[promo.promotionType] || Tag
            const colorClass = TYPE_COLORS[promo.promotionType] || TYPE_COLORS.percentage

            return (
              <Card
                key={promo.id}
                className={`overflow-hidden border bg-gradient-to-br ${colorClass} transition-all hover:shadow-md`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface shadow-sm">
                      <IconComp className="h-5 w-5 text-primary" />
                    </div>
                    {promo.badgeLabel && (
                      <Badge variant="warning" className="text-xs font-bold">
                        {promo.badgeLabel}
                      </Badge>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-on-surface mb-2 leading-tight">
                    {promo.title}
                  </h3>

                  {promo.description && (
                    <p className="text-sm text-on-surface-variant line-clamp-2 mb-4">
                      {promo.description}
                    </p>
                  )}

                  {/* Pricing */}
                  <div className="flex items-baseline gap-2 mb-4">
                    {promo.originalPrice && (
                      <span className="text-sm text-text-muted line-through">
                        ${Number(promo.originalPrice)}
                      </span>
                    )}
                    {promo.promoPrice && (
                      <span className="text-2xl font-bold text-on-surface">
                        ${Number(promo.promoPrice)}
                      </span>
                    )}
                  </div>

                  {/* Expiry */}
                  <p className="text-xs text-text-muted mb-4 flex items-center">
                    <Calendar className="mr-1 h-3 w-3" />
                    Válido hasta {new Date(promo.endDate).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" })}
                  </p>

                  <Button variant="outline" className="w-full hover:bg-primary hover:text-on-primary hover:border-primary">
                    Ver Promoción
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
