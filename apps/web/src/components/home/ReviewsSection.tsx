import { Star, Quote, Users, Building2, Award } from "lucide-react"
import { Rating } from "../ui/Rating"
import type { Review } from "../../lib/api"

interface ReviewsSectionProps {
  reviews: Review[]
}

export function ReviewsSection({ reviews }: ReviewsSectionProps) {
  if (reviews.length === 0) return null

  return (
    <section className="py-16 bg-surface-container-lowest" id="reviews">
      <div className="container mx-auto px-4">
        {/* Stats bar */}
        <div className="mb-12 rounded-2xl bg-gradient-to-r from-primary/5 via-surface to-tertiary/5 border border-border-subtle p-8">
          <div className="grid gap-8 sm:grid-cols-4 text-center">
            <div>
              <div className="flex items-center justify-center gap-2 text-3xl font-bold text-on-surface">
                <Star className="h-7 w-7 text-rating-gold fill-rating-gold" />
                4.8
              </div>
              <p className="text-sm text-text-muted mt-1">Rating promedio</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-on-surface flex items-center justify-center gap-2">
                <Users className="h-7 w-7 text-primary" />
                2,400+
              </div>
              <p className="text-sm text-text-muted mt-1">Clientes atendidos</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-on-surface flex items-center justify-center gap-2">
                <Building2 className="h-7 w-7 text-tertiary" />
                150+
              </div>
              <p className="text-sm text-text-muted mt-1">Agencias activas</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-on-surface flex items-center justify-center gap-2">
                <Award className="h-7 w-7 text-verified-green" />
                98%
              </div>
              <p className="text-sm text-text-muted mt-1">Satisfacción</p>
            </div>
          </div>
        </div>

        <div className="mb-10">
          <h2 className="text-3xl font-bold text-on-surface">Lo que dicen nuestros clientes</h2>
          <p className="mt-2 text-text-muted">
            Reseñas verificadas de negocios que han contratado servicios SEO Local en el marketplace.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="rounded-xl border border-border-subtle bg-surface p-6 transition-all hover:shadow-md"
            >
              <Quote className="h-8 w-8 text-primary/20 mb-4" />

              <Rating value={review.rating} showText={false} className="mb-3" />

              {review.title && (
                <h3 className="font-semibold text-on-surface mb-2">{review.title}</h3>
              )}

              <p className="text-sm text-on-surface-variant leading-relaxed mb-4 line-clamp-4">
                {review.content}
              </p>

              <div className="flex items-center justify-between border-t border-border-subtle pt-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-bold text-primary text-sm">
                    {review.authorName.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-on-surface text-sm">{review.authorName}</p>
                    <p className="text-xs text-text-muted">
                      Cliente de{" "}
                      <a href={`/agencias/${review.agency.agencySlug}`} className="text-primary hover:underline">
                        {review.agency.agencyName}
                      </a>
                    </p>
                  </div>
                </div>
                {review.isVerified && (
                  <span className="text-xs text-verified-green font-medium">✓ Verificada</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
