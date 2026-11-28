import { Prisma } from "@prisma/client";
import { LoteTostadoConInventarioEntity, LoteTostadoConLoteEntity, LoteTostadoEntity } from "../entities/loteTostado.entity";
import { CreateLoteTostadoDto } from '../dtos/lotes/lote-tostado/create';
import { UpdateLoteTostadoDto } from "../dtos/lotes/lote-tostado/update";

export abstract class LoteTostadoRepository {
    abstract createLoteTostado(createLoteTostadoDto: CreateLoteTostadoDto): Promise<LoteTostadoEntity>;
    abstract getLoteTostadoById(id: string): Promise<LoteTostadoEntity | null>;
    abstract updateLoteTostado(id: string, updateLoteTostadoDto: UpdateLoteTostadoDto): Promise<LoteTostadoEntity>;
    abstract deleteLoteTostado(id: string, tx?: Prisma.TransactionClient): Promise<LoteTostadoEntity>;
    abstract getLoteTostados(): Promise<LoteTostadoEntity[]>;
    abstract getLotesTostadoByLoteId(id: string): Promise<LoteTostadoEntity[]>;
    abstract GetLotesTostadoandLote(): Promise<LoteTostadoConLoteEntity[]>;
    abstract getLotesTostadosConInventario(incluirEliminados?: boolean): Promise<LoteTostadoConInventarioEntity[]>;
    abstract GetLoteTostadoConInventario(id: string): Promise<LoteTostadoConInventarioEntity>;
    abstract getLoteTostadoByUser(id_user: string, incluirEliminados?: boolean): Promise<LoteTostadoEntity[]>;
    abstract getLotesTostadosOwnedByStore(incluirEliminados?: boolean): Promise<LoteTostadoEntity[]>;
}