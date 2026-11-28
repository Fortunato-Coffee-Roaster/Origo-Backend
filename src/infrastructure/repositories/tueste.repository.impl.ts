import { DatosTuestePendiente } from "../../domain/datasources/tueste.datasource";
import { Prisma } from "@prisma/client";
import { TuesteDataSource } from '../../domain/datasources/tueste.datasource';
import { CompleteTuesteDto } from '../../domain/dtos/tueste/complete';
import { CreateTuesteDto } from '../../domain/dtos/tueste/create';
import { UpdateTuesteDto } from '../../domain/dtos/tueste/update';
import { TuesteEntity } from '../../domain/entities/tueste.entity';
import { TuesteRepository } from '../../domain/repository/tueste.repository';


export class TuesteRepositoryImpl implements TuesteRepository {

    constructor(
        private readonly tuesteDataSource: TuesteDataSource
    ) { }

    createTueste(createTuesteDto: CreateTuesteDto, tx?: Prisma.TransactionClient): Promise<TuesteEntity> {
        return this.tuesteDataSource.createTueste(createTuesteDto, tx);
    }
    getTuesteById(id: string): Promise<TuesteEntity | null> {
        return this.tuesteDataSource.getTuesteById(id);
    }
    updateTueste(id: string, updateTuesteDto: UpdateTuesteDto): Promise<TuesteEntity> {
        return this.tuesteDataSource.updateTueste(id, updateTuesteDto);
    }
    actualizarTuestePendiente(id: string, datos: DatosTuestePendiente, tx?: Prisma.TransactionClient): Promise<TuesteEntity> {
        return this.tuesteDataSource.actualizarTuestePendiente(id, datos, tx);
    }
    tieneBalonGas(id_tueste: string): Promise<boolean> {
        return this.tuesteDataSource.tieneBalonGas(id_tueste);
    }
    deleteTueste(id: string, tx?: Prisma.TransactionClient): Promise<TuesteEntity> {
        return this.tuesteDataSource.deleteTueste(id, tx);
    }
    getTostadosByFecha(fecha: Date): Promise<TuesteEntity[]> {
        return this.tuesteDataSource.getTostadosByFecha(fecha);
    }
    getAllTuestes(): Promise<TuesteEntity[]> {
        return this.tuesteDataSource.getAllTuestes();
    }
    getTostadosByPedido(id_pedido: string, tx?: Prisma.TransactionClient): Promise<TuesteEntity[]> {
        return this.tuesteDataSource.getTostadosByPedido(id_pedido, tx);
    }
    completarTueste(id: string, completeTuesteDto: CompleteTuesteDto): Promise<TuesteEntity> {
        return this.tuesteDataSource.completarTueste(id, completeTuesteDto);
    }
    getTostadosByLoteTostado(id_lote_tostado: string): Promise<TuesteEntity[]> {
        return this.tuesteDataSource.getTostadosByLoteTostado(id_lote_tostado);
    }
    getTuestesCantByLote(id_lote: string): Promise<number> {
        return this.tuesteDataSource.getTuestesCantByLote(id_lote);
    }
    getTuestesByRango(desde: Date, hasta: Date): Promise<TuesteEntity[]> {
        return this.tuesteDataSource.getTuestesByRango(desde, hasta);
    }
    getTuestesOwnedByStore(incluirEliminados: boolean = false): Promise<TuesteEntity[]> {
        return this.tuesteDataSource.getTuestesOwnedByStore(incluirEliminados);
    }
    getTuestesByUserId(id_cliente: string, incluirEliminados: boolean = false): Promise<TuesteEntity[]> {
        return this.tuesteDataSource.getTuestesByUserId(id_cliente, incluirEliminados);
    }

}