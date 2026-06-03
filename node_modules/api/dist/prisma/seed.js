"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const client_1 = require("@prisma/client");
const adapter_pg_1 = require("@prisma/adapter-pg");
const pg_1 = require("pg");
const bcrypt = __importStar(require("bcryptjs"));
const pool = new pg_1.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new adapter_pg_1.PrismaPg(pool);
const prisma = new client_1.PrismaClient({ adapter });
async function main() {
    console.log('Seeding the database...');
    const categoriesData = [
        { name: 'Google Business Profile', slug: 'google-business-profile', icon: 'Store', sortOrder: 1, isFeatured: true },
        { name: 'Auditoría SEO Local', slug: 'auditoria-seo-local', icon: 'BarChart', sortOrder: 2, isFeatured: true },
        { name: 'Citaciones Locales', slug: 'citaciones-locales', icon: 'Globe', sortOrder: 3, isFeatured: true },
        { name: 'NAP Consistency', slug: 'nap-consistency', icon: 'FileText', sortOrder: 4, isFeatured: true },
        { name: 'Rank Tracking Local', slug: 'rank-tracking-local', icon: 'TrendingUp', sortOrder: 5, isFeatured: true },
        { name: 'Gestión de Reseñas', slug: 'gestion-resenas', icon: 'Star', sortOrder: 6, isFeatured: true },
        { name: 'Mapas de Calor Local', slug: 'mapas-calor-local', icon: 'Map', sortOrder: 7, isFeatured: true },
        { name: 'Backlinks Locales', slug: 'backlinks-locales', icon: 'Link', sortOrder: 8, isFeatured: true },
        { name: 'Schema JSON-LD', slug: 'schema-json-ld', icon: 'Code', sortOrder: 9, isFeatured: false },
        { name: 'Contenido Local', slug: 'contenido-local', icon: 'PenTool', sortOrder: 10, isFeatured: false },
    ];
    for (const cat of categoriesData) {
        await prisma.marketplaceCategoryHighlight.upsert({
            where: { slug: cat.slug },
            update: {},
            create: cat,
        });
    }
    const prodCategories = [
        { name: 'Google Business Profile', description: 'Optimización de GBP' },
        { name: 'SEO Local Técnico', description: 'Auditorías y optimizaciones técnicas' },
        { name: 'Citaciones y Directorios', description: 'NAP y directorios locales' },
        { name: 'Gestión de Reseñas', description: 'Estrategias de reseñas online' },
        { name: 'Contenido Local', description: 'Contenido orientado a búsqueda local' },
    ];
    const savedCategories = {};
    for (const cat of prodCategories) {
        const found = await prisma.productCategory.findFirst({ where: { name: cat.name } });
        if (!found) {
            const created = await prisma.productCategory.create({ data: cat });
            savedCategories[cat.name] = created.id;
        }
        else {
            savedCategories[cat.name] = found.id;
        }
    }
    const templates = [
        { name: 'Optimización GBP Básica', categoryId: savedCategories['Google Business Profile'] },
        { name: 'Optimización GBP Premium', categoryId: savedCategories['Google Business Profile'] },
        { name: 'Auditoría SEO Local', categoryId: savedCategories['SEO Local Técnico'] },
        { name: 'Citaciones Locales', categoryId: savedCategories['Citaciones y Directorios'] },
        { name: 'Gestión de Reseñas', categoryId: savedCategories['Gestión de Reseñas'] },
        { name: 'Contenido Local Mensual', categoryId: savedCategories['Contenido Local'] },
    ];
    const savedTemplates = {};
    for (const tpl of templates) {
        const found = await prisma.productTemplate.findFirst({ where: { name: tpl.name } });
        if (!found) {
            const created = await prisma.productTemplate.create({
                data: { ...tpl, listPrice: 299.0 },
            });
            savedTemplates[tpl.name] = created.id;
        }
        else {
            savedTemplates[tpl.name] = found.id;
        }
    }
    const bannerExists = await prisma.marketplaceHomeBanner.findFirst();
    if (!bannerExists) {
        await prisma.marketplaceHomeBanner.create({
            data: {
                message: '🚀 Audita gratis tu presencia local en Google. Registra tu negocio y recibe un diagnóstico SEO.',
                linkUrl: '/auditoria-seo-local',
                linkLabel: 'Solicitar Auditoría',
                variant: 'promo',
                targetProfile: 'all',
                startDate: new Date('2024-01-01'),
                endDate: new Date('2030-12-31'),
            },
        });
    }
    const cities = [
        { name: 'Miami', slug: 'miami', state: 'FL', country: 'US', agencyCount: 24, isFeatured: true },
        { name: 'Orlando', slug: 'orlando', state: 'FL', country: 'US', agencyCount: 18, isFeatured: true },
        { name: 'Houston', slug: 'houston', state: 'TX', country: 'US', agencyCount: 31, isFeatured: true },
        { name: 'New York', slug: 'new-york', state: 'NY', country: 'US', agencyCount: 56, isFeatured: true },
        { name: 'Los Angeles', slug: 'los-angeles', state: 'CA', country: 'US', agencyCount: 43, isFeatured: true },
        { name: 'Chicago', slug: 'chicago', state: 'IL', country: 'US', agencyCount: 27, isFeatured: false },
    ];
    for (const city of cities) {
        await prisma.marketplaceCityLanding.upsert({
            where: { slug: city.slug },
            update: {},
            create: city,
        });
    }
    const industries = [
        { name: 'Abogados', slug: 'abogados', icon: 'Scale', agencyCount: 38, isFeatured: true },
        { name: 'Médicos', slug: 'medicos', icon: 'Stethoscope', agencyCount: 29, isFeatured: true },
        { name: 'Dentistas', slug: 'dentistas', icon: 'Heart', agencyCount: 22, isFeatured: true },
        { name: 'Contratistas', slug: 'contratistas', icon: 'HardHat', agencyCount: 35, isFeatured: true },
        { name: 'Restaurantes', slug: 'restaurantes', icon: 'Utensils', agencyCount: 45, isFeatured: false },
        { name: 'Salones de Belleza', slug: 'salones-belleza', icon: 'Scissors', agencyCount: 19, isFeatured: false },
    ];
    for (const ind of industries) {
        await prisma.marketplaceIndustryLanding.upsert({
            where: { slug: ind.slug },
            update: {},
            create: ind,
        });
    }
    const adminEmail = 'admin@marketplace-seo.com';
    const adminExists = await prisma.resUser.findUnique({ where: { login: adminEmail } });
    if (!adminExists) {
        const hash = await bcrypt.hash('Admin@2024!', 12);
        const adminPartner = await prisma.resPartner.create({
            data: { name: 'Super Administrador', email: adminEmail, isCompany: false },
        });
        await prisma.resUser.create({
            data: {
                partnerId: adminPartner.id,
                login: adminEmail,
                passwordHash: hash,
                role: 'super_admin',
            },
        });
        console.log('✅ Super Admin creado: admin@marketplace-seo.com / Admin@2024!');
    }
    const agenciesData = [
        {
            email: 'agencia@rankboost.com',
            password: 'Agency@2024!',
            partnerName: 'RankBoost Agency',
            phone: '+1-305-555-0101',
            slug: 'rankboost-agency',
            name: 'RankBoost Agency',
            description: 'Especialistas en SEO Local para negocios en Miami y el sur de Florida.',
            ratingAverage: 4.8,
            ratingCount: 23,
            city: 'Miami', state: 'FL', lat: 25.7617, lng: -80.1918,
            storefrontTitle: 'RankBoost — SEO Local que Genera Resultados',
            storefrontDesc: 'Dominamos el mapa de Google para tu negocio local.',
            services: [
                {
                    templateKey: 'Optimización GBP Básica',
                    title: 'Optimización GBP Básica',
                    slug: 'rankboost-gbp-basica',
                    shortDescription: 'Auditoría y optimización completa de tu ficha de Google Business Profile.',
                    price: 299.0, currency: 'USD', duration: '30 días', isRecurring: false,
                    deliverables: ['Auditoría GBP', 'Optimización de categorías', '5 fotos optimizadas', 'Informe final'],
                },
                {
                    templateKey: 'Gestión de Reseñas',
                    title: 'Gestión de Reseñas Premium',
                    slug: 'rankboost-resenas-premium',
                    shortDescription: 'Servicio integral: análisis NAP, gestión de reseñas, posts, backlinks y citaciones para dominar tu reputación local.',
                    longDescription: `Gestión completa de reputación online: análisis NAP antes y después, monitoreo y respuesta a reseñas en menos de 24h, posts y updates en GBP, generación de backlinks desde sitios de reseñas de alta autoridad y 50+ citaciones en directorios premium. Garantizamos +30% en volumen de reseñas y un score NAP > 90% al final del mes.`,
                    price: 399.0, currency: 'USD', duration: 'Mensual', isRecurring: true, recurringCycle: 'monthly',
                    deliverables: [
                        'nap_analysis_before',
                        'nap_analysis_after',
                        'reviews_created',
                        'posts_created',
                        'news_created',
                        'updates_created',
                        'backlinks_generated',
                        'citations_generated',
                    ],
                },
                {
                    templateKey: 'Auditoría SEO Local',
                    title: 'Auditoría SEO Local Completa',
                    slug: 'rankboost-auditoria-seo',
                    shortDescription: 'Análisis técnico completo de tu presencia SEO local.',
                    price: 499.0, currency: 'USD', duration: '15 días', isRecurring: false,
                    deliverables: ['Reporte de 40+ páginas', 'Plan de acción', 'Análisis competencia', 'Sesión de consultoría'],
                },
            ],
        },
        {
            email: 'agencia@localrankers.com',
            password: 'Agency@2024!',
            partnerName: 'Local Rankers NY',
            phone: '+1-212-555-0202',
            slug: 'local-rankers-ny',
            name: 'Local Rankers NY',
            description: 'Agencia SEO Local especializada en negocios de Nueva York y el área tri-state.',
            ratingAverage: 4.6,
            ratingCount: 41,
            city: 'New York', state: 'NY', lat: 40.7128, lng: -74.0060,
            storefrontTitle: 'Local Rankers NY — Tu Agencia SEO en NYC',
            storefrontDesc: 'Hacemos que los negocios de Nueva York aparezcan primero en Google.',
            services: [
                {
                    templateKey: 'Optimización GBP Premium',
                    title: 'GBP Premium NYC',
                    slug: 'localrankers-gbp-premium',
                    shortDescription: 'Optimización avanzada de tu ficha de Google Business para el mercado de NY.',
                    price: 599.0, currency: 'USD', duration: '45 días', isRecurring: false,
                    deliverables: ['Auditoría completa', 'Estrategia local NYC', '10 fotos', 'Posts semanales', 'Informe ejecutivo'],
                },
                {
                    templateKey: 'Citaciones Locales',
                    title: 'Pack Citaciones 50+',
                    slug: 'localrankers-citaciones-50',
                    shortDescription: '50 citaciones en directorios locales de alta autoridad.',
                    price: 349.0, currency: 'USD', duration: '30 días', isRecurring: false,
                    deliverables: ['50 citaciones verificadas', 'NAP consistency', 'Reporte de posicionamiento'],
                },
                {
                    templateKey: 'Contenido Local Mensual',
                    title: 'Contenido Local Mensual NYC',
                    slug: 'localrankers-contenido-mensual',
                    shortDescription: '4 artículos de blog orientados a búsquedas locales de Nueva York.',
                    price: 450.0, currency: 'USD', duration: 'Mensual', isRecurring: true, recurringCycle: 'monthly',
                    deliverables: ['4 artículos SEO', 'Keyword research', 'Publicación en WordPress', 'Reporte de tráfico'],
                },
            ],
        },
        {
            email: 'agencia@maprank.com',
            password: 'Agency@2024!',
            partnerName: 'MapRank Pro Houston',
            phone: '+1-713-555-0303',
            slug: 'maprank-pro-houston',
            name: 'MapRank Pro',
            description: 'Líderes en SEO Local para empresas del sector energético y de servicios en Houston, TX.',
            ratingAverage: 4.9,
            ratingCount: 18,
            city: 'Houston', state: 'TX', lat: 29.7604, lng: -95.3698,
            storefrontTitle: 'MapRank Pro — SEO Local en Houston',
            storefrontDesc: 'Especializados en dominar el pack local de Google en Houston.',
            services: [
                {
                    templateKey: 'Optimización GBP Básica',
                    title: 'GBP Express Houston',
                    slug: 'maprank-gbp-express',
                    shortDescription: 'Optimización rápida y efectiva de tu GBP en el mercado de Houston.',
                    price: 249.0, currency: 'USD', duration: '21 días', isRecurring: false,
                    deliverables: ['Setup completo GBP', 'Categorías optimizadas', '3 fotos profesionales'],
                },
                {
                    templateKey: 'Gestión de Reseñas',
                    title: 'Programa de Reseñas 5 Estrellas',
                    slug: 'maprank-resenas-5-estrellas',
                    shortDescription: 'Sistema automatizado para conseguir más reseñas positivas.',
                    price: 179.0, currency: 'USD', duration: 'Mensual', isRecurring: true, recurringCycle: 'monthly',
                    deliverables: ['nap_analysis_before', 'nap_analysis_after', 'reviews_created', 'posts_created', 'updates_created'],
                },
            ],
        },
        {
            email: 'agencia@searchlocal.la',
            password: 'Agency@2024!',
            partnerName: 'SearchLocal LA',
            phone: '+1-323-555-0404',
            slug: 'searchlocal-la',
            name: 'SearchLocal LA',
            description: 'Posicionamos negocios locales en Los Ángeles, el mercado más competitivo de la Costa Oeste.',
            ratingAverage: 4.7,
            ratingCount: 35,
            city: 'Los Angeles', state: 'CA', lat: 34.0522, lng: -118.2437,
            storefrontTitle: 'SearchLocal LA — Domina Google en Los Ángeles',
            storefrontDesc: 'Tu negocio en el top 3 del mapa de Google en LA.',
            services: [
                {
                    templateKey: 'Auditoría SEO Local',
                    title: 'Auditoría SEO Local LA',
                    slug: 'searchlocal-auditoria-la',
                    shortDescription: 'Diagnóstico profundo de tu presencia SEO en el competitivo mercado angelino.',
                    price: 549.0, currency: 'USD', duration: '20 días', isRecurring: false,
                    deliverables: ['Análisis competencia', 'Estudio de keywords', 'Reporte técnico', 'Plan 90 días'],
                },
                {
                    templateKey: 'Optimización GBP Premium',
                    title: 'GBP Full LA Premium',
                    slug: 'searchlocal-gbp-full-la',
                    shortDescription: 'Gestión mensual completa de tu Google Business Profile en LA.',
                    price: 699.0, currency: 'USD', duration: 'Mensual', isRecurring: true, recurringCycle: 'monthly',
                    deliverables: ['Gestión completa GBP', '8 posts al mes', 'Q&A optimizado', 'Fotos semanales', 'Reportes'],
                },
                {
                    templateKey: 'Citaciones Locales',
                    title: 'Citaciones Locales LA Pack',
                    slug: 'searchlocal-citaciones-la',
                    shortDescription: '75 citaciones estratégicas para el mercado de Los Ángeles.',
                    price: 399.0, currency: 'USD', duration: '45 días', isRecurring: false,
                    deliverables: ['75 citaciones LA', 'Directorios nicho', 'Verificación NAP', 'Reporte completo'],
                },
            ],
        },
        {
            email: 'agencia@citeseo.com',
            password: 'Agency@2024!',
            partnerName: 'CiteSEO Chicago',
            phone: '+1-312-555-0505',
            slug: 'citeseo-chicago',
            name: 'CiteSEO Chicago',
            description: 'Especialistas en SEO para negocios del área metropolitana de Chicago e Illinois.',
            ratingAverage: 4.5,
            ratingCount: 29,
            city: 'Chicago', state: 'IL', lat: 41.8781, lng: -87.6298,
            storefrontTitle: 'CiteSEO Chicago — SEO Local en el Midwest',
            storefrontDesc: 'Hacemos crecer los negocios locales de Chicago con SEO real.',
            services: [
                {
                    templateKey: 'Optimización GBP Básica',
                    title: 'Pack GBP Básico Chicago',
                    slug: 'citeseo-gbp-basico',
                    shortDescription: 'Optimización inicial de GBP para negocios que están comenzando en Chicago.',
                    price: 199.0, currency: 'USD', duration: '30 días', isRecurring: false,
                    deliverables: ['Auditoría inicial', 'Optimización básica', '3 fotos', 'Reporte de resultados'],
                },
                {
                    templateKey: 'Contenido Local Mensual',
                    title: 'Blog SEO Local Chicago',
                    slug: 'citeseo-blog-chicago',
                    shortDescription: 'Contenido mensual orientado a búsquedas locales en Chicago.',
                    price: 380.0, currency: 'USD', duration: 'Mensual', isRecurring: true, recurringCycle: 'monthly',
                    deliverables: ['4 artículos blog', 'Landing pages locales', 'Keywords research', 'Publicación y SEO on-page'],
                },
            ],
        },
        {
            email: 'agencia@growthmap.com',
            password: 'Agency@2024!',
            partnerName: 'GrowthMap Orlando',
            phone: '+1-407-555-0606',
            slug: 'growthmap-orlando',
            name: 'GrowthMap Orlando',
            description: 'Agencia enfocada en turismo, hospitality y negocios locales en Orlando, FL.',
            ratingAverage: 4.4,
            ratingCount: 12,
            city: 'Orlando', state: 'FL', lat: 28.5383, lng: -81.3792,
            storefrontTitle: 'GrowthMap — SEO Local para Negocios en Orlando',
            storefrontDesc: 'Aprovecha el tráfico turístico de Orlando con SEO Local inteligente.',
            services: [
                {
                    templateKey: 'Gestión de Reseñas',
                    title: 'Reseñas para Turismo Orlando',
                    slug: 'growthmap-resenas-turismo',
                    shortDescription: 'Estrategia de reseñas especializada para negocios del sector turístico.',
                    price: 229.0, currency: 'USD', duration: 'Mensual', isRecurring: true, recurringCycle: 'monthly',
                    deliverables: ['nap_analysis_before', 'nap_analysis_after', 'reviews_created', 'posts_created', 'updates_created'],
                },
                {
                    templateKey: 'Optimización GBP Básica',
                    title: 'GBP Turismo Orlando',
                    slug: 'growthmap-gbp-turismo',
                    shortDescription: 'Optimización de GBP pensada para atraer turistas y visitantes a Orlando.',
                    price: 279.0, currency: 'USD', duration: '30 días', isRecurring: false,
                    deliverables: ['Fotos de alta calidad', 'Horarios optimizados', 'Atributos turísticos', 'Posts de temporada'],
                },
            ],
        },
    ];
    for (const agencyData of agenciesData) {
        const agencyExists = await prisma.resUser.findUnique({ where: { login: agencyData.email } });
        if (!agencyExists) {
            const hash = await bcrypt.hash(agencyData.password, 12);
            const agencyPartner = await prisma.resPartner.create({
                data: { name: agencyData.partnerName, email: agencyData.email, phone: agencyData.phone, isCompany: true },
            });
            const agencyUser = await prisma.resUser.create({
                data: {
                    partnerId: agencyPartner.id,
                    login: agencyData.email,
                    passwordHash: hash,
                    role: 'agency',
                },
            });
            const agency = await prisma.agencyProfile.create({
                data: {
                    partnerId: agencyPartner.id,
                    ownerUserId: agencyUser.id,
                    agencySlug: agencyData.slug,
                    agencyName: agencyData.name,
                    agencyDescription: agencyData.description,
                    verificationStatus: 'verified',
                    isFeatured: true,
                    ratingAverage: agencyData.ratingAverage,
                    ratingCount: agencyData.ratingCount,
                },
            });
            await prisma.storefront.create({
                data: {
                    agencyId: agency.id,
                    publicTitle: agencyData.storefrontTitle,
                    shortDescription: agencyData.storefrontDesc,
                    publicStatus: 'published',
                },
            });
            await prisma.gBPProfile.create({
                data: {
                    agencyId: agency.id,
                    businessName: agencyData.name,
                    city: agencyData.city,
                    state: agencyData.state,
                    country: 'US',
                    latitude: agencyData.lat,
                    longitude: agencyData.lng,
                    profileCompletionScore: 85,
                },
            });
            for (const svc of agencyData.services) {
                const templateId = savedTemplates[svc.templateKey];
                if (!templateId)
                    continue;
                await prisma.servicePackage.create({
                    data: {
                        agencyProfileId: agency.id,
                        templateId,
                        title: svc.title,
                        slug: svc.slug,
                        shortDescription: svc.shortDescription,
                        price: svc.price,
                        currency: svc.currency,
                        duration: svc.duration,
                        isRecurring: svc.isRecurring,
                        recurringCycle: svc.recurringCycle ?? null,
                        deliverables: svc.deliverables,
                        status: 'active',
                    },
                });
            }
            console.log(`✅ Agency creada: ${agencyData.email}`);
        }
    }
    const clientEmail = 'cliente@ejemplo.com';
    const clientExists = await prisma.resUser.findUnique({ where: { login: clientEmail } });
    if (!clientExists) {
        const hash = await bcrypt.hash('Client@2024!', 12);
        const clientPartner = await prisma.resPartner.create({
            data: { name: 'Juan García', email: clientEmail, phone: '+1-786-555-0202', isCompany: false },
        });
        await prisma.resUser.create({
            data: {
                partnerId: clientPartner.id,
                login: clientEmail,
                passwordHash: hash,
                role: 'client',
            },
        });
        console.log('✅ Demo Client creado: cliente@ejemplo.com / Client@2024!');
    }
    const blogPosts = [
        {
            title: 'Cómo Optimizar tu Google Business Profile en 2024',
            slug: 'como-optimizar-google-business-profile-2024',
            excerpt: 'Guía completa para dominar tu ficha de GBP y aparecer en el Pack 3 de Google.',
            category: 'guide',
            authorName: 'RankBoost Team',
            isFeatured: true,
            status: 'published',
            publishedAt: new Date('2024-03-01'),
        },
        {
            title: 'NAP Consistency: La Clave del SEO Local',
            slug: 'nap-consistency-clave-seo-local',
            excerpt: 'Por qué la consistencia de Nombre, Dirección y Teléfono determina tu ranking local.',
            category: 'guide',
            authorName: 'Equipo Editorial',
            isFeatured: false,
            status: 'published',
            publishedAt: new Date('2024-03-15'),
        },
        {
            title: '10 Errores Críticos en SEO Local (y cómo evitarlos)',
            slug: '10-errores-criticos-seo-local',
            excerpt: 'Los errores más comunes que cometen los negocios locales y cómo corregirlos.',
            category: 'tutorial',
            authorName: 'RankBoost Team',
            isFeatured: false,
            status: 'published',
            publishedAt: new Date('2024-04-01'),
        },
    ];
    for (const post of blogPosts) {
        await prisma.marketplaceBlogPost.upsert({
            where: { slug: post.slug },
            update: {},
            create: post,
        });
    }
    const promoExists = await prisma.marketplacePromotion.findFirst();
    if (!promoExists) {
        await prisma.marketplacePromotion.create({
            data: {
                title: '20% OFF en Auditoría SEO Local',
                description: 'Obtén un descuento especial en tu primera auditoría SEO Local.',
                promotionType: 'percentage',
                discountValue: 20,
                originalPrice: 299,
                promoPrice: 239,
                badgeLabel: '20% OFF',
                startDate: new Date('2024-01-01'),
                endDate: new Date('2030-12-31'),
                active: true,
            },
        });
    }
    console.log('✅ Seeding finalizado.');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map