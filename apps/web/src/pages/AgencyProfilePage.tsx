import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import { MapPin, Globe, Phone, Mail, CheckCircle, Clock, ShieldCheck, MessageSquare, Loader2 } from "lucide-react"
import { Button } from "../components/ui/Button"
import { Badge } from "../components/ui/Badge"
import { Rating } from "../components/ui/Rating"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/Card"
import { useCart } from "../context/CartContext"
import { useAuth, API_URL } from "../context/AuthContext"

export function AgencyProfilePage() {
  const { slug } = useParams()
  const { addToCart } = useCart()
  const { user } = useAuth()
  
  const [agency, setAgency] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    fetch(`${API_URL}/agencies/${slug}`)
      .then(res => {
        if (!res.ok) throw new Error("Agencia no encontrada")
        return res.json()
      })
      .then(data => setAgency(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
          <p className="text-text-muted">Cargando perfil de la agencia...</p>
        </div>
      </div>
    )
  }

  if (error || !agency) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-on-surface mb-2">Agencia no encontrada</h1>
          <p className="text-text-muted mb-6">La agencia que buscas no existe o ha sido dada de baja.</p>
          <Link to="/agencias" className="bg-primary text-on-primary px-6 py-2.5 rounded-lg font-medium hover:bg-primary-container transition-colors">
            Explorar Agencias
          </Link>
        </div>
      </div>
    )
  }

  // Mapear datos reales al formato de la UI
  const displayName = agency.storefront?.publicTitle || agency.agencyName
  const description = agency.storefront?.longDescription || agency.agencyDescription || "No hay descripción disponible."
  const city = agency.gbpProfile?.city || "Ubicación Online"
  const state = agency.gbpProfile?.state || ""
  const phone = agency.gbpProfile?.primaryPhone || "No especificado"
  const website = agency.gbpProfile?.websiteUrl || ""
  // const email =  En un entorno real, podríamos exponer el email del perfil o de la agencia
  const email = "Contacto a través de plataforma"
  const isVerified = agency.verificationStatus === 'verified'

  const isOwner = user && user.id === agency.ownerUserId

  return (
    <div className="bg-surface-container-lowest min-h-screen pb-12">
      {/* Hero Header Estilo Yelp */}
      <section className="relative border-b border-border-subtle bg-surface-container-low pt-12 pb-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end gap-6">
            <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-xl border-4 border-surface bg-primary/10 text-4xl font-bold text-primary shadow-lg overflow-hidden">
              {displayName.substring(0, 2).toUpperCase()}
            </div>
            
            <div className="flex-1 pb-2">
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <h1 className="text-3xl md:text-4xl font-extrabold text-on-surface">{displayName}</h1>
                {isVerified && (
                  <CheckCircle className="h-7 w-7 text-verified-green" aria-label="Verificada" />
                )}
                {isOwner && (
                  <Link 
                    to="/dashboard/agency/settings" 
                    className="ml-auto text-sm font-medium bg-surface border border-border-subtle text-on-surface hover:text-primary hover:border-primary/50 px-3 py-1.5 rounded-lg transition-colors shadow-sm"
                  >
                    Editar Perfil
                  </Link>
                )}
              </div>
              
              <div className="flex items-center space-x-4 mb-4">
                <Rating value={Number(agency.ratingAverage)} reviews={agency.ratingCount} showText={true} />
                {agency.isFeatured && (
                  <Badge variant="warning">Agencia Destacada</Badge>
                )}
              </div>
              
              <div className="flex flex-wrap items-center gap-4 text-sm text-on-surface-variant">
                <span className="flex items-center">
                  <MapPin className="mr-1.5 h-4 w-4 text-text-muted" />
                  {city}{state ? `, ${state}` : ''}
                </span>
                {website && (
                  <span className="flex items-center">
                    <Globe className="mr-1.5 h-4 w-4 text-text-muted" />
                    <a href={website} target="_blank" rel="noopener noreferrer" className="hover:text-primary underline-offset-2 hover:underline">
                      {website.replace(/^https?:\/\//, '')}
                    </a>
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pb-2 w-full md:w-auto">
              <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary-container text-on-primary">
                Contactar Agencia
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Contenido Principal */}
      <section className="container mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Main Column */}
          <div className="flex-1 space-y-10">
            {/* Descripción */}
            <div>
              <h2 className="text-2xl font-bold text-on-surface mb-4">Sobre esta agencia</h2>
              <p className="text-on-surface-variant leading-relaxed whitespace-pre-line">
                {description}
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {['SEO Local'].map(cat => (
                  <Badge key={cat} variant="outline" className="text-sm py-1 font-medium bg-surface">
                    {cat}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Paquetes / Servicios */}
            <div>
              <h2 className="text-2xl font-bold text-on-surface mb-6">Servicios Destacados</h2>
              {agency.servicePackages && agency.servicePackages.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {agency.servicePackages.map((service: any) => (
                    <Card key={service.id} className="flex flex-col hover:border-primary transition-colors cursor-pointer">
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <CardTitle className="text-lg leading-tight">{service.title}</CardTitle>
                          {service.isRecurring && (
                            <Badge variant="outline" className="text-xs shrink-0 ml-2">Suscripción</Badge>
                          )}
                        </div>
                        <CardDescription className="text-xl font-bold text-on-surface mt-2">
                          ${service.price} <span className="text-sm font-normal text-text-muted">{service.duration ? `/ ${service.duration}` : ''}</span>
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex-1 flex flex-col">
                        <p className="text-sm text-on-surface-variant line-clamp-3 mb-4">{service.shortDescription}</p>
                        {service.deliverables && Array.isArray(service.deliverables) && (
                          <div className="mt-auto mb-4">
                            <p className="text-xs font-semibold text-on-surface mb-2">Entregables:</p>
                            <ul className="text-xs text-on-surface-variant space-y-1">
                              {service.deliverables.map((item: string, i: number) => (
                                <li key={i} className="flex items-center">
                                  <CheckCircle className="h-3 w-3 mr-2 text-primary" />
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full mt-auto hover:bg-primary hover:text-on-primary"
                          onClick={() => addToCart({
                            serviceId: service.id,
                            title: service.title,
                            price: service.price,
                            quantity: 1,
                            agencyName: displayName
                          })}
                        >
                          Comprar Servicio
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center border border-border-subtle rounded-xl bg-surface">
                  <p className="text-text-muted">Esta agencia aún no ha publicado servicios.</p>
                </div>
              )}
            </div>

            {/* Reseñas */}
            <div>
              <h2 className="text-2xl font-bold text-on-surface mb-6">Reseñas ({agency.ratingCount})</h2>
              {agency.reviews && agency.reviews.length > 0 ? (
                <div className="space-y-6">
                  {agency.reviews.map((review: any) => (
                    <div key={review.id} className="border-b border-border-subtle pb-6 last:border-0">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="h-10 w-10 rounded-full bg-surface-variant flex items-center justify-center font-bold text-on-surface-variant">
                          {review.authorName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-on-surface flex items-center gap-2">
                            {review.authorName}
                            {review.isVerified && <span className="text-[10px] bg-verified-green/10 text-verified-green px-1.5 py-0.5 rounded-full uppercase tracking-wide">Verificado</span>}
                          </p>
                          <p className="text-xs text-text-muted">{new Date(review.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <Rating value={review.rating} showText={false} className="mb-3" />
                      {review.title && <h4 className="font-semibold text-sm text-on-surface mb-1">{review.title}</h4>}
                      <p className="text-on-surface-variant text-sm whitespace-pre-wrap">{review.content}</p>
                      
                      {review.agencyResponse && (
                        <div className="mt-4 bg-surface p-4 rounded-lg border border-border-subtle ml-8 relative before:absolute before:-left-4 before:top-4 before:w-4 before:border-t before:border-l before:border-border-subtle before:h-8 before:rounded-tl-lg">
                          <p className="text-xs font-semibold text-primary mb-1 flex items-center gap-1.5"><MessageSquare className="w-3.5 h-3.5" /> Respuesta del negocio</p>
                          <p className="text-sm text-on-surface-variant">{review.agencyResponse}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center border border-border-subtle rounded-xl bg-surface">
                  <p className="text-text-muted">Aún no hay reseñas para esta agencia.</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar / Información de Contacto */}
          <div className="w-full lg:w-80 shrink-0">
            <div className="sticky top-24 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Información de Contacto</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <Phone className="h-5 w-5 text-text-muted mt-0.5" />
                    <span className="text-on-surface-variant">{phone}</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Mail className="h-5 w-5 text-text-muted mt-0.5" />
                    <span className="text-on-surface-variant">{email}</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Clock className="h-5 w-5 text-text-muted mt-0.5" />
                    <span className="text-on-surface-variant">Horario por definir</span>
                  </div>
                </CardContent>
              </Card>

              {isVerified && (
                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-3 mb-4">
                      <ShieldCheck className="h-8 w-8 text-primary" />
                      <div>
                        <h3 className="font-semibold text-on-surface">Agencia Verificada</h3>
                        <p className="text-xs text-text-muted">Garantía Marketplace</p>
                      </div>
                    </div>
                    <p className="text-sm text-on-surface-variant mb-4">
                      Esta agencia ha pasado nuestros controles de identidad y calidad de servicio.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

        </div>
      </section>
    </div>
  )
}
