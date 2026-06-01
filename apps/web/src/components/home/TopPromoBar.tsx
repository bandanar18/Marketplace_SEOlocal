import { useState } from "react"
import { X, ArrowRight } from "lucide-react"
import type { Banner } from "../../lib/api"

interface TopPromoBarProps {
  banners: Banner[]
}

export function TopPromoBar({ banners }: TopPromoBarProps) {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed || banners.length === 0) return null

  const banner = banners[0]

  const variantStyles: Record<string, string> = {
    info: "bg-gradient-to-r from-tertiary to-tertiary-container text-on-tertiary",
    promo: "bg-gradient-to-r from-primary to-secondary text-on-primary",
    alert: "bg-gradient-to-r from-error to-error-container text-on-error",
    launch: "bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white",
  }

  return (
    <div className={`relative ${variantStyles[banner.variant] || variantStyles.info}`}>
      <div className="container mx-auto flex items-center justify-center gap-4 px-4 py-2.5 text-sm font-medium">
        <span className="text-center">{banner.message}</span>
        {banner.linkUrl && banner.linkLabel && (
          <a
            href={banner.linkUrl}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm transition-colors hover:bg-white/30"
          >
            {banner.linkLabel}
            <ArrowRight className="h-3 w-3" />
          </a>
        )}
        <button
          onClick={() => setDismissed(true)}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 transition-colors hover:bg-white/20"
          aria-label="Cerrar banner"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
