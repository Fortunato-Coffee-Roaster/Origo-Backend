import { Prisma } from "@prisma/client";
import { CreatePedidoDto } from "../dtos/pedido/create";
import { UpdatePedidoDto } from "../dtos/pedido/update";
import { PedidoConLoteEntity, PedidoEntity } from "../entities/pedido.entity";

// Campos de facturación que se pueden escribir con updateFacturacion().
export interface DatosFacturacionPedido {
    requiere_factura: boolean;
    facturado: boolean;
    fecha_facturacion: Date | null;
    numero_comprobante: string | null;
    facturado_por_id: string | null;
}

export abstract class PedidoRepository {
    abstract createPedido(createPedidoDto: CreatePedidoDto): Promise<PedidoEntity>;
    abstract getPedidoById(id: string): Promise<PedidoEntity | null>;
    abstract updatePedido(id: string, updatePedidoDto: UpdatePedidoDto, tx?: Prisma.TransactionClient): Promise<PedidoEntity>;
    abstract deletePedido(id: string): Promise<PedidoEntity>;
    abstract getPedidosByEstado(estado: string): Promise<PedidoEntity[]>;
    abstract getPedidosByCliente(cliente_id: string): Promise<PedidoEntity[]>;
    abstract getAllPedidos(): Promise<PedidoEntity[]>;
    abstract getHistoricoPedidos(): Promise<PedidoEntity[]>;
    abstract completarPedido(id_pedido: string, id_completado_por: string): Promise<PedidoEntity>;
    abstract getPedidosOrdenTueste(): Promise<PedidoEntity[]>;
    abstract GetPedidosOrdenTuesteByFecha(fecha: Date): Promise<PedidoEntity[]>;
    abstract getPedidosByLote(id_lote: string): Promise<PedidoEntity[]>;
    abstract getLotesCreados(): Promise<string[]>;
    abstract getLotesTostadoCreados(): Promise<string[]>;
    abstract updateFacturacion(id_pedido: string, datos: Partial<DatosFacturacionPedido>): Promise<PedidoEntity>;
    abstract getPedidosByRango(desde: Date, hasta: Date): Promise<PedidoEntity[]>
    abstract getPedidosConLote(): Promise<PedidoConLoteEntity[]>;
    abstract getPedidoConLote(id: string): Promise<PedidoConLoteEntity>;
    abstract getPedidosConLoteByEstadoYTipo(estado: string, tipo: string): Promise<PedidoConLoteEntity[]>;
    abstract getPedidosOwnedByStore(incluirEliminados?: boolean): Promise<PedidoEntity[]>;
    abstract getPedidosByUserId(id_user: string, incluirEliminados?: boolean): Promise<PedidoEntity[]>;

}