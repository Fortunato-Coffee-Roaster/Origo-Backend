import { Prisma } from "@prisma/client";
import { PedidoDatasource } from '../../domain/datasources/pedido.datasource';
import { CreatePedidoDto } from '../../domain/dtos/pedido/create';
import { UpdatePedidoDto } from '../../domain/dtos/pedido/update';
import { PedidoConLoteEntity, PedidoEntity } from '../../domain/entities/pedido.entity';
import { DatosFacturacionPedido, PedidoRepository } from '../../domain/repository/pedido.repository';


export default class PedidoRepositoryImpl implements PedidoRepository {

    constructor(
        private readonly pedidoDataSource: PedidoDatasource

    ) { }

    createPedido(dto: CreatePedidoDto): Promise<PedidoEntity> {
        return this.pedidoDataSource.createPedido(dto);
    }
    getPedidoById(id: string): Promise<PedidoEntity | null> {
        return this.pedidoDataSource.getPedidoById(id);
    }
    getAllPedidos(): Promise<PedidoEntity[]> {
        return this.pedidoDataSource.getAllPedidos();
    }
    getHistoricoPedidos(): Promise<PedidoEntity[]> {
        return this.pedidoDataSource.getHistoricoPedidos();
    }
    updatePedido(id: string, updatePedidoDto: UpdatePedidoDto, tx?: Prisma.TransactionClient): Promise<PedidoEntity> {
        return this.pedidoDataSource.updatePedido(id, updatePedidoDto, tx);
    }
    deletePedido(id: string): Promise<PedidoEntity> {
        return this.pedidoDataSource.deletePedido(id);
    }
    getPedidosByEstado(estado: string): Promise<PedidoEntity[]> {
        return this.pedidoDataSource.getPedidosByEstado(estado);
    }
    getPedidosByCliente(cliente_id: string): Promise<PedidoEntity[]> {
        return this.pedidoDataSource.getPedidosByCliente(cliente_id);
    }
    completarPedido(id_pedido: string, id_completado_por: string): Promise<PedidoEntity> {
        return this.pedidoDataSource.completarPedido(id_pedido, id_completado_por);
    }
    getPedidosOrdenTueste(): Promise<PedidoEntity[]> {
        return this.pedidoDataSource.getPedidosOrdenTueste();
    }
    GetPedidosOrdenTuesteByFecha(fecha: Date): Promise<PedidoEntity[]> {
        return this.pedidoDataSource.GetPedidosOrdenTuesteByFecha(fecha);
    }
    getPedidosByLote(id_lote: string): Promise<PedidoEntity[]> {
        return this.pedidoDataSource.getPedidosByLote(id_lote);
    }
    getLotesCreados(): Promise<string[]> {
        return this.pedidoDataSource.getLotesCreados();
    }
    getLotesTostadoCreados(): Promise<string[]> {
        return this.pedidoDataSource.getLotesTostadoCreados();
    }
    updateFacturacion(id_pedido: string, datos: Partial<DatosFacturacionPedido>): Promise<PedidoEntity> {
        return this.pedidoDataSource.updateFacturacion(id_pedido, datos);
    }
    async getPedidosConLote(): Promise<PedidoConLoteEntity[]> {
        return this.pedidoDataSource.getPedidosConLote();
    }

    async getPedidoConLote(id: string): Promise<PedidoConLoteEntity> {
        return this.pedidoDataSource.getPedidoConLote(id);
    }

    async getPedidosConLoteByEstadoYTipo(estado: string, tipo: string): Promise<PedidoConLoteEntity[]> {
        return this.pedidoDataSource.getPedidosConLoteByEstadoYTipo(estado, tipo);
    }

    async getPedidosByRango(desde: Date, hasta: Date): Promise<PedidoEntity[]> {
        return this.pedidoDataSource.getPedidosByRango(desde, hasta);
    }

    async getPedidosOwnedByStore(incluirEliminados: boolean = false): Promise<PedidoEntity[]> {
        return this.pedidoDataSource.getPedidosOwnedByStore(incluirEliminados);
    }
    async getPedidosByUserId(id_user: string, incluirEliminados: boolean = false): Promise<PedidoEntity[]> {
        return this.pedidoDataSource.getPedidosByUserId(id_user, incluirEliminados);
    }
}