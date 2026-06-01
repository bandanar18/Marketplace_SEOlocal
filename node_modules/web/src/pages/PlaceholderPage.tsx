import { ArrowLeft, Construction } from "lucide-react"
import { Button } from "../components/ui/Button"
import { useNavigate } from "react-router-dom"

interface PlaceholderPageProps {
  title: string
  description: string
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  const navigate = useNavigate()

  return (
    <div className="container mx-auto px-4 py-20 text-center">
      <div className="mx-auto max-w-lg">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
          <Construction className="h-10 w-10 text-primary" />
        </div>
        <h1 className="text-3xl font-bold text-on-surface mb-4">{title}</h1>
        <p className="text-text-muted text-lg mb-8">{description}</p>
        <p className="text-sm text-text-muted mb-8">
          Esta página está en construcción y estará disponible pronto.
        </p>
        <Button
          variant="outline"
          onClick={() => navigate("/")}
          className="inline-flex items-center"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Volver al Home
        </Button>
      </div>
    </div>
  )
}
