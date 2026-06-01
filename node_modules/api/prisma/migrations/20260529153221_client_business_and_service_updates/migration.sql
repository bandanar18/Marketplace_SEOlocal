-- AlterTable
ALTER TABLE "marketplace_order_line" ADD COLUMN     "agency_notes" TEXT,
ADD COLUMN     "client_business_id" UUID,
ADD COLUMN     "completed_deliverables" JSONB;

-- CreateTable
CREATE TABLE "client_business" (
    "id" UUID NOT NULL,
    "partner_id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "industry" VARCHAR(100),
    "city" VARCHAR(100),
    "state" VARCHAR(100),
    "address" VARCHAR(255),
    "phone" VARCHAR(50),
    "website" TEXT,
    "gbp_url" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "client_business_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "service_update" (
    "id" UUID NOT NULL,
    "order_line_id" UUID NOT NULL,
    "author_role" VARCHAR(50) NOT NULL,
    "author_name" VARCHAR(255) NOT NULL,
    "message" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "service_update_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "client_business_partner_id_idx" ON "client_business"("partner_id");

-- CreateIndex
CREATE INDEX "service_update_order_line_id_idx" ON "service_update"("order_line_id");

-- CreateIndex
CREATE INDEX "marketplace_order_line_client_business_id_idx" ON "marketplace_order_line"("client_business_id");

-- AddForeignKey
ALTER TABLE "client_business" ADD CONSTRAINT "client_business_partner_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "res_partner"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketplace_order_line" ADD CONSTRAINT "marketplace_order_line_client_business_id_fkey" FOREIGN KEY ("client_business_id") REFERENCES "client_business"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_update" ADD CONSTRAINT "service_update_order_line_id_fkey" FOREIGN KEY ("order_line_id") REFERENCES "marketplace_order_line"("id") ON DELETE CASCADE ON UPDATE CASCADE;
