-- CreateTable
CREATE TABLE "service_deliverable_result" (
    "id" UUID NOT NULL,
    "order_line_id" UUID NOT NULL,
    "type" VARCHAR(100) NOT NULL,
    "status" VARCHAR(50) NOT NULL DEFAULT 'pending',
    "data" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "service_deliverable_result_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "service_deliverable_result_order_line_id_idx" ON "service_deliverable_result"("order_line_id");

-- AddForeignKey
ALTER TABLE "service_deliverable_result" ADD CONSTRAINT "service_deliverable_result_order_line_id_fkey" FOREIGN KEY ("order_line_id") REFERENCES "marketplace_order_line"("id") ON DELETE CASCADE ON UPDATE CASCADE;
