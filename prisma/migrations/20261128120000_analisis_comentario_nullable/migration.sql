-- #20-D: el comentario del análisis físico y del sensorial es opcional
-- (el DTO ya lo trataba como opcional; sin esto, no enviarlo daba 500).

-- AlterTable
ALTER TABLE "AnalisisFisico" ALTER COLUMN "comentario" DROP NOT NULL;

-- AlterTable
ALTER TABLE "AnalisisSensorial" ALTER COLUMN "comentario" DROP NOT NULL;
