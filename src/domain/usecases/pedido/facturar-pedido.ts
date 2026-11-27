import { FacturarPedidoDto } from "../../dtos/pedido/facturar";
import { PedidoEntity } from "../../entities/pedido.entity";
import { PedidoRepository } from "../../repository/pedido.repository";
import { CreateHistorialDto } from "../../dtos/historial/create";
import { HistorialAccion } from "../../../enums/historial-accion.enum";
import { HistorialEntidad } from "../../../enums/historial-entidad.enum";
import { HistorialRepository } from "../../repository/historial.repository";

export interface FacturarPedidoUseCase {
    execute(id_pedido: string, dto: FacturarPedidoDto, id_user: string): Promise<PedidoEntity>;
}

// Marca un pedido como facturado. Solo pedidos de cliente, Completados, que
// requieran factura y que aún no estén facturados.
export class FacturarPedido implements FacturarPedidoUseCase {
    constructor(
        private readonly pedidoRepository: PedidoRepository,
        private readonly historialRepository: HistorialRepository,
    ) { }

    async execute(id_pedido: string, dto: FacturarPedidoDto, id_user: string): Promise<PedidoEntity> {
        const pedido = await this.pedidoRepository.getPedidoById(id_pedido);
        if (!pedido) throw new Error('Pedido no encontrado');
        if (pedido.owned_by_store) throw new Error('Un pedido de la tienda no se factura');
        if (pedido.estado_pedido !== 'Completado') throw new Error('Solo se puede facturar un pedido completado');
        if (!pedido.requiere_factura) throw new Error('El pedido no requiere factura');
        if (pedido.facturado) throw new Error('El pedido ya está facturado');

        const actualizado = await this.pedidoRepository.updateFacturacion(id_pedido, {
            facturado: true,
            fecha_facturacion: dto.fecha_facturacion ?? new Date(),
            numero_comprobante: dto.numero_comprobante ?? null,
            facturado_por_id: id_user,
        });

        const [histError, historialDto] = CreateHistorialDto.create({
            entidad: HistorialEntidad.PEDIDO,
            id_entidad: id_pedido,
            id_pedido,
            id_user,
            accion: HistorialAccion.UPDATE,
            comentario: `Pedido facturado${dto.numero_comprobante ? ' — comprobante ' + dto.numero_comprobante : ''}`,
            objeto_antes: pedido,
            objeto_despues: actualizado,
        });
        if (histError || !historialDto) throw new Error(histError ?? 'No se pudo construir el historial');
        await this.historialRepository.createHistorial(historialDto);

        return actualizado;
    }
}
