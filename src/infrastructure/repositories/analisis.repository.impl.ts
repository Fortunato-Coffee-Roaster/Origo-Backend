import { Prisma } from "@prisma/client";
import { AnalisisDataSource } from "../../domain/datasources/analisis.datasource";
import { CreateAnalisisDto } from "../../domain/dtos/analisis/analisis/create";
import { UpdateAnalisisDto } from "../../domain/dtos/analisis/analisis/update";
import { AnalisisEntity, ReporteAnalisisEntity } from "../../domain/entities/analisis.entity";
import { AnalisisFisicoEntity } from "../../domain/entities/analisisFisico.entity";
import { AnalisisSensorialEntity } from "../../domain/entities/analisisSensorial.entity";
import { AnalisisRepository } from "../../domain/repository/analisis.repository";

export class AnalisisRepositoryImpl implements AnalisisRepository{

    constructor(
        private readonly analisis: AnalisisDataSource
    ){}

    getReporteActualByMuestraId(id_muestra: string): Promise<ReporteAnalisisEntity | null> {
        return this.analisis.getReporteActualByMuestraId(id_muestra);
    }

    getReportesByMuestraId(id_muestra: string): Promise<ReporteAnalisisEntity[]> {
        return this.analisis.getReportesByMuestraId(id_muestra);
    }

    createAnalisis(createAnalisisDto: CreateAnalisisDto, tx?: Prisma.TransactionClient): Promise<AnalisisEntity> {
        return this.analisis.createAnalisis(createAnalisisDto, tx);
    }
    getAnalisisById(id_lote: string, tx?: Prisma.TransactionClient): Promise<AnalisisEntity | null> {
        return this.analisis.getAnalisisById(id_lote, tx);
    }
    updateAnalisis(id: string, updateAnalisisDto: UpdateAnalisisDto, tx?: Prisma.TransactionClient): Promise<AnalisisEntity> {
        return this.analisis.updateAnalisis(id, updateAnalisisDto, tx);
    }
    deleteAnalisis(id: string): Promise<AnalisisEntity> {
        return this.analisis.deleteAnalisis(id);
    }
    getAllAnalisis(): Promise<AnalisisEntity[]> {
        return this.analisis.getAllAnalisis();
    }

    getAnalisisByLoteId(id_lote: string): Promise<AnalisisEntity | null> {
        return this.analisis.getAnalisisByLoteId(id_lote);
    } 

    getAnalisisByMuestraId(id_muestra: string): Promise<AnalisisEntity | null> {
        return this.analisis.getAnalisisByMuestraId(id_muestra);
    }
      
    // getAnalisisFSByLoteId(id: string): Promise<{ AnalisisFisicoEntity: AnalisisFisicoEntity, AnalisisSensorialEntity: AnalisisSensorialEntity }> {
    //     return this.analisis.getAnalisisFSByLoteId(id);
    // }

}