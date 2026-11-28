import { Prisma } from "@prisma/client";
import { CreateLoteDto } from "../dtos/lotes/lote/create";
import { CreateLoteRapidoDto } from "../dtos/lotes/lote/create-rapido";
import { UpdateLoteDto } from "../dtos/lotes/lote/update";
import { LoteConInventarioEntity, LoteEntity } from "../entities/lote.entity";
import { PedidoEntity } from "../entities/pedido.entity";

export abstract class LoteRepository {
  abstract createLote(createLoteDto: CreateLoteDto): Promise<LoteEntity>;
  abstract createLoteRapido(dto: CreateLoteRapidoDto): Promise<LoteEntity>;
  abstract getLoteById(id: string, tx?: Prisma.TransactionClient): Promise<LoteEntity | null>;
  abstract updateLote(id: string, updateLoteDto: UpdateLoteDto, tx?: Prisma.TransactionClient): Promise<LoteEntity>;
  abstract deleteLote(id: string, tx?: Prisma.TransactionClient): Promise<LoteEntity>;
  // Quita el borrado lógico (eliminado = false). updateLote ya no reactiva.
  abstract reactivarLote(id: string, tx?: Prisma.TransactionClient): Promise<LoteEntity>;
  abstract getLotes(): Promise<LoteEntity[]>;
  abstract createLoteFromMuestra(id: string, dto: CreateLoteDto): Promise<LoteEntity>;
  abstract getLotesByUserId(id: string, incluirEliminados?: boolean): Promise<LoteEntity[]>;
  abstract existeIdLote(id: string): Promise<boolean>;
  abstract getLotesTostados(): Promise<LoteEntity[]>;
  abstract getLotesVerdes(): Promise<LoteEntity[]>;
  abstract getUserByLote(id: string): Promise<string>;
  abstract getLotesConInventario(incluirEliminados: boolean): Promise<LoteConInventarioEntity[]>;
  abstract getLoteConInventarioById(id: string): Promise<LoteConInventarioEntity | null>;
  abstract getLotesOwnedByStore(incluirEliminados?: boolean): Promise<LoteEntity[]>;
}