import { ShoppingCart, Clock, RefreshCw, CheckCircle } from "lucide-react"
import { Card, CardContent } from "../ui/Card"
import { Badge } from "../ui/Badge"
import { Button } from "../ui/Button"
import { Rating } from "../ui/Rating"
import { useCart } from "../../context/CartContext"
import type { PopularService } from "../../lib/api"

interface ServiceCardProps {
  service: PopularService
}

export function ServiceCard({ service }: ServiceCardProps) {
  const { addToCart } = useCart()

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
    <Card className="group flex flex-col overflow-hidden transition-all hover:shadow-md hover:border-primary/30" id={`service-card-${service.id}`}>
      <CardContent className="flex flex-1 flex-col p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <Badge variant="outline" className="text-xs font-normal">
            {service.template.category.name}
          </Badge>
          {service.isRecurring && (
            <Badge variant="default" className="text-xs bg-tertiary/10 text-tertiary border-0">
              <RefreshCw className="mr-1 h-3 w-3" />
              Suscripción
            </Badge>
          )}
        </div>

        {/* Title & Agency */}
        <h3 className="text-lg font-bold text-on-surface leading-tight mb-1 group-hover:text-primary transition-colors">
          {service.title}
        </h3>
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
            className="bg-primary hover:bg-primary-container text-on-primary shadow-sm"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="mr-1.5 h-4 w-4" />
            Agregar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
