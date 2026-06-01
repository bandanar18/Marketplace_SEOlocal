import { Link } from "react-router-dom"
import { Link as LinkIcon, Share2, Globe, Video } from "lucide-react"

const FOOTER_BLOCKS = [
  {
    title: "Servicios SEO",
    links: [
      { label: "Auditoría GBP", href: "/categorias/google-business-profile" },
      { label: "Citaciones Locales", href: "/categorias/citaciones-locales" },
      { label: "Rank Tracking Local", href: "/categorias/rank-tracking-local" },
      { label: "Schema JSON-LD", href: "/categorias/schema-json-ld" },
      { label: "Gestión de Reseñas", href: "/categorias/gestion-resenas" },
      { label: "Mapas de Calor", href: "/categorias/mapas-calor-local" },
    ],
  },
  {
    title: "Para Agencias",
    links: [
      { label: "Registrar Agencia", href: "/registro/agencia" },
      { label: "Planes y Precios", href: "/registro/agencia" },
      { label: "Casos de Éxito", href: "/blog" },
      { label: "Dashboard", href: "/dashboard/client" },
    ],
  },
  {
    title: "Para Clientes",
    links: [
      { label: "Buscar Agencias", href: "/agencias" },
      { label: "Auditoría Gratuita", href: "/auditoria-seo-local" },
      { label: "Servicios Populares", href: "/servicios" },
      { label: "Promociones", href: "/promociones" },
    ],
  },
  {
    title: "Ciudades",
    links: [
      { label: "Miami", href: "/ciudades/miami" },
      { label: "Houston", href: "/ciudades/houston" },
      { label: "New York", href: "/ciudades/new-york" },
      { label: "Los Angeles", href: "/ciudades/los-angeles" },
      { label: "Chicago", href: "/ciudades/chicago" },
      { label: "Bogotá", href: "/ciudades/bogota" },
    ],
  },
  {
    title: "Marketplace",
    links: [
      { label: "Sobre Nosotros", href: "#" },
      { label: "Cómo Funciona", href: "#" },
      { label: "Centro de Ayuda", href: "#" },
      { label: "Blog", href: "/blog" },
      { label: "Términos de Servicio", href: "#" },
      { label: "Privacidad", href: "#" },
    ],
  },
]

const SOCIAL_LINKS = [
  { icon: LinkIcon, href: "#", label: "LinkedIn" },
  { icon: Share2, href: "#", label: "Facebook" },
  { icon: Globe, href: "#", label: "Instagram" },
  { icon: Video, href: "#", label: "YouTube" },
]

export function Footer() {
  return (
    <footer className="border-t border-border-subtle bg-surface-container-lowest">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-3 lg:grid-cols-6">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-on-primary font-bold text-sm">
                SL
              </div>
              <span className="text-xl font-bold tracking-tight">SEO Local</span>
            </Link>
            <p className="text-sm text-text-muted mb-6 max-w-xs">
              El marketplace líder para encontrar, comparar y contratar a las mejores agencias de SEO Local
              y expertos en Google Business Profile.
            </p>
            {/* Social links */}
            <div className="flex gap-3">
              {SOCIAL_LINKS.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface text-text-muted transition-colors hover:border-primary hover:text-primary hover:bg-primary/5"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {FOOTER_BLOCKS.map((block) => (
            <div key={block.title}>
              <h3 className="text-sm font-semibold text-on-surface mb-4">{block.title}</h3>
              <ul className="space-y-2.5 text-sm text-text-muted">
                {block.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="hover:text-primary transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between border-t border-border-subtle pt-8 md:flex-row gap-4">
          <p className="text-sm text-text-muted">
            © {new Date().getFullYear()} Marketplace SEO Local. Todos los derechos reservados.
          </p>
          <div className="flex items-center gap-6 text-sm text-text-muted">
            <a href="#" className="hover:text-primary transition-colors">Términos</a>
            <a href="#" className="hover:text-primary transition-colors">Privacidad</a>
            <a href="#" className="hover:text-primary transition-colors">Cookies</a>
            <span>v1.0.0</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
