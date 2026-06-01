import { Store, BarChart, Globe, FileText, TrendingUp, Star, Map, Link, Code, PenTool, Tag, type LucideIcon } from "lucide-react"
import type { Category } from "../../lib/api"

const ICON_MAP: Record<string, LucideIcon> = {
  Store, BarChart, Globe, FileText, TrendingUp, Star, Map, Link, Code, PenTool, Tag,
}

interface CategoryRibbonProps {
  categories: Category[]
}

export function CategoryRibbon({ categories }: CategoryRibbonProps) {
  if (categories.length === 0) return null

  return (
    <section className="border-b border-border-subtle bg-surface-container-lowest py-6" id="category-ribbon">
      <div className="container mx-auto px-4">
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide md:flex-wrap md:justify-center md:gap-4 md:overflow-visible md:pb-0">
          {categories.map((cat) => {
            const IconComp = ICON_MAP[cat.icon] || Tag
            return (
              <a
                key={cat.id}
                href={`/categorias/${cat.slug}`}
                className="group flex shrink-0 items-center space-x-2 rounded-full border border-border-subtle bg-surface px-4 py-2.5 text-sm font-medium text-on-surface transition-all hover:border-primary hover:text-primary hover:bg-primary/5 hover:shadow-sm"
              >
                <IconComp className="h-4 w-4 transition-colors group-hover:text-primary" />
                <span className="whitespace-nowrap">{cat.name}</span>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
