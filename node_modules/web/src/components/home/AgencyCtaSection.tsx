import { ArrowRight, Store, BarChart, Users, TrendingUp, Shield, Target, Megaphone, Star, DollarSign, MapPin } from "lucide-react"
import { Button } from "../ui/Button"
import { useNavigate } from "react-router-dom"

const BENEFITS = [
  { icon: Store, text: "Ficha pública tipo Google Business Profile" },
  { icon: BarChart, text: "Dashboard privado con módulos SEO" },
  { icon: Users, text: "Leads calificados desde el marketplace" },
  { icon: DollarSign, text: "Ventas online de servicios SEO" },
  { icon: Star, text: "Reputación con reseñas verificadas" },
  { icon: MapPin, text: "Visibilidad por ciudad e industria" },
  { icon: TrendingUp, text: "Reportes y analytics de rendimiento" },
  { icon: Shield, text: "Badge de agencia verificada" },
  { icon: Target, text: "Publicación de servicios y paquetes" },
  { icon: Megaphone, text: "Acceso a promociones y destacados" },
]

export function AgencyCtaSection() {
  const navigate = useNavigate()

  return (
    <section className="py-20 bg-gradient-to-br from-on-surface via-inverse-surface to-on-surface text-inverse-on-surface" id="agency-cta">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-5xl flex flex-col lg:flex-row items-center gap-12">
          {/* Left: Copy */}
          <div className="flex-1 text-center lg:text-left">
            <h2 className="text-3xl md:text-4xl font-extrabold mb-4 leading-tight">
              ¿Tienes una agencia de{" "}
              <span className="bg-gradient-to-r from-primary-fixed to-secondary-fixed bg-clip-text text-transparent">
                SEO Local
              </span>
              ?
            </h2>
            <p className="text-lg text-inverse-on-surface/80 mb-8 max-w-xl">
              Registra tu agencia, crea tu ficha pública tipo GBP, publica tus servicios SEO
              y comienza a recibir clientes desde el marketplace.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
              {BENEFITS.map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3 text-sm text-inverse-on-surface/90">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                    <Icon className="h-4 w-4 text-primary-fixed" />
                  </div>
                  <span>{text}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="bg-primary hover:bg-primary-container text-on-primary font-semibold shadow-lg shadow-primary/30 transition-all hover:shadow-xl hover:shadow-primary/40"
                onClick={() => navigate("/registro/agencia")}
                id="agency-cta-register"
              >
                Registrar mi agencia
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-white/20 text-inverse-on-surface hover:bg-white/10"
                onClick={() => navigate("/registro/agencia")}
              >
                Ver planes para agencias
              </Button>
            </div>
          </div>

          {/* Right: Visual element */}
          <div className="w-full lg:w-80 shrink-0 hidden lg:block">
            <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 p-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-primary/20 flex items-center justify-center">
                    <Store className="h-6 w-6 text-primary-fixed" />
                  </div>
                  <div>
                    <p className="font-bold text-inverse-on-surface">Tu Agencia</p>
                    <p className="text-xs text-inverse-on-surface/60">Perfil verificado</p>
                  </div>
                </div>
                <div className="h-px bg-white/10" />
                <div className="space-y-2 text-sm text-inverse-on-surface/80">
                  <div className="flex justify-between">
                    <span>Leads este mes</span>
                    <span className="font-bold text-verified-green">+34</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Ventas totales</span>
                    <span className="font-bold">$12,450</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Rating promedio</span>
                    <span className="font-bold text-rating-gold">4.9 ⭐</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
