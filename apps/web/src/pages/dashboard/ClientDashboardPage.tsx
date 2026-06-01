import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card"
import { Badge } from "../../components/ui/Badge"
import { Package, DollarSign, Activity } from "lucide-react"

const MOCK_ORDERS = [
  {
    id: "ORD-1A2B3C",
    date: "2026-05-28",
    agency: "Local Authority",
    service: "Campaña Local SEO (Mensual)",
    amount: 850.00,
    status: "in_progress",
    statusLabel: "En Progreso"
  },
  {
    id: "ORD-9X8Y7Z",
    date: "2026-05-15",
    agency: "Ranking Masters",
    service: "Auditoría GBP Completa",
    amount: 299.00,
    status: "delivered",
    statusLabel: "Entregado"
  }
]

export function ClientDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-on-surface">Hola, John</h1>
        <p className="text-text-muted">Aquí tienes un resumen de tus servicios SEO contratados.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Inversión Total</CardTitle>
            <DollarSign className="h-4 w-4 text-text-muted" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$1,149.00</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Servicios Activos</CardTitle>
            <Activity className="h-4 w-4 text-text-muted" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Órdenes Totales</CardTitle>
            <Package className="h-4 w-4 text-text-muted" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
          </CardContent>
        </Card>
      </div>

      <h2 className="text-xl font-bold text-on-surface mt-8 mb-4">Mis Órdenes Recientes</h2>
      <div className="rounded-md border border-border-subtle bg-surface">
        <div className="w-full overflow-auto">
          <table className="w-full text-sm text-left text-on-surface-variant">
            <thead className="text-xs text-text-muted uppercase bg-surface-container-lowest border-b border-border-subtle">
              <tr>
                <th className="px-6 py-3">Nº Orden</th>
                <th className="px-6 py-3">Fecha</th>
                <th className="px-6 py-3">Agencia</th>
                <th className="px-6 py-3">Servicio</th>
                <th className="px-6 py-3">Monto</th>
                <th className="px-6 py-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_ORDERS.map((order) => (
                <tr key={order.id} className="border-b border-border-subtle hover:bg-surface-container-lowest/50">
                  <td className="px-6 py-4 font-medium text-on-surface">{order.id}</td>
                  <td className="px-6 py-4">{order.date}</td>
                  <td className="px-6 py-4">{order.agency}</td>
                  <td className="px-6 py-4">{order.service}</td>
                  <td className="px-6 py-4 font-bold">${order.amount.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <Badge variant={order.status === 'delivered' ? 'success' : 'default'} className="bg-primary/20 text-primary hover:bg-primary/30">
                      {order.statusLabel}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
