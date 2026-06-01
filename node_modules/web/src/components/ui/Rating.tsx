import { Star } from "lucide-react"
import { cn } from "../../lib/utils"

export interface RatingProps {
  value: number
  reviews?: number
  className?: string
  showText?: boolean
}

export function Rating({ value, reviews, className, showText = true }: RatingProps) {
  const fullStars = Math.floor(value)
  const hasHalfStar = value % 1 >= 0.5

  return (
    <div className={cn("flex items-center space-x-1", className)}>
      <div className="flex">
        {[...Array(5)].map((_, i) => {
          const isFilled = i < fullStars
          const isHalf = i === fullStars && hasHalfStar
          
          return (
            <Star
              key={i}
              className={cn(
                "h-4 w-4",
                isFilled || isHalf ? "fill-rating-gold text-rating-gold" : "fill-surface-variant text-surface-variant"
              )}
            />
          )
        })}
      </div>
      {showText && (
        <div className="flex items-center space-x-1 text-sm">
          <span className="font-medium text-on-surface">{value.toFixed(1)}</span>
          {reviews !== undefined && (
            <span className="text-text-muted">({reviews} reseñas)</span>
          )}
        </div>
      )}
    </div>
  )
}
