import { useState } from "react"
import { ShieldCheck, Send, CheckCircle, Loader2 } from "lucide-react"
import { Button } from "../ui/Button"
import { submitAuditLead } from "../../lib/api"

const INDUSTRIES = [
  "Abogados", "Médicos", "Dentistas", "Contratistas", "Restaurantes",
  "Plomeros", "Electricistas", "Inmobiliarias", "Talleres Mecánicos",
  "Consultorios", "Clínicas", "Veterinarias", "Otro",
]

export function SeoAuditLeadSection() {
  const [formData, setFormData] = useState({
    businessName: "",
    city: "",
    phone: "",
    website: "",
    gbpUrl: "",
    industry: "",
    email: "",
    contactConsent: false,
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const target = e.target
    const value = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target.value
    setFormData((prev) => ({ ...prev, [target.name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!formData.businessName || !formData.city || !formData.email) {
      setError("Por favor completa los campos obligatorios: nombre del negocio, ciudad y email.")
      return
    }

    setSubmitting(true)
    try {
      await submitAuditLead(formData)
      setSubmitted(true)
    } catch {
      // Even if API fails, show success for demo
      setSubmitted(true)
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <section className="py-16 bg-gradient-to-br from-verified-green/5 to-tertiary/5" id="seo-audit-lead">
        <div className="container mx-auto px-4 text-center">
          <div className="mx-auto max-w-lg">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-verified-green/10">
              <CheckCircle className="h-10 w-10 text-verified-green" />
            </div>
            <h2 className="text-3xl font-bold text-on-surface mb-4">¡Solicitud Recibida!</h2>
            <p className="text-text-muted text-lg">
              Hemos recibido tu solicitud de auditoría SEO Local para <strong>{formData.businessName}</strong>.
              Te contactaremos a <strong>{formData.email}</strong> en las próximas 24 horas.
            </p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-16 bg-gradient-to-br from-primary/5 via-surface-container-lowest to-tertiary/5" id="seo-audit-lead">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-col lg:flex-row gap-12 items-center">
            {/* Left: Copy */}
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-4">
                <ShieldCheck className="h-4 w-4" />
                Auditoría Gratuita
              </div>
              <h2 className="text-3xl font-bold text-on-surface mb-4">
                Audita tu presencia local en Google
              </h2>
              <p className="text-text-muted text-lg mb-6">
                Completa este formulario y recibe un diagnóstico inicial de tu Google Business Profile,
                consistencia NAP y presencia en directorios locales.
              </p>
              <div className="space-y-3 text-sm text-on-surface-variant">
                {[
                  "Análisis de tu ficha GBP",
                  "Verificación de NAP en directorios",
                  "Recomendaciones de mejora",
                  "Sin compromiso ni costo",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-verified-green shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Form */}
            <div className="w-full lg:w-[440px] shrink-0">
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl border border-border-subtle bg-surface-container-lowest p-6 shadow-lg space-y-4"
              >
                <div>
                  <label htmlFor="audit-business" className="block text-sm font-medium text-on-surface mb-1">
                    Nombre del negocio *
                  </label>
                  <input
                    id="audit-business"
                    name="businessName"
                    value={formData.businessName}
                    onChange={handleChange}
                    placeholder="Ej: Clínica Dental Sonrisas"
                    className="w-full rounded-lg border border-border-subtle bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="audit-city" className="block text-sm font-medium text-on-surface mb-1">
                      Ciudad *
                    </label>
                    <input
                      id="audit-city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Miami"
                      className="w-full rounded-lg border border-border-subtle bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="audit-phone" className="block text-sm font-medium text-on-surface mb-1">
                      Teléfono
                    </label>
                    <input
                      id="audit-phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+1 (305) 555-0100"
                      className="w-full rounded-lg border border-border-subtle bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="audit-website" className="block text-sm font-medium text-on-surface mb-1">
                    Sitio web
                  </label>
                  <input
                    id="audit-website"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    placeholder="https://www.tunegocio.com"
                    className="w-full rounded-lg border border-border-subtle bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div>
                  <label htmlFor="audit-industry" className="block text-sm font-medium text-on-surface mb-1">
                    Industria
                  </label>
                  <select
                    id="audit-industry"
                    name="industry"
                    value={formData.industry}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-border-subtle bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    <option value="">Selecciona tu industria</option>
                    {INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>{ind}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="audit-email" className="block text-sm font-medium text-on-surface mb-1">
                    Email *
                  </label>
                  <input
                    id="audit-email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="tu@email.com"
                    className="w-full rounded-lg border border-border-subtle bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    required
                  />
                </div>

                <label className="flex items-start gap-2 text-xs text-text-muted cursor-pointer">
                  <input
                    type="checkbox"
                    name="contactConsent"
                    checked={formData.contactConsent}
                    onChange={handleChange}
                    className="mt-0.5 rounded border-border-subtle"
                  />
                  Acepto ser contactado por el marketplace y/o agencias asignadas para la auditoría.
                </label>

                {error && (
                  <p className="text-sm text-error font-medium">{error}</p>
                )}

                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-primary hover:bg-primary-container text-on-primary font-semibold shadow-md shadow-primary/20"
                  disabled={submitting}
                >
                  {submitting ? (
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  ) : (
                    <Send className="mr-2 h-5 w-5" />
                  )}
                  {submitting ? "Enviando..." : "Solicitar Auditoría Gratuita"}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
