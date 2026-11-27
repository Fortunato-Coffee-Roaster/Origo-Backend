import { PedidoEntity } from "../../entities/pedido.entity";
import { PedidoRepository } from "../../repository/pedido.repository";
import { CreateHistorialDto } from "../../dtos/historial/create";
import { HistorialAccion } from "../../../enums/historial-accion.enum";
import { HistorialEntidad } from "../../../enums/historial-entidad.enum";
import { HistorialRepository } from "../../repository/historial.repository";

export interface SetRequiereFacturaUseCase {
    execute(id_pedido: string, requiere_factura: boolean, id_user: string): Promise<PedidoEntity>;
}

// Cambia si el cliente pidió factura. Se permite en cualquier estado (también
// Completado) mientras el pedido no esté facturado. Nunca en pedidos de la tienda.
export class SetRequiereFactura implements SetRequiereFacturaUseCase {
    constructor(
        private readonly pedidoRepository: PedidoRepository,
        private readonly historialRepository: HistorialRepository,
    ) { }

    async execute(id_pedido: string, requiere_factura: boolean, id_user: string): Promise<PedidoEntity> {
        const pedido = await this.pedidoRepository.getPedidoById(id_pedido);
        if (!pedido) throw new Error('Pedido no encontrado');
        if (pedido.owned_by_store) throw new Error('Un pedido de la tienda no se factura');
        if (pedido.facturado) throw new Error('El pedido ya está facturado: desfactúralo antes de cambiar requiere_factura');

        const actualizado = await this.pedidoRepository.updateFacturacion(id_pedido, { requiere_factura });

        const [histError, historialDto] = CreateHistorialDto.create({
            entidad: HistorialEntidad.PEDIDO,
            id_entidad: id_pedido,
            id_pedido,
            id_user,
            accion: HistorialAccion.UPDATE,
            comentario: requiere_factura ? 'El pedido requiere factura' : 'El pedido no requiere factura',
            objeto_antes: pedido,
            objeto_despues: actualizado,
        });
        if (histError || !historialDto) throw new Error(histError ?? 'No se pudo construir el historial');
        await this.historialRepository.createHistorial(historialDto);

        return actualizado;
    }
}
