import { Prisma } from "@prisma/client";
import { CreateAnalisisDto } from "../dtos/analisis/analisis/create";
import { UpdateAnalisisDto } from "../dtos/analisis/analisis/update";
import { AnalisisEntity, ReporteAnalisisEntity } from "../entities/analisis.entity";
import { AnalisisFisicoEntity } from "../entities/analisisFisico.entity";
import { AnalisisSensorialEntity } from "../entities/analisisSensorial.entity";

export abstract class AnalisisRepository {

        abstract createAnalisis(createAnalisisDto:CreateAnalisisDto, tx?: Prisma.TransactionClient): Promise<AnalisisEntity>;
        abstract getAnalisisById(id_lote: string, tx?: Prisma.TransactionClient): Promise<AnalisisEntity | null>;
        abstract updateAnalisis(id: string, updateAnalisisDto:UpdateAnalisisDto, tx?: Prisma.TransactionClient): Promise<AnalisisEntity>;
        abstract deleteAnalisis(id: string): Promise<AnalisisEntity>;
        abstract getAllAnalisis(): Promise<AnalisisEntity[]>;
        abstract getAnalisisByLoteId(id_lote: string): Promise<AnalisisEntity | null>;
        abstract getAnalisisByMuestraId(id_muestra: string): Promise<AnalisisEntity | null>;
        abstract getReporteActualByMuestraId(id_muestra: string): Promise<ReporteAnalisisEntity | null>;
        abstract getReportesByMuestraId(id_muestra: string): Promise<ReporteAnalisisEntity[]>;

        // abstract getAnalisisFSByLoteId(id:string) : Promise<{ AnalisisFisicoEntity: AnalisisFisicoEntity, AnalisisSensorialEntity: AnalisisSensorialEntity }>;

}