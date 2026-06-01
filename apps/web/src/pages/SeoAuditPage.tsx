import { SeoAuditLeadSection } from '../components/home/SeoAuditLeadSection';

export function SeoAuditPage() {
  return (
    <div className="bg-surface min-h-screen pt-12 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 text-center">
        <h1 className="text-4xl font-extrabold text-on-surface mb-4">Auditoría SEO Local Gratuita</h1>
        <p className="text-xl text-text-muted max-w-2xl mx-auto">
          Descubre cómo ven los clientes a tu negocio en internet y qué necesitas mejorar para dominar tu mercado local.
        </p>
      </div>
      <SeoAuditLeadSection />
    </div>
  );
}
