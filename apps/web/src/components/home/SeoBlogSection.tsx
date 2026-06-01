import { ArrowRight, BookOpen, Calendar } from "lucide-react"
import { Badge } from "../ui/Badge"
import { Button } from "../ui/Button"
import type { BlogPost } from "../../lib/api"

const CATEGORY_LABELS: Record<string, string> = {
  guide: "Guía",
  news: "Noticias",
  faq: "FAQ",
  glossary: "Glosario",
  case_study: "Caso de Éxito",
  comparison: "Comparativa",
  tutorial: "Tutorial",
}

interface SeoBlogSectionProps {
  posts: BlogPost[]
}

export function SeoBlogSection({ posts }: SeoBlogSectionProps) {
  if (posts.length === 0) return null

  return (
    <section className="py-16 bg-bg-surface" id="seo-blog">
      <div className="container mx-auto px-4">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold text-on-surface">Blog SEO Local</h2>
            <p className="mt-2 text-text-muted">
              Guías, noticias, glosarios y casos de éxito para dominar el SEO Local.
            </p>
          </div>
          <a href="/blog">
            <Button variant="ghost" className="hidden sm:flex text-primary hover:text-primary-container">
              Ver blog <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </a>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {posts.map((post) => (
            <a
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group flex flex-col rounded-xl border border-border-subtle bg-surface overflow-hidden transition-all hover:shadow-md hover:border-primary/30"
            >
              {/* Image placeholder */}
              <div className="h-40 bg-gradient-to-br from-primary/10 to-tertiary/10 flex items-center justify-center">
                <BookOpen className="h-10 w-10 text-primary/30" />
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline" className="text-xs font-normal">
                    {CATEGORY_LABELS[post.category] || post.category}
                  </Badge>
                  {post.publishedAt && (
                    <span className="flex items-center text-xs text-text-muted">
                      <Calendar className="mr-1 h-3 w-3" />
                      {new Date(post.publishedAt).toLocaleDateString("es-ES", { day: "numeric", month: "short" })}
                    </span>
                  )}
                </div>

                <h3 className="font-semibold text-on-surface leading-tight mb-2 group-hover:text-primary transition-colors line-clamp-2">
                  {post.title}
                </h3>

                {post.excerpt && (
                  <p className="text-xs text-text-muted line-clamp-2 flex-1">
                    {post.excerpt}
                  </p>
                )}

                <p className="mt-3 text-xs font-medium text-primary flex items-center">
                  Leer más <ArrowRight className="ml-1 h-3 w-3 transition-transform group-hover:translate-x-1" />
                </p>
              </div>
            </a>
          ))}
        </div>

        <div className="mt-8 flex justify-center sm:hidden">
          <a href="/blog" className="w-full">
            <Button variant="outline" className="w-full">
              Ver todos los artículos
            </Button>
          </a>
        </div>
      </div>
    </section>
  )
}
