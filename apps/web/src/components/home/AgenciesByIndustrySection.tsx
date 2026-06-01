import { ArrowRight, Scale, Stethoscope, Heart, HardHat, UtensilsCrossed, Wrench, Zap, Home, Briefcase, type LucideIcon } from "lucide-react"
import type { IndustryLanding } from "../../lib/api"

const ICON_MAP: Record<string, LucideIcon> = {
  Scale, Stethoscope, Heart, HardHat, UtensilsCrossed, Wrench, Zap, Home, Briefcase,
}

interface AgenciesByIndustrySectionProps {
  industries: IndustryLanding[]
}

export function AgenciesByIndustrySection({ industries }: AgenciesByIndustrySectionProps) {
  if (industries.length === 0) return null

  return (
    <section className="py-16 bg-bg-surface" id="agencies-by-industry">
      <div className="container mx-auto px-4">
        <div className="mb-10">
          <h2 className="text-3xl font-bold text-on-surface">SEO Local por Industria</h2>
          <p className="mt-2 text-text-muted">
            Agencias y servicios especializados en tu nicho de negocio.
          </p>
        </div>

        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {industries.map((industry) => {
            const IconComp = ICON_MAP[industry.icon] || Briefcase
            return (
              <a
                key={industry.id}
                href={`/industrias/${industry.slug}`}
                className="group flex flex-col items-center rounded-xl border border-border-subtle bg-surface p-6 text-center transition-all hover:border-primary hover:shadow-md hover:bg-primary/5"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 mb-3 transition-colors group-hover:bg-primary/20">
                  <IconComp className="h-7 w-7 text-primary" />
                </div>
                <p className="font-semibold text-on-surface group-hover:text-primary transition-colors">
                  {industry.name}
                </p>
                <p className="text-xs text-text-muted mt-1">
                  {industry.agencyCount} agencia{industry.agencyCount !== 1 ? "s" : ""}
                </p>
                <ArrowRight className="mt-3 h-4 w-4 text-text-muted opacity-0 transition-all group-hover:opacity-100 group-hover:text-primary" />
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
