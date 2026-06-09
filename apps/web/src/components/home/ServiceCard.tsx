import { ShoppingCart, Clock, RefreshCw, CheckCircle, Scale } from "lucide-react"
import { Link } from "react-router-dom"
import { Card, CardContent } from "../ui/Card"
import { Badge } from "../ui/Badge"
import { Button } from "../ui/Button"
import { Rating } from "../ui/Rating"
import { useCart } from "../../context/CartContext"
import { useCompare } from "../../context/CompareContext"
import type { PopularService } from "../../lib/api"

interface ServiceCardProps {
  service: PopularService
}

export function ServiceCard({ service }: ServiceCardProps) {
  const { addToCart } = useCart()
  const { toggle: toggleCompare, has } = useCompare()
  const inCompare = has('services', service.slug)

  const handleAddToCart = () => {
    addToCart({
      serviceId: service.id,
      title: service.title,
      price: Number(service.price),
      quantity: 1,
      agencyName: service.agencyProfile.agencyName,
    })
  }

  return (
    <Card className="group flex flex-col overflow-hidden hover-lift hover:border-primary/30 relative" id={`service-card-${service.id}`}>
      <CardContent className="flex flex-1 flex-col p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-3 gap-2">
          <Badge variant="outline" className="text-xs font-normal">
            {service.template.category.name}
          </Badge>
          <div className="flex items-center gap-1.5 shrink-0">
            {service.isRecurring && (
              <Badge variant="default" className="text-xs bg-tertiary/10 text-tertiary border-0">
                <RefreshCw className="mr-1 h-3 w-3" />
                Sub.
              </Badge>
            )}
            <button
              onClick={() => toggleCompare('services', service.slug)}
              title={inCompare ? 'Quitar de comparar' : 'Agregar a comparar'}
              className={`p-1.5 rounded-lg border transition-all hover:scale-110 active:scale-95 ${
                inCompare
                  ? 'bg-primary text-on-primary border-primary animate-pulse-glow'
                  : 'bg-surface-container-lowest text-text-muted border-border-subtle hover:text-primary hover:border-primary/30'
              }`}>
              <Scale className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Title & Agency */}
        <Link to={`/servicios/${service.slug}`}
          className="text-lg font-bold text-on-surface leading-tight mb-1 group-hover:text-primary transition-colors">
          <h3>{service.title}</h3>
        </Link>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm text-text-muted">{service.agencyProfile.agencyName}</span>
          <Rating value={Number(service.agencyProfile.ratingAverage)} showText={false} className="scale-75 origin-left" />
        </div>

        {/* Description */}
        <p className="text-sm text-on-surface-variant line-clamp-2 mb-4 flex-1">
          {service.shortDescription}
        </p>

        {/* Deliverables */}
        {service.deliverables && service.deliverables.length > 0 && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-1.5">
              {service.deliverables.slice(0, 3).map((item, i) => (
                <span key={i} className="inline-flex items-center text-xs text-text-muted">
                  <CheckCircle className="mr-1 h-3 w-3 text-verified-green" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Price & CTA */}
        <div className="mt-auto flex items-center justify-between border-t border-border-subtle pt-4">
          <div>
            <span className="text-2xl font-bold text-on-surface">${Number(service.price)}</span>
            {service.duration && (
              <span className="ml-1 text-sm text-text-muted flex items-center inline-flex">
                <Clock className="mr-1 h-3 w-3" />
                {service.duration}
              </span>
            )}
          </div>
          <Button
            size="sm"
            className="bg-primary hover:bg-primary-container text-on-primary shadow-sm transition-all hover:scale-105 active:scale-95 group/btn"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="mr-1.5 h-4 w-4 transition-transform group-hover/btn:rotate-12" />
            Agregar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
