import { Prisma } from "@prisma/client";
import { LoteDataSource } from "../../domain/datasources/lote.datasource";
import { CreateLoteDto } from "../../domain/dtos/lotes/lote/create";
import { CreateLoteRapidoDto } from "../../domain/dtos/lotes/lote/create-rapido";
import { UpdateLoteDto } from "../../domain/dtos/lotes/lote/update";
import { LoteConInventarioEntity, LoteEntity } from "../../domain/entities/lote.entity";
import { LoteRepository } from "../../domain/repository/lote.repository";

export class LoteRepositoryImpl implements LoteRepository {
    constructor(
        private readonly datasource: LoteDataSource
    ) { }

    createLote(createLoteDto: CreateLoteDto): Promise<LoteEntity> {
        return this.datasource.createLote(createLoteDto);
    }
    createLoteRapido(dto: CreateLoteRapidoDto): Promise<LoteEntity> {
        return this.datasource.createLoteRapido(dto);
    }
    getLoteById(id: string, tx?: Prisma.TransactionClient): Promise<LoteEntity | null> {
        return this.datasource.getLoteById(id, tx);
    }
    updateLote(id: string, updateLoteDto: UpdateLoteDto, tx?: Prisma.TransactionClient): Promise<LoteEntity> {
        return this.datasource.updateLote(id, updateLoteDto, tx);
    }
    reactivarLote(id: string, tx?: Prisma.TransactionClient): Promise<LoteEntity> {
        return this.datasource.reactivarLote(id, tx);
    }
    deleteLote(id: string, tx?: Prisma.TransactionClient): Promise<LoteEntity> {
        return this.datasource.deleteLote(id, tx);
    }
    getLotes(): Promise<LoteEntity[]> {
        return this.datasource.getLotes();
    }
    createLoteFromMuestra(id: string, dto: CreateLoteDto): Promise<LoteEntity> {
        return this.datasource.createLoteFromMuestra(id, dto);
    }
    getLotesByUserId(id: string, incluirEliminados: boolean = false): Promise<LoteEntity[]> {
        return this.datasource.getLotesByUserId(id, incluirEliminados);
    }
    existeIdLote(id: string): Promise<boolean> {
        return this.datasource.existeIdLote(id);
    }
    getLotesTostados(): Promise<LoteEntity[]> {
        return this.datasource.getLotesTostados();
    }
    getLotesVerdes(): Promise<LoteEntity[]> {
        return this.datasource.getLotesVerdes();
    }
    getUserByLote(id: string): Promise<string> {
        return this.datasource.getUserByLote(id);
    }
    getLotesConInventario(incluirEliminados: boolean = false): Promise<LoteConInventarioEntity[]> {
        return this.datasource.getLotesConInventario(incluirEliminados);
    }
    getLoteConInventarioById(id: string): Promise<LoteConInventarioEntity | null> {
        return this.datasource.getLoteConInventarioById(id);
    }
    getLotesOwnedByStore(incluirEliminados: boolean = false): Promise<LoteEntity[]> {
        return this.datasource.getLotesOwnedByStore(incluirEliminados);
    }
}