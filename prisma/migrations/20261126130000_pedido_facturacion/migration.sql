-- Facturación de pedidos (#19): separa "el cliente pidió factura" (requiere_factura)
-- de "ya se emitió" (facturado) y guarda cuándo, con qué comprobante y quién facturó.

-- 1. facturado pasa de Boolean? a Boolean NOT NULL DEFAULT false.
UPDATE "Pedido" SET "facturado" = false WHERE "facturado" IS NULL;

-- AlterTable
ALTER TABLE "Pedido" ADD COLUMN     "facturado_por_id" TEXT,
ADD COLUMN     "fecha_facturacion" TIMESTAMP(3),
ADD COLUMN     "numero_comprobante" TEXT,
ADD COLUMN     "requiere_factura" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "facturado" SET NOT NULL,
ALTER COLUMN "facturado" SET DEFAULT false;

-- AddForeignKey
ALTER TABLE "Pedido" ADD CONSTRAINT "Pedido_facturado_por_id_fkey" FOREIGN KEY ("facturado_por_id") REFERENCES "User"("id_user") ON DELETE SET NULL ON UPDATE CASCADE;

-- 2. Backfill de pedidos existentes (decidido con el negocio):
--    - Tienda (owned_by_store): requiere_factura = false (queda ES_NUESTRO).
--    - Cliente Completado (facturado o no): se da por facturado.
--      fecha_facturacion = fecha_completado (o fecha_registro si no la tiene).
--    - Cliente no completado con facturado = true: se respeta como facturado.
--    - Cliente no completado sin facturar: requiere_factura = false (NO_REQUIERE).
--    En los facturados, facturado_por_id = usuario fijo acordado; numero_comprobante queda NULL.
UPDATE "Pedido"
SET "requiere_factura"  = true,
    "facturado"         = true,
    "fecha_facturacion" = COALESCE("fecha_completado", "fecha_registro"),
    "facturado_por_id"  = '25eba595-1556-4a90-a3c7-27edc759a127'
WHERE "owned_by_store" = false
  AND ("estado_pedido" = 'Completado' OR "facturado" = true);
