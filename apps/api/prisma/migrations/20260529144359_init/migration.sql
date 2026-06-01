-- CreateTable
CREATE TABLE "res_partner" (
    "id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255),
    "phone" VARCHAR(50),
    "is_company" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "res_partner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "res_users" (
    "id" UUID NOT NULL,
    "partner_id" UUID NOT NULL,
    "login" VARCHAR(255) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "role" VARCHAR(50) NOT NULL DEFAULT 'client',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "res_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "res_groups" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,

    CONSTRAINT "res_groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_agency_profile" (
    "id" UUID NOT NULL,
    "partner_id" UUID NOT NULL,
    "owner_user_id" UUID NOT NULL,
    "agency_slug" VARCHAR(255) NOT NULL,
    "agency_name" VARCHAR(255) NOT NULL,
    "agency_description" TEXT,
    "service_area_mode" VARCHAR(50),
    "verification_status" VARCHAR(50) NOT NULL DEFAULT 'pending',
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "rating_average" DECIMAL(3,2) NOT NULL DEFAULT 0.0,
    "rating_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_agency_profile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_storefront" (
    "id" UUID NOT NULL,
    "agency_id" UUID NOT NULL,
    "public_title" VARCHAR(255) NOT NULL,
    "short_description" TEXT,
    "long_description" TEXT,
    "cta_primary_label" VARCHAR(100),
    "public_status" VARCHAR(50) NOT NULL DEFAULT 'draft',
    "seo_title" VARCHAR(255),
    "seo_description" TEXT,
    "jsonld_enabled" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_storefront_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_gbp_profile" (
    "id" UUID NOT NULL,
    "agency_id" UUID NOT NULL,
    "business_name" VARCHAR(255) NOT NULL,
    "primary_phone" VARCHAR(50),
    "website_url" TEXT,
    "address_line1" VARCHAR(255),
    "city" VARCHAR(100),
    "state" VARCHAR(100),
    "country" VARCHAR(100),
    "latitude" DECIMAL(10,8),
    "longitude" DECIMAL(11,8),
    "profile_completion_score" DECIMAL(5,2),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_gbp_profile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_fur_registry" (
    "id" UUID NOT NULL,
    "fur_code" VARCHAR(100) NOT NULL,
    "fur_type" VARCHAR(100) NOT NULL,
    "entity_table" VARCHAR(100) NOT NULL,
    "entity_id" VARCHAR(255) NOT NULL,
    "owner_user_id" UUID,
    "partner_id" UUID,
    "agency_id" UUID,
    "status" VARCHAR(50) NOT NULL DEFAULT 'draft',
    "version" INTEGER NOT NULL DEFAULT 1,
    "jsonld_payload" JSONB,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_fur_registry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_category" (
    "id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "parent_id" UUID,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_template" (
    "id" UUID NOT NULL,
    "category_id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "type" VARCHAR(50) NOT NULL DEFAULT 'service',
    "description" TEXT,
    "list_price" DECIMAL(10,2) NOT NULL DEFAULT 0.0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_template_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_service_package" (
    "id" UUID NOT NULL,
    "agency_profile_id" UUID NOT NULL,
    "template_id" UUID NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "short_description" VARCHAR(500) NOT NULL,
    "long_description" TEXT,
    "price" DECIMAL(10,2) NOT NULL,
    "currency" VARCHAR(10) NOT NULL DEFAULT 'USD',
    "duration" VARCHAR(100),
    "is_recurring" BOOLEAN NOT NULL DEFAULT false,
    "recurring_cycle" VARCHAR(50),
    "deliverables" JSONB,
    "status" VARCHAR(50) NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_service_package_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_order" (
    "id" UUID NOT NULL,
    "partner_id" UUID NOT NULL,
    "order_number" VARCHAR(50) NOT NULL,
    "status" VARCHAR(50) NOT NULL DEFAULT 'draft',
    "amount_subtotal" DECIMAL(10,2) NOT NULL DEFAULT 0.0,
    "amount_tax" DECIMAL(10,2) NOT NULL DEFAULT 0.0,
    "amount_total" DECIMAL(10,2) NOT NULL DEFAULT 0.0,
    "currency" VARCHAR(10) NOT NULL DEFAULT 'USD',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_order_line" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "service_package_id" UUID,
    "agency_profile_id" UUID NOT NULL,
    "product_name" VARCHAR(255) NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "price_unit" DECIMAL(10,2) NOT NULL,
    "price_subtotal" DECIMAL(10,2) NOT NULL,
    "status" VARCHAR(50) NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_order_line_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_payment" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "transaction_id" VARCHAR(255),
    "amount" DECIMAL(10,2) NOT NULL,
    "currency" VARCHAR(10) NOT NULL DEFAULT 'USD',
    "provider" VARCHAR(50) NOT NULL,
    "status" VARCHAR(50) NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_category_highlight" (
    "id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "icon" VARCHAR(100) NOT NULL DEFAULT 'Tag',
    "description" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_category_highlight_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_home_banner" (
    "id" UUID NOT NULL,
    "message" VARCHAR(500) NOT NULL,
    "link_url" VARCHAR(500),
    "link_label" VARCHAR(100),
    "variant" VARCHAR(50) NOT NULL DEFAULT 'info',
    "target_profile" VARCHAR(50) NOT NULL DEFAULT 'all',
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_home_banner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_home_section" (
    "id" UUID NOT NULL,
    "section_key" VARCHAR(100) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "subtitle" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_visible" BOOLEAN NOT NULL DEFAULT true,
    "config" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_home_section_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_promotion" (
    "id" UUID NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "promotion_type" VARCHAR(50) NOT NULL,
    "discount_value" DECIMAL(10,2),
    "original_price" DECIMAL(10,2),
    "promo_price" DECIMAL(10,2),
    "coupon_code" VARCHAR(50),
    "agency_id" UUID,
    "category_slug" VARCHAR(255),
    "city_slug" VARCHAR(255),
    "badge_label" VARCHAR(100),
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_promotion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_city_landing" (
    "id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "state" VARCHAR(100),
    "country" VARCHAR(100) NOT NULL DEFAULT 'US',
    "agency_count" INTEGER NOT NULL DEFAULT 0,
    "description" TEXT,
    "seo_title" VARCHAR(255),
    "seo_description" TEXT,
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_city_landing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_industry_landing" (
    "id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "icon" VARCHAR(100) NOT NULL DEFAULT 'Briefcase',
    "agency_count" INTEGER NOT NULL DEFAULT 0,
    "description" TEXT,
    "seo_title" VARCHAR(255),
    "seo_description" TEXT,
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_industry_landing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_seo_audit_lead" (
    "id" UUID NOT NULL,
    "business_name" VARCHAR(255) NOT NULL,
    "city" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(50),
    "website" TEXT,
    "gbp_url" TEXT,
    "industry" VARCHAR(255),
    "email" VARCHAR(255) NOT NULL,
    "contact_consent" BOOLEAN NOT NULL DEFAULT false,
    "status" VARCHAR(50) NOT NULL DEFAULT 'new',
    "assigned_agency_id" UUID,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_seo_audit_lead_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_review" (
    "id" UUID NOT NULL,
    "agency_id" UUID NOT NULL,
    "author_name" VARCHAR(255) NOT NULL,
    "author_email" VARCHAR(255),
    "rating" INTEGER NOT NULL DEFAULT 5,
    "title" VARCHAR(255),
    "content" TEXT NOT NULL,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "moderation_status" VARCHAR(50) NOT NULL DEFAULT 'pending',
    "agency_response" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_blog_post" (
    "id" UUID NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "excerpt" VARCHAR(500),
    "content" TEXT,
    "category" VARCHAR(100) NOT NULL DEFAULT 'guide',
    "author_name" VARCHAR(255) NOT NULL,
    "image_url" TEXT,
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "published_at" TIMESTAMP(3),
    "seo_title" VARCHAR(255),
    "seo_description" TEXT,
    "status" VARCHAR(50) NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_blog_post_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_footer_link" (
    "id" UUID NOT NULL,
    "block_name" VARCHAR(100) NOT NULL,
    "label" VARCHAR(255) NOT NULL,
    "url" VARCHAR(500) NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_external" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_footer_link_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "res_partner_email_key" ON "res_partner"("email");

-- CreateIndex
CREATE UNIQUE INDEX "res_users_login_key" ON "res_users"("login");

-- CreateIndex
CREATE UNIQUE INDEX "marketplace_agency_profile_partner_id_key" ON "marketplace_agency_profile"("partner_id");

-- CreateIndex
CREATE UNIQUE INDEX "marketplace_agency_profile_agency_slug_key" ON "marketplace_agency_profile"("agency_slug");

-- CreateIndex
CREATE INDEX "marketplace_agency_profile_agency_slug_idx" ON "marketplace_agency_profile"("agency_slug");

-- CreateIndex
CREATE INDEX "marketplace_agency_profile_verification_status_idx" ON "marketplace_agency_profile"("verification_status");

-- CreateIndex
CREATE INDEX "marketplace_agency_profile_rating_average_idx" ON "marketplace_agency_profile"("rating_average" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "marketplace_storefront_agency_id_key" ON "marketplace_storefront"("agency_id");

-- CreateIndex
CREATE UNIQUE INDEX "marketplace_gbp_profile_agency_id_key" ON "marketplace_gbp_profile"("agency_id");

-- CreateIndex
CREATE INDEX "marketplace_gbp_profile_city_state_idx" ON "marketplace_gbp_profile"("city", "state");

-- CreateIndex
CREATE INDEX "marketplace_fur_registry_fur_code_idx" ON "marketplace_fur_registry"("fur_code");

-- CreateIndex
CREATE INDEX "marketplace_fur_registry_fur_type_idx" ON "marketplace_fur_registry"("fur_type");

-- CreateIndex
CREATE INDEX "marketplace_fur_registry_entity_table_entity_id_idx" ON "marketplace_fur_registry"("entity_table", "entity_id");

-- CreateIndex
CREATE UNIQUE INDEX "marketplace_service_package_slug_key" ON "marketplace_service_package"("slug");

-- CreateIndex
CREATE INDEX "marketplace_service_package_agency_profile_id_idx" ON "marketplace_service_package"("agency_profile_id");

-- CreateIndex
CREATE INDEX "marketplace_service_package_status_idx" ON "marketplace_service_package"("status");

-- CreateIndex
CREATE UNIQUE INDEX "marketplace_order_order_number_key" ON "marketplace_order"("order_number");

-- CreateIndex
CREATE INDEX "marketplace_order_partner_id_idx" ON "marketplace_order"("partner_id");

-- CreateIndex
CREATE INDEX "marketplace_order_status_idx" ON "marketplace_order"("status");

-- CreateIndex
CREATE INDEX "marketplace_order_line_order_id_idx" ON "marketplace_order_line"("order_id");

-- CreateIndex
CREATE INDEX "marketplace_order_line_agency_profile_id_idx" ON "marketplace_order_line"("agency_profile_id");

-- CreateIndex
CREATE INDEX "marketplace_payment_order_id_idx" ON "marketplace_payment"("order_id");

-- CreateIndex
CREATE INDEX "marketplace_payment_status_idx" ON "marketplace_payment"("status");

-- CreateIndex
CREATE UNIQUE INDEX "marketplace_category_highlight_slug_key" ON "marketplace_category_highlight"("slug");

-- CreateIndex
CREATE INDEX "marketplace_category_highlight_sort_order_idx" ON "marketplace_category_highlight"("sort_order");

-- CreateIndex
CREATE INDEX "marketplace_home_banner_active_start_date_end_date_idx" ON "marketplace_home_banner"("active", "start_date", "end_date");

-- CreateIndex
CREATE UNIQUE INDEX "marketplace_home_section_section_key_key" ON "marketplace_home_section"("section_key");

-- CreateIndex
CREATE INDEX "marketplace_home_section_sort_order_idx" ON "marketplace_home_section"("sort_order");

-- CreateIndex
CREATE INDEX "marketplace_promotion_active_start_date_end_date_idx" ON "marketplace_promotion"("active", "start_date", "end_date");

-- CreateIndex
CREATE INDEX "marketplace_promotion_promotion_type_idx" ON "marketplace_promotion"("promotion_type");

-- CreateIndex
CREATE UNIQUE INDEX "marketplace_city_landing_slug_key" ON "marketplace_city_landing"("slug");

-- CreateIndex
CREATE INDEX "marketplace_city_landing_is_featured_idx" ON "marketplace_city_landing"("is_featured");

-- CreateIndex
CREATE UNIQUE INDEX "marketplace_industry_landing_slug_key" ON "marketplace_industry_landing"("slug");

-- CreateIndex
CREATE INDEX "marketplace_industry_landing_is_featured_idx" ON "marketplace_industry_landing"("is_featured");

-- CreateIndex
CREATE INDEX "marketplace_seo_audit_lead_status_idx" ON "marketplace_seo_audit_lead"("status");

-- CreateIndex
CREATE INDEX "marketplace_seo_audit_lead_email_idx" ON "marketplace_seo_audit_lead"("email");

-- CreateIndex
CREATE INDEX "marketplace_review_agency_id_idx" ON "marketplace_review"("agency_id");

-- CreateIndex
CREATE INDEX "marketplace_review_is_featured_idx" ON "marketplace_review"("is_featured");

-- CreateIndex
CREATE INDEX "marketplace_review_moderation_status_idx" ON "marketplace_review"("moderation_status");

-- CreateIndex
CREATE UNIQUE INDEX "marketplace_blog_post_slug_key" ON "marketplace_blog_post"("slug");

-- CreateIndex
CREATE INDEX "marketplace_blog_post_status_published_at_idx" ON "marketplace_blog_post"("status", "published_at");

-- CreateIndex
CREATE INDEX "marketplace_blog_post_category_idx" ON "marketplace_blog_post"("category");

-- CreateIndex
CREATE INDEX "marketplace_footer_link_block_name_sort_order_idx" ON "marketplace_footer_link"("block_name", "sort_order");

-- AddForeignKey
ALTER TABLE "res_users" ADD CONSTRAINT "res_users_partner_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "res_partner"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_agency_profile" ADD CONSTRAINT "marketplace_agency_profile_partner_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "res_partner"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_agency_profile" ADD CONSTRAINT "marketplace_agency_profile_owner_user_id_fkey" FOREIGN KEY ("owner_user_id") REFERENCES "res_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_storefront" ADD CONSTRAINT "marketplace_storefront_agency_id_fkey" FOREIGN KEY ("agency_id") REFERENCES "marketplace_agency_profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_gbp_profile" ADD CONSTRAINT "marketplace_gbp_profile_agency_id_fkey" FOREIGN KEY ("agency_id") REFERENCES "marketplace_agency_profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_fur_registry" ADD CONSTRAINT "marketplace_fur_registry_owner_user_id_fkey" FOREIGN KEY ("owner_user_id") REFERENCES "res_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_fur_registry" ADD CONSTRAINT "marketplace_fur_registry_partner_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "res_partner"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_fur_registry" ADD CONSTRAINT "marketplace_fur_registry_agency_id_fkey" FOREIGN KEY ("agency_id") REFERENCES "marketplace_agency_profile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_template" ADD CONSTRAINT "product_template_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "product_category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_service_package" ADD CONSTRAINT "marketplace_service_package_agency_profile_id_fkey" FOREIGN KEY ("agency_profile_id") REFERENCES "marketplace_agency_profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_service_package" ADD CONSTRAINT "marketplace_service_package_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "product_template"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_order" ADD CONSTRAINT "marketplace_order_partner_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "res_partner"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_order_line" ADD CONSTRAINT "marketplace_order_line_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "marketplace_order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_order_line" ADD CONSTRAINT "marketplace_order_line_service_package_id_fkey" FOREIGN KEY ("service_package_id") REFERENCES "marketplace_service_package"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_order_line" ADD CONSTRAINT "marketplace_order_line_agency_profile_id_fkey" FOREIGN KEY ("agency_profile_id") REFERENCES "marketplace_agency_profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_payment" ADD CONSTRAINT "marketplace_payment_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "marketplace_order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_review" ADD CONSTRAINT "marketplace_review_agency_id_fkey" FOREIGN KEY ("agency_id") REFERENCES "marketplace_agency_profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
