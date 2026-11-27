import { ESTADOS_FACTURACION, EstadoFacturacion, PedidoEntity, estadoFacturacion } from "../../entities/pedido.entity";
import { PedidoRepository } from "../../repository/pedido.repository";

export type PedidoConEstadoFacturacion = PedidoEntity & { estadoFacturacion: EstadoFacturacion };

export interface GetPedidos {
    execute(facturacion?: string): Promise<PedidoConEstadoFacturacion[]>;
}

// facturacion (opcional): es_nuestro | no_requiere | pendiente | facturado.
export class GetAllPedidos implements GetPedidos {
    constructor(
        private readonly pedidoRepository: PedidoRepository
    ){}

    async execute(facturacion?: string): Promise<PedidoConEstadoFacturacion[]> {
        let filtro: EstadoFacturacion | undefined;
        if (facturacion !== undefined && facturacion !== '') {
            filtro = String(facturacion).toUpperCase() as EstadoFacturacion;
            if (!ESTADOS_FACTURACION.includes(filtro)) {
                throw new Error(`facturacion inválida. Valores permitidos: ${ESTADOS_FACTURACION.map(e => e.toLowerCase()).join(', ')}`);
            }
        }

        const pedidos = await this.pedidoRepository.getAllPedidos();
        const conEstado = pedidos.map(p => ({ ...p, estadoFacturacion: estadoFacturacion(p) }));
        return filtro ? conEstado.filter(p => p.estadoFacturacion === filtro) : conEstado;
    }
}
