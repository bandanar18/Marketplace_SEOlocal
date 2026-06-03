"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const client_1 = require("@prisma/client");
const adapter_pg_1 = require("@prisma/adapter-pg");
const pg_1 = require("pg");
const pool = new pg_1.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new adapter_pg_1.PrismaPg(pool);
const prisma = new client_1.PrismaClient({ adapter });
const ALL_DELIVERABLES = [
    'nap_analysis_before',
    'nap_analysis_after',
    'reviews_created',
    'posts_created',
    'news_created',
    'updates_created',
    'backlinks_generated',
    'citations_generated',
];
const LONG_DESCRIPTION = `
## ¿Qué incluye Gestión de Reseñas Premium?

El servicio más completo del mercado para negocios que quieren dominar su reputación online local. Abordamos cada dimensión que Google evalúa para posicionar tu negocio en el Pack 3.

### 🔍 Análisis NAP (Nombre, Dirección, Teléfono)
Antes de comenzar, auditamos tu consistencia de datos en más de 20 plataformas: Google Business Profile, Yelp, Facebook, TripAdvisor, Foursquare, Apple Maps y directorios nicho de tu industria. Al finalizar el mes, repetimos el análisis para mostrarte la mejora con un score de consistencia 0–100%.

### ⭐ Gestión Activa de Reviews
- Monitoreo en tiempo real de nuevas reseñas en todas las plataformas
- Respuesta profesional a cada reseña (positiva, neutra y negativa) en menos de 24 horas
- Plantillas personalizadas según el tono de tu marca
- Estrategia para convertir clientes satisfechos en promotores activos
- Reportes semanales de rating, volumen y sentimiento

### 📝 Posts y Contenido GBP
Creamos posts semanales en tu Google Business Profile destacando las mejores reseñas, respondiendo preguntas frecuentes y promoviendo tus servicios más valorados por clientes.

### 📰 Noticias y Actualizaciones
Publicamos actualizaciones periódicas en GBP (horarios especiales, ofertas, eventos) y redactamos micro-noticias sobre tu negocio para directorios que las aceptan.

### 🔗 Backlinks desde Sitios de Reseñas
Generamos backlinks de calidad desde plataformas de reseñas de alta autoridad (DA 40+) que mencionan tu negocio. Cada enlace viene con texto ancla optimizado y contexto relevante para tu industria.

### 📍 Citaciones en Directorios Premium
Creamos o corregimos tu presencia en los 50+ directorios locales más importantes para tu industria y ubicación. Garantizamos 100% de consistencia en Nombre, Dirección y Teléfono.

---

**Resultado esperado al mes:**
- +30% en volumen de reseñas
- Rating promedio de 4.5+ estrellas
- Score NAP > 90%
- Mejora visible en el ranking del Pack Local de Google
`.trim();
async function main() {
    console.log('🔄 Actualizando servicio Gestión de Reseñas Premium...\n');
    const reviewServices = await prisma.servicePackage.findMany({
        where: {
            OR: [
                { slug: { contains: 'resenas' } },
                { slug: { contains: 'reviews' } },
                { title: { contains: 'Reseñas' } },
                { title: { contains: 'Reviews' } },
                { title: { contains: 'Estrellas' } },
                { title: { contains: 'Turismo' } },
            ],
        },
        include: { agencyProfile: { select: { agencyName: true } } },
    });
    console.log(`Encontrados ${reviewServices.length} servicio(s) de reseñas:`);
    reviewServices.forEach(s => console.log(`  - [${s.agencyProfile.agencyName}] ${s.title} (${s.slug})`));
    console.log('');
    for (const svc of reviewServices) {
        const isPremium = svc.title.toLowerCase().includes('premium') || svc.title.toLowerCase().includes('gestión');
        if (isPremium) {
            await prisma.servicePackage.update({
                where: { id: svc.id },
                data: {
                    title: 'Gestión de Reseñas Premium',
                    shortDescription: 'Servicio integral: análisis NAP, gestión de reseñas, posts, backlinks y citaciones para dominar tu reputación local.',
                    longDescription: LONG_DESCRIPTION,
                    price: 399.0,
                    currency: 'USD',
                    duration: 'Mensual',
                    isRecurring: true,
                    recurringCycle: 'monthly',
                    deliverables: ALL_DELIVERABLES,
                    status: 'active',
                },
            });
            console.log(`✅ Premium actualizado: ${svc.title} → Gestión de Reseñas Premium (${svc.agencyProfile.agencyName})`);
        }
        else {
            await prisma.servicePackage.update({
                where: { id: svc.id },
                data: {
                    shortDescription: svc.shortDescription,
                    longDescription: 'Gestión mensual de reseñas en Google Business Profile: monitoreo, respuestas profesionales, análisis NAP y generación de nuevas reseñas.',
                    deliverables: [
                        'nap_analysis_before',
                        'nap_analysis_after',
                        'reviews_created',
                        'posts_created',
                        'updates_created',
                    ],
                    status: 'active',
                },
            });
            console.log(`✅ Estándar actualizado: ${svc.title} (${svc.agencyProfile.agencyName})`);
        }
    }
    console.log('\n🔄 Actualizando otros servicios con tipos estructurados...');
    const otherUpdates = [
        {
            slugPattern: 'gbp',
            deliverables: ['nap_analysis_before', 'nap_analysis_after', 'posts_created', 'updates_created'],
        },
        {
            slugPattern: 'auditoria',
            deliverables: ['nap_analysis_before', 'nap_analysis_after', 'backlinks_generated', 'citations_generated'],
        },
        {
            slugPattern: 'citaciones',
            deliverables: ['citations_generated', 'nap_analysis_before', 'nap_analysis_after'],
        },
        {
            slugPattern: 'backlinks',
            deliverables: ['backlinks_generated', 'nap_analysis_before'],
        },
        {
            slugPattern: 'contenido',
            deliverables: ['posts_created', 'news_created', 'updates_created'],
        },
    ];
    for (const update of otherUpdates) {
        const services = await prisma.servicePackage.findMany({
            where: { slug: { contains: update.slugPattern } },
            include: { agencyProfile: { select: { agencyName: true } } },
        });
        for (const svc of services) {
            const hasOldDeliverables = Array.isArray(svc.deliverables) &&
                svc.deliverables.length > 0 &&
                typeof svc.deliverables[0] === 'string' &&
                !svc.deliverables[0].includes('_');
            if (hasOldDeliverables) {
                await prisma.servicePackage.update({
                    where: { id: svc.id },
                    data: { deliverables: update.deliverables },
                });
                console.log(`  ✅ ${svc.title} (${svc.agencyProfile.agencyName})`);
            }
        }
    }
    console.log('\n✅ Todos los servicios actualizados correctamente.');
}
main()
    .catch(console.error)
    .finally(() => prisma.$disconnect().then(() => pool.end()));
//# sourceMappingURL=update-reviews-service.js.map