import { Prisma } from "@prisma/client";
import { CreateTuesteDto } from "../dtos/tueste/create";
import { UpdateTuesteDto } from "../dtos/tueste/update";
import { TuesteEntity } from "../entities/tueste.entity";
import { CompleteTuesteDto } from '../dtos/tueste/complete';
import { LoteTostadoEntity } from "../entities/loteTostado.entity";

// Datos de un tueste pendiente que se ajustan al editar su orden de tueste.
export interface DatosTuestePendiente {
    peso_entrada_g?: number;
    fecha_tueste?: Date;
    tostadora?: string;
    id_cliente?: string;
    id_lote?: string;
    densidad?: number;
    humedad?: number;
}

export abstract class TuesteDataSource {
    abstract createTueste(createTuesteDto: CreateTuesteDto, tx?: Prisma.TransactionClient): Promise<TuesteEntity>;
    abstract getTuesteById(id: string): Promise<TuesteEntity | null>;
    abstract updateTueste(id: string, updateTuesteDto: UpdateTuesteDto): Promise<TuesteEntity>;
    abstract deleteTueste(id: string, tx?: Prisma.TransactionClient): Promise<TuesteEntity>;
    abstract getTostadosByFecha(fecha: Date): Promise<TuesteEntity[]>;
    abstract getAllTuestes(): Promise<TuesteEntity[]>;
    abstract getTostadosByPedido(id_pedido: string, tx?: Prisma.TransactionClient): Promise<TuesteEntity[]>;
    abstract actualizarTuestePendiente(id: string, datos: DatosTuestePendiente, tx?: Prisma.TransactionClient): Promise<TuesteEntity>;
    abstract tieneBalonGas(id_tueste: string): Promise<boolean>;
    abstract completarTueste(id: string, completeTuesteDto: CompleteTuesteDto): Promise<TuesteEntity>;
    abstract getTostadosByLoteTostado(id_lote_tostado: string): Promise<TuesteEntity[]>;
    abstract getTuestesCantByLote(id_lote: string): Promise<number>;
    abstract getTuestesByRango(desde: Date, hasta: Date): Promise<TuesteEntity[]>;
    abstract getTuestesOwnedByStore(incluirEliminados?: boolean): Promise<TuesteEntity[]>;
    abstract getTuestesByUserId(id_cliente: string, incluirEliminados?: boolean): Promise<TuesteEntity[]>;
}