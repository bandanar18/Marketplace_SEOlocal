import { Outlet, Link, useLocation } from "react-router-dom"
import { Home, ListOrdered, Settings, UserCircle, Bell, Menu } from "lucide-react"
import { Button } from "../ui/Button"

export function DashboardLayout() {
  const location = useLocation()
  
  const navigation = [
    { name: 'Resumen', href: '/dashboard/client', icon: Home },
    { name: 'Mis Órdenes', href: '/dashboard/client/orders', icon: ListOrdered },
    { name: 'Suscripciones', href: '/dashboard/client/subscriptions', icon: UserCircle },
    { name: 'Ajustes', href: '/dashboard/client/settings', icon: Settings },
  ]

  return (
    <div className="flex h-screen bg-surface-container-lowest">
      {/* Sidebar */}
      <div className="hidden w-64 flex-col bg-surface border-r border-border-subtle md:flex">
        <div className="flex h-16 shrink-0 items-center px-6">
          <Link to="/" className="flex items-center space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-on-primary font-bold">
              SL
            </div>
            <span className="text-xl font-bold text-on-surface">Panel Cliente</span>
          </Link>
        </div>
        <nav className="flex-1 space-y-1 px-4 py-4">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href
            const Icon = item.icon
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-colors ${
                  isActive 
                    ? 'bg-primary/10 text-primary' 
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`}
              >
                <Icon className={`mr-3 h-5 w-5 ${isActive ? 'text-primary' : 'text-text-muted'}`} />
                {item.name}
              </Link>
            )
          })}
        </nav>
        <div className="p-4 border-t border-border-subtle">
          <div className="flex items-center">
            <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
              JD
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-on-surface">John Doe</p>
              <p className="text-xs text-text-muted">Cliente</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b border-border-subtle bg-surface px-6 md:justify-end">
          <Button variant="ghost" size="sm" className="md:hidden">
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-error" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.location.href = '/'}>
              Ir al Marketplace
            </Button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-surface-container-lowest p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
