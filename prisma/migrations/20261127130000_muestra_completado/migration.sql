-- Muestra: fecha y responsable del completado (#20-C, replica de stage) y
-- recálculo de "completado" según los análisis del reporte actual.

-- AlterTable
ALTER TABLE "Muestra" ADD COLUMN     "completado_por_id" TEXT,
ADD COLUMN     "fecha_completado" TIMESTAMP(3);

-- AddForeignKey
ALTER TABLE "Muestra" ADD CONSTRAINT "Muestra_completado_por_id_fkey" FOREIGN KEY ("completado_por_id") REFERENCES "User"("id_user") ON DELETE SET NULL ON UPDATE CASCADE;

-- =====================================================================
-- RECÁLCULO (decidido con el negocio): completado = el reporte actual
-- tiene análisis físico, sensorial y de defectos. Las muestras marcadas a
-- mano sin los 3 análisis quedan desmarcadas.
-- =====================================================================
UPDATE "Muestra" SET "completado" = false;

UPDATE "Muestra" m
SET "completado" = true
FROM "Analisis" a
WHERE m."id_analisis" = a."id_analisis"
  AND a."analisisFisico_id"    IS NOT NULL
  AND a."analisisSensorial_id" IS NOT NULL
  AND a."analisisDefectos_id"  IS NOT NULL;

-- fecha de completado ≈ subanálisis más reciente (mismo backfill que stage).
-- completado_por_id queda NULL: no hay de dónde sacarlo.
UPDATE "Muestra" m
SET "fecha_completado" = COALESCE(
      GREATEST(af."fecha_registro", asen."fecha_registro", ad."fecha_registro"),
      a."fecha_registro")
FROM "Analisis" a
LEFT JOIN "AnalisisFisico"    af   ON af."id_analisis_fisico"     = a."analisisFisico_id"
LEFT JOIN "AnalisisSensorial" asen ON asen."id_analisis_sensorial" = a."analisisSensorial_id"
LEFT JOIN "AnalisisDefectos"  ad   ON ad."id_analisis_defecto"    = a."analisisDefectos_id"
WHERE m."id_analisis" = a."id_analisis"
  AND m."completado" = true;
