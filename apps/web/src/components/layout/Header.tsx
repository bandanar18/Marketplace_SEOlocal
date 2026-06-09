import { useState } from "react"
import { Search, MapPin, Menu, ShoppingCart, X, LogOut, LayoutDashboard } from "lucide-react"
import { Button } from "../ui/Button"
import { useCart } from "../../context/CartContext"
import { useAuth } from "../../context/AuthContext"
import { useNavigate, Link } from "react-router-dom"

const NAV_LINKS = [
  { label: "Categorías", href: "/categorias/google-business-profile" },
  { label: "Agencias", href: "/agencias" },
  { label: "Servicios", href: "/servicios" },
  { label: "Promociones", href: "/promociones" },
  { label: "Blog", href: "/blog" },
]

const dashboardPath: Record<string, string> = {
  client: '/dashboard/client',
  agency: '/dashboard/agency',
  super_admin: '/dashboard/admin',
}

export function Header() {
  const { items } = useCart()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [desktopQuery, setDesktopQuery] = useState("")
  const [desktopCity, setDesktopCity] = useState("")
  const [mobileQuery, setMobileQuery] = useState("")
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const goToSearch = (q: string, city: string) => {
    const params = new URLSearchParams()
    if (q.trim())    params.set("q", q.trim())
    if (city.trim()) params.set("city", city.trim())
    navigate(`/servicios?${params.toString()}`)
  }

  const handleDesktopKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") goToSearch(desktopQuery, desktopCity)
  }

  const handleMobileKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") { goToSearch(mobileQuery, ""); setMobileOpen(false) }
  }

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border-subtle/70 bg-surface/70 backdrop-blur-xl supports-[backdrop-filter]:bg-surface/55 transition-shadow">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          {/* Left: Logo + Search */}
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center space-x-2 shrink-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-on-primary font-bold text-sm">
                SL
              </div>
              <span className="hidden text-xl font-bold tracking-tight text-on-surface sm:inline-block">
                SEO Local
              </span>
            </Link>

            {/* Desktop Search */}
            <div className="hidden lg:flex flex-1 items-center space-x-2 max-w-xl border border-border-subtle rounded-lg bg-surface-container-lowest p-1 shadow-sm">
              <div className="flex flex-1 items-center px-3 border-r border-border-subtle">
                <Search className="h-4 w-4 text-text-muted mr-2 shrink-0" />
                <input
                  type="text"
                  value={desktopQuery}
                  onChange={e => setDesktopQuery(e.target.value)}
                  onKeyDown={handleDesktopKey}
                  placeholder="Servicio, agencia o categoría..."
                  className="w-full bg-transparent text-sm focus:outline-none"
                  id="header-search-query"
                />
              </div>
              <div className="flex flex-1 items-center px-3">
                <MapPin className="h-4 w-4 text-text-muted mr-2 shrink-0" />
                <input
                  type="text"
                  value={desktopCity}
                  onChange={e => setDesktopCity(e.target.value)}
                  onKeyDown={handleDesktopKey}
                  placeholder="Ciudad"
                  className="w-full bg-transparent text-sm focus:outline-none"
                  id="header-search-city"
                />
              </div>
              <Button
                size="sm"
                className="bg-primary hover:bg-primary-container h-8 shrink-0"
                onClick={() => goToSearch(desktopQuery, desktopCity)}
              >
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Right: Nav + Actions */}
          <nav className="flex items-center space-x-1 sm:space-x-2">
            {/* Desktop nav links */}
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className="hidden xl:inline-block text-sm font-medium text-text-muted hover:text-primary px-2 py-1 transition-colors"
              >
                {link.label}
              </Link>
            ))}

            <div className="hidden xl:block h-5 w-px bg-border-subtle mx-1" />

            {!user && (
              <Link
                to="/registro/agencia"
                className="hidden md:inline-block text-sm font-medium text-primary hover:text-primary-container px-2 py-1 transition-colors"
              >
                Para Agencias
              </Link>
            )}

            {user ? (
              <>
                <Link
                  to={dashboardPath[user.role] || '/dashboard/client'}
                  className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-on-surface hover:text-primary px-2 py-1 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="hidden md:inline">{user.name.split(' ')[0]}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="hidden sm:flex items-center gap-1 text-sm font-medium text-text-muted hover:text-error px-2 py-1 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <div className="hidden md:block h-5 w-px bg-border-subtle mx-1" />
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="hidden sm:inline-flex text-sm">
                    Ingresar
                  </Button>
                </Link>
                <Link to="/registro">
                  <Button variant="outline" size="sm" className="hidden sm:inline-flex text-sm">
                    Registrarse
                  </Button>
                </Link>
              </>
            )}

            {/* Cart */}
            <Button
              variant="ghost"
              size="sm"
              className="px-2 relative"
              onClick={() => navigate("/checkout")}
              id="header-cart"
            >
              <ShoppingCart className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute top-0 right-0 -mt-1 -mr-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-on-primary animate-in zoom-in">
                  {itemCount}
                </span>
              )}
            </Button>

            {/* Mobile menu toggle */}
            <Button
              variant="ghost"
              size="sm"
              className="px-2 lg:hidden"
              onClick={() => setMobileOpen(!mobileOpen)}
              id="header-mobile-menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </nav>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-border-subtle bg-surface animate-in slide-in-from-top duration-200">
            <div className="container mx-auto px-4 py-4 space-y-1">
              {/* Mobile search */}
              <div className="flex items-center border border-border-subtle rounded-lg bg-surface-container-lowest p-2 mb-4">
                <Search className="h-4 w-4 text-text-muted mr-2 shrink-0" />
                <input
                  type="text"
                  value={mobileQuery}
                  onChange={e => setMobileQuery(e.target.value)}
                  onKeyDown={handleMobileKey}
                  placeholder="Buscar servicios, agencias..."
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
                {mobileQuery && (
                  <button
                    onClick={() => { goToSearch(mobileQuery, ""); setMobileOpen(false) }}
                    className="ml-2 shrink-0 text-primary"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                )}
              </div>

              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block text-sm font-medium text-on-surface hover:text-primary hover:bg-primary/5 rounded-md px-3 py-2.5 transition-colors"
                >
                  {link.label}
                </Link>
              ))}

              <div className="h-px bg-border-subtle my-2" />

              {user ? (
                <>
                  <Link
                    to={dashboardPath[user.role] || '/dashboard/client'}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 text-sm font-medium text-primary hover:bg-primary/5 rounded-md px-3 py-2.5 transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4" /> Mi Panel
                  </Link>
                  <button
                    onClick={() => { handleLogout(); setMobileOpen(false); }}
                    className="flex items-center gap-2 w-full text-sm font-medium text-error hover:bg-error/5 rounded-md px-3 py-2.5 transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Cerrar sesión
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/registro/agencia"
                    onClick={() => setMobileOpen(false)}
                    className="block text-sm font-medium text-primary hover:bg-primary/5 rounded-md px-3 py-2.5 transition-colors"
                  >
                    Para Agencias
                  </Link>
                  <div className="flex gap-3 pt-3">
                    <Link to="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                      <Button variant="outline" size="sm" className="w-full">Ingresar</Button>
                    </Link>
                    <Link to="/registro" className="flex-1" onClick={() => setMobileOpen(false)}>
                      <Button size="sm" className="w-full bg-primary text-on-primary">Registrarse</Button>
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  )
}
