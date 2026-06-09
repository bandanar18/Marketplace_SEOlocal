import { MapPin, CheckCircle, Scale } from "lucide-react"
import { Link } from "react-router-dom"
import { Card, CardContent } from "./ui/Card"
import { Badge } from "./ui/Badge"
import { Rating } from "./ui/Rating"
import { Button } from "./ui/Button"
import { useCompare } from "../context/CompareContext"

export interface AgencyCardProps {
  id: string
  name: string
  logo?: string
  rating: number
  reviews: number
  city: string
  state: string
  categories: string[]
  description: string
  priceFrom: number
  isVerified?: boolean
  isPremium?: boolean
  slug?: string
}

export function AgencyCard({
  name,
  rating,
  reviews,
  city,
  state,
  categories,
  description,
  priceFrom,
  isVerified,
  isPremium,
  slug,
}: AgencyCardProps) {
  const { toggle: toggleCompare, has } = useCompare()
  const inCompare = !!slug && has('agencies', slug)
  return (
    <Card className="overflow-hidden hover-lift group">
      <CardContent className="p-0">
        <div className="flex flex-col sm:flex-row">
          {/* Imagen / Logo Placeholder */}
          <div className="flex h-48 w-full shrink-0 flex-col items-center justify-center bg-gradient-to-br from-primary/5 via-surface-variant to-tertiary/5 sm:h-auto sm:w-48 border-r border-border-subtle relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary relative transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
              {name.substring(0, 2).toUpperCase()}
            </div>
          </div>
          
          <div className="flex flex-1 flex-col p-6">
            <div className="flex flex-col justify-between space-y-2 sm:flex-row sm:space-y-0">
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-xl font-bold text-on-surface hover:text-primary cursor-pointer">{name}</h3>
                  {isVerified && (
                    <CheckCircle className="h-5 w-5 text-verified-green" aria-label="Verificada" />
                  )}
                  {isPremium && (
                    <Badge variant="warning" className="ml-2">Premium</Badge>
                  )}
                </div>
                <div className="mt-1 flex items-center space-x-4">
                  <Rating value={rating} reviews={reviews} />
                  <div className="flex items-center text-sm text-text-muted">
                    <MapPin className="mr-1 h-4 w-4" />
                    {city}, {state}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {categories.map((category) => (
                <Badge key={category} variant="outline" className="font-normal text-text-muted">
                  {category}
                </Badge>
              ))}
            </div>

            <p className="mt-4 text-sm text-on-surface-variant line-clamp-2">
              {description}
            </p>

            <div className="mt-6 flex flex-col items-center justify-between sm:flex-row border-t border-border-subtle pt-4">
              <div className="flex items-center text-sm font-medium">
                <span className="text-text-muted mr-1">Desde</span>
                <span className="text-lg text-on-surface">${priceFrom}/mes</span>
              </div>
              <div className="mt-4 flex w-full space-x-3 sm:mt-0 sm:w-auto">
                {slug && (
                  <Button
                    variant="outline"
                    onClick={() => toggleCompare('agencies', slug)}
                    title={inCompare ? 'Quitar de comparar' : 'Agregar a comparar'}
                    className={`w-full sm:w-auto ${inCompare ? 'border-primary text-primary bg-primary/5' : ''}`}>
                    <Scale className="mr-1.5 h-4 w-4" />
                    {inCompare ? 'En comparar' : 'Comparar'}
                  </Button>
                )}
                {slug ? (
                  <Link to={`/agencias/${slug}`} className="w-full sm:w-auto">
                    <Button className="w-full">
                      Ver Agencia
                    </Button>
                  </Link>
                ) : (
                  <Button className="w-full sm:w-auto">
                    Ver Agencia
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
