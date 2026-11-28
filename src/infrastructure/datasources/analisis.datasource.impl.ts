import { Prisma } from "@prisma/client";
import { prisma } from "../../data/postgres";
import { AnalisisDataSource } from "../../domain/datasources/analisis.datasource";
import { CreateAnalisisDto } from "../../domain/dtos/analisis/analisis/create";
import { UpdateAnalisisDto } from "../../domain/dtos/analisis/analisis/update";
import { AnalisisEntity, ReporteAnalisisEntity } from "../../domain/entities/analisis.entity";
import { AnalisisFisicoEntity } from "../../domain/entities/analisisFisico.entity";
import { AnalisisSensorialEntity } from "../../domain/entities/analisisSensorial.entity";


const REPORTE_INCLUDE = {
    analisisFisico: true,
    analisisSensorial: true,
    analisisDefectos: true,
} as const;

export  class AnalisisDataSourceImpl implements AnalisisDataSource {
    async createAnalisis(createAnalisisDto: CreateAnalisisDto, tx: Prisma.TransactionClient | typeof prisma = prisma): Promise<AnalisisEntity> {
        const newAnalisis = await tx.analisis.create({
            data: createAnalisisDto!
        });
        return AnalisisEntity.fromObject(newAnalisis);
    }
    async getAnalisisById(id: string, tx: Prisma.TransactionClient | typeof prisma = prisma): Promise<AnalisisEntity|null> {
        const analisis = await tx.analisis.findUnique({
            where:
            {
               id_analisis : id
            }
        });
        if (!analisis) throw new Error("Reporte de análisis no encontrado");
        return AnalisisEntity.fromObject(analisis);
    }
    async updateAnalisis(id: string, updateAnalisisDto: UpdateAnalisisDto, tx: Prisma.TransactionClient | typeof prisma = prisma): Promise<AnalisisEntity> {
        const analisis = await this.getAnalisisById(id);
        const updateAnalisis = await tx.analisis.update({
            where: {
                id_analisis: id
            },
            data: updateAnalisisDto!
        });
        return AnalisisEntity.fromObject(updateAnalisis);
    }

    async deleteAnalisis(id: string): Promise<AnalisisEntity> {
        const analisis = await this.getAnalisisById(id);
        const deleteAnalisis = await prisma.analisis.delete({
            where: {
                id_analisis: id
            }
        });
        return AnalisisEntity.fromObject(deleteAnalisis);
    }

    async getAllAnalisis(): Promise<AnalisisEntity[]> {
        const analisis = await prisma.analisis.findMany();
        return analisis.map((analisis) => AnalisisEntity.fromObject(analisis));
    }
    
    async getAnalisisByLoteId(id_lote: string): Promise<AnalisisEntity | null> {
        const lote = await prisma.lote.findUnique({
            where: {
                id_lote: id_lote
            },
        });
        if (!lote) throw new Error("Lote no encontrado");
        // Sin reporte: null (antes se enviaba id_analisis null a Prisma).
        if (!lote.id_analisis) return null;
        const analisis = await prisma.analisis.findUnique({
            where:{
                id_analisis: lote.id_analisis
            }
        });
        if (!analisis) return null;
        return AnalisisEntity.fromObject(analisis);
    }

    async getAnalisisByMuestraId(id_muestra: string): Promise<AnalisisEntity | null> {
        const muestra = await prisma.muestra.findUnique({
            where: {
                id_muestra: id_muestra
            },
        });
        if (!muestra) throw new Error("Muestra no encontrada");
        // Sin reporte: null (antes se enviaba id_analisis null a Prisma).
        if (!muestra.id_analisis) return null;
        const analisis = await prisma.analisis.findUnique({
            where:{
                id_analisis: muestra.id_analisis
            }
        });
        if (!analisis) return null;
        return AnalisisEntity.fromObject(analisis);
    }

    // Reporte actual de la muestra con sus tres análisis incluidos; null si no tiene.
    async getReporteActualByMuestraId(id_muestra: string): Promise<ReporteAnalisisEntity | null> {
        const muestra = await prisma.muestra.findUnique({
            where: { id_muestra },
            select: { id_analisis: true },
        });
        if (!muestra) throw new Error("Muestra no encontrada");
        if (!muestra.id_analisis) return null;
        const analisis = await prisma.analisis.findUnique({
            where: { id_analisis: muestra.id_analisis },
            include: REPORTE_INCLUDE,
        });
        return analisis ? ReporteAnalisisEntity.fromObject({ ...analisis, actual: true }) : null;
    }

    // Todos los reportes de la muestra (Muestra_Analisis), del más reciente al más antiguo.
    async getReportesByMuestraId(id_muestra: string): Promise<ReporteAnalisisEntity[]> {
        const muestra = await prisma.muestra.findUnique({
            where: { id_muestra },
            select: { id_analisis: true },
        });
        if (!muestra) throw new Error("Muestra no encontrada");
        const historial = await prisma.muestra_Analisis.findMany({
            where: { id_muestra },
            orderBy: { fecha_agregado: 'desc' },
            include: { analisis: { include: REPORTE_INCLUDE } },
        });
        return historial.map(h => ReporteAnalisisEntity.fromObject({
            ...h.analisis,
            fecha_agregado: h.fecha_agregado,
            actual: h.id_analisis === muestra.id_analisis,
        }));
    }

    
    
    
}