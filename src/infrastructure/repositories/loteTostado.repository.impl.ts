import { Prisma } from "@prisma/client";
import { LoteTostadoDataSource } from "../../domain/datasources/loteTostado.datasource";
import { CreateLoteTostadoDto } from "../../domain/dtos/lotes/lote-tostado/create";
import { UpdateLoteTostadoDto } from "../../domain/dtos/lotes/lote-tostado/update";
import { LoteTostadoConInventarioEntity, LoteTostadoConLoteEntity, LoteTostadoEntity } from "../../domain/entities/loteTostado.entity";
import { LoteTostadoRepository } from "../../domain/repository/loteTostado.repository";


export class LoteTostadoRepositoryImpl implements LoteTostadoRepository {

    constructor(
        private readonly datasource: LoteTostadoDataSource
    ) { }

    createLoteTostado(createLoteTostadoDto: CreateLoteTostadoDto): Promise<LoteTostadoEntity> {

        return this.datasource.createLoteTostado(createLoteTostadoDto);
    }
    getLoteTostadoById(id: string): Promise<LoteTostadoEntity | null> {
        return this.datasource.getLoteTostadoById(id);
    }
    updateLoteTostado(id: string, updateLoteTostadoDto: UpdateLoteTostadoDto): Promise<LoteTostadoEntity> {
        return this.datasource.updateLoteTostado(id, updateLoteTostadoDto);
    }
    deleteLoteTostado(id: string, tx?: Prisma.TransactionClient): Promise<LoteTostadoEntity> {
        return this.datasource.deleteLoteTostado(id, tx);
    }
    getLoteTostados(): Promise<LoteTostadoEntity[]> {
        return this.datasource.getLoteTostados();
    }
    getLotesTostadoByLoteId(id: string): Promise<LoteTostadoEntity[]> {
        return this.datasource.getLotesTostadoByLoteId(id);
    }
    GetLotesTostadoandLote(): Promise<LoteTostadoConLoteEntity[]> {
        return this.datasource.GetLotesTostadoandLote();
    }
    getLotesTostadosConInventario(incluirEliminados?: boolean): Promise<LoteTostadoConInventarioEntity[]> {
        return this.datasource.getLotesTostadosConInventario(incluirEliminados);
    }
    GetLoteTostadoConInventario(id: string): Promise<LoteTostadoConInventarioEntity> {
        return this.datasource.GetLoteTostadoConInventario(id);
    }
    getLoteTostadoByUser(id_user: string, incluirEliminados: boolean = false): Promise<LoteTostadoEntity[]> {
        return this.datasource.getLoteTostadoByUser(id_user, incluirEliminados);
    }
    getLotesTostadosOwnedByStore(incluirEliminados: boolean = false): Promise<LoteTostadoEntity[]> {
        return this.datasource.getLotesTostadosOwnedByStore(incluirEliminados);
    }

}