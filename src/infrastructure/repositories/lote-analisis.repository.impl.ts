import { Prisma } from "@prisma/client";
import { LoteAnalisisDatasource } from "../../domain/datasources/lote-analisis.datasource";
import { CreateLoteAnalisisDto } from "../../domain/dtos/lote-analisis/create";
import { LoteAnalisisEntity } from "../../domain/entities/lote-analisis";
import { LoteAnalisisRepository } from "../../domain/repository/lote-analisis.repository";

export class LoteAnalisisRepositoryImpl implements LoteAnalisisRepository{
    constructor(
        private readonly loteAnalisisDatasource: LoteAnalisisDatasource
    ){}

    create(data: CreateLoteAnalisisDto, tx?: Prisma.TransactionClient): Promise<LoteAnalisisEntity> {
        return this.loteAnalisisDatasource.create(data, tx);
    }
    findByLote(id_lote: string): Promise<LoteAnalisisEntity[]> {
        return this.loteAnalisisDatasource.findByLote(id_lote);
    }
    findByAnalisis(id_analisis: string): Promise<LoteAnalisisEntity[]> {
        return this.loteAnalisisDatasource.findByAnalisis(id_analisis);
    }

} 