import { EstadoFacturacion, PedidoEntity, estadoFacturacion } from "../../entities/pedido.entity";
import { PedidoRepository } from "../../repository/pedido.repository";

export interface GetPedidosByEstadoUseCase {
    execute(estado: string): Promise<(PedidoEntity & { estadoFacturacion: EstadoFacturacion })[]>;
}

export class GetPedidosByEstado implements GetPedidosByEstadoUseCase {
    constructor(
        private readonly pedidoRepository: PedidoRepository,
    ) { }

    // estadoFacturacion: ES_NUESTRO | NO_REQUIERE | PENDIENTE | FACTURADO (ver estadoFacturacion()).
    async execute(estado: string): Promise<(PedidoEntity & { estadoFacturacion: EstadoFacturacion })[]> {
        const pedidos = await this.pedidoRepository.getPedidosByEstado(estado);
        return pedidos.map(p => ({ ...p, estadoFacturacion: estadoFacturacion(p) }));
    }
}
