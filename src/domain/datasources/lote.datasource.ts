import { Prisma } from "@prisma/client";
import { create } from 'domain';
import { CreateLoteDto } from "../dtos/lotes/lote/create";
import { LoteConInventarioEntity, LoteEntity } from "../entities/lote.entity";
import { UpdateLoteDto } from '../dtos/lotes/lote/update';
import { CreateLoteRapidoDto } from '../dtos/lotes/lote/create-rapido';

export abstract class LoteDataSource {
  abstract createLote(createLoteDto: CreateLoteDto): Promise<LoteEntity>;
  abstract createLoteRapido(dto: CreateLoteRapidoDto): Promise<LoteEntity>;
  abstract getLoteById(id: string, tx?: Prisma.TransactionClient): Promise<LoteEntity | null>;
  abstract updateLote(id: string, updateLoteDto: UpdateLoteDto, tx?: Prisma.TransactionClient): Promise<LoteEntity>;
  abstract deleteLote(id: string, tx?: Prisma.TransactionClient): Promise<LoteEntity>;
  // Quita el borrado lógico (eliminado = false). updateLote ya no reactiva.
  abstract reactivarLote(id: string, tx?: Prisma.TransactionClient): Promise<LoteEntity>;
  abstract getLotes(): Promise<LoteEntity[]>;
  abstract getLotesTostados(): Promise<LoteEntity[]>;
  abstract getLotesVerdes(): Promise<LoteEntity[]>;
  abstract createLoteFromMuestra(id: string, dto: CreateLoteDto): Promise<LoteEntity>;
  abstract getLotesByUserId(id: string, incluirEliminados?: boolean): Promise<LoteEntity[]>;
  abstract existeIdLote(id: string): Promise<boolean>;
  abstract getUserByLote(id: string): Promise<string>;
  abstract getLotesConInventario(incluirEliminados: boolean): Promise<LoteConInventarioEntity[]>;
  abstract getLoteConInventarioById(id: string): Promise<LoteConInventarioEntity | null>;
  abstract getLotesOwnedByStore(incluirEliminados?: boolean): Promise<LoteEntity[]>;
}