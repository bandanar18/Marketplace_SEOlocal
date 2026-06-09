import { BrowserRouter, Routes, Route } from "react-router-dom"
import { PublicLayout } from "./components/layout/PublicLayout"
import { HomePage } from "./pages/HomePage"
import { AgencyProfilePage } from "./pages/AgencyProfilePage"
import { CheckoutPage } from "./pages/CheckoutPage"

import { CatalogPage } from "./pages/CatalogPage"
import { ServiceDetailPage } from "./pages/ServiceDetailPage"
import { AgencyDirectoryPage } from "./pages/AgencyDirectoryPage"
import { RedirectToServices } from "./components/RedirectToServices"
import { SeoAuditPage } from "./pages/SeoAuditPage"
import { PromotionsPage } from "./pages/PromotionsPage"
import { BlogPage } from "./pages/BlogPage"
import { BlogPostPage } from "./pages/BlogPostPage"
import { LoginPage } from "./pages/LoginPage"
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage"
import { ResetPasswordPage } from "./pages/ResetPasswordPage"
import { RegisterPage } from "./pages/RegisterPage"
import { RegisterClientPage } from "./pages/RegisterClientPage"
import { RegisterAgencyPage } from "./pages/RegisterAgencyPage"
import { CartProvider } from "./context/CartContext"
import { AuthProvider } from "./context/AuthContext"
import { CompareProvider } from "./context/CompareContext"
import { CompareAgenciesPage } from "./pages/CompareAgenciesPage"
import { CompareServicesPage } from "./pages/CompareServicesPage"
import { ProtectedRoute } from "./components/layout/ProtectedRoute"

// Dashboard Layouts
import { ClientDashboardLayout } from "./components/layout/dashboard/ClientDashboardLayout"
import { AgencyDashboardLayout } from "./components/layout/dashboard/AgencyDashboardLayout"
import { AdminDashboardLayout } from "./components/layout/dashboard/AdminDashboardLayout"

// Client Dashboard Pages
import { ClientOverviewPage } from "./pages/dashboard/client/ClientOverviewPage"
import { ClientOrdersPage } from "./pages/dashboard/client/ClientOrdersPage"
import { ClientOrderDetailPage } from "./pages/dashboard/client/ClientOrderDetailPage"
import { ClientBusinessesPage } from "./pages/dashboard/client/ClientBusinessesPage"
import { ClientAccountPage } from "./pages/dashboard/client/ClientAccountPage"

// Agency Dashboard Pages
import { AgencyOverviewPage } from "./pages/dashboard/agency/AgencyOverviewPage"
import { AgencyServicesPage } from "./pages/dashboard/agency/AgencyServicesPage"
import { AgencyOrdersPage } from "./pages/dashboard/agency/AgencyOrdersPage"
import { AgencyOrderDetailPage } from "./pages/dashboard/agency/AgencyOrderDetailPage"
import { AgencySettingsPage } from "./pages/dashboard/agency/AgencySettingsPage"
import { AgencyReviewsPage } from "./pages/dashboard/agency/AgencyReviewsPage"
import { AgencyLeadsPage } from "./pages/dashboard/agency/AgencyLeadsPage"
import { AgencyFinancePage } from "./pages/dashboard/agency/AgencyFinancePage"

// Admin Dashboard Pages
import { AdminOverviewPage } from "./pages/dashboard/admin/AdminOverviewPage"
import { AdminOrdersPage } from "./pages/dashboard/admin/AdminOrdersPage"
import { AdminCatalogPage } from "./pages/dashboard/admin/AdminCatalogPage"
import { AdminContentPage } from "./pages/dashboard/admin/AdminContentPage"
import { AdminAgenciesPage } from "./pages/dashboard/admin/AdminAgenciesPage"
import { AdminReviewsPage } from "./pages/dashboard/admin/AdminReviewsPage"
import { AdminLeadsPage } from "./pages/dashboard/admin/AdminLeadsPage"
import { AdminBlogPage } from "./pages/dashboard/admin/AdminBlogPage"

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <CompareProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<PublicLayout />}>
              <Route index element={<HomePage />} />
              <Route path="agencias/:slug" element={<AgencyProfilePage />} />
              <Route path="agencias" element={<AgencyDirectoryPage />} />
              <Route path="checkout" element={<CheckoutPage />} />

              <Route path="categorias/:slug" element={<RedirectToServices />} />
              <Route path="servicios" element={<CatalogPage />} />
              <Route path="servicios/:slug" element={<ServiceDetailPage />} />
              <Route path="promociones" element={<PromotionsPage />} />
              <Route path="auditoria-seo-local" element={<SeoAuditPage />} />
              <Route path="ciudades/:slug" element={<RedirectToServices />} />
              <Route path="industrias/:slug" element={<RedirectToServices />} />
              <Route path="blog" element={<BlogPage />} />
              <Route path="blog/:slug" element={<BlogPostPage />} />
              <Route path="comparar/agencias" element={<CompareAgenciesPage />} />
              <Route path="comparar/servicios" element={<CompareServicesPage />} />
            </Route>

            {/* Auth Routes (no layout) */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/registro" element={<RegisterPage />} />
            <Route path="/registro/cliente" element={<RegisterClientPage />} />
            <Route path="/registro/agencia" element={<RegisterAgencyPage />} />

            {/* Client Dashboard */}
            <Route
              path="/dashboard/client"
              element={
                <ProtectedRoute roles={['client']}>
                  <ClientDashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<ClientOverviewPage />} />
              <Route path="businesses" element={<ClientBusinessesPage />} />
              <Route path="orders" element={<ClientOrdersPage />} />
              <Route path="orders/:id" element={<ClientOrderDetailPage />} />
              <Route path="account" element={<ClientAccountPage />} />
            </Route>

            {/* Agency Dashboard */}
            <Route
              path="/dashboard/agency"
              element={
                <ProtectedRoute roles={['agency']}>
                  <AgencyDashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AgencyOverviewPage />} />
              <Route path="services" element={<AgencyServicesPage />} />
              <Route path="orders" element={<AgencyOrdersPage />} />
              <Route path="orders/:lineId" element={<AgencyOrderDetailPage />} />
              <Route path="leads" element={<AgencyLeadsPage />} />
              <Route path="reviews" element={<AgencyReviewsPage />} />
              <Route path="finance" element={<AgencyFinancePage />} />
              <Route path="settings" element={<AgencySettingsPage />} />
            </Route>

            {/* Admin Dashboard */}
            <Route
              path="/dashboard/admin"
              element={
                <ProtectedRoute roles={['super_admin']}>
                  <AdminDashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminOverviewPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="catalog" element={<AdminCatalogPage />} />
              <Route path="content" element={<AdminContentPage />} />
              <Route path="agencies" element={<AdminAgenciesPage />} />
              <Route path="reviews" element={<AdminReviewsPage />} />
              <Route path="leads" element={<AdminLeadsPage />} />
              <Route path="blog" element={<AdminBlogPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
        </CompareProvider>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
