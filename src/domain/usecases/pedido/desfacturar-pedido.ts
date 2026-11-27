import { PedidoEntity } from "../../entities/pedido.entity";
import { PedidoRepository } from "../../repository/pedido.repository";
import { CreateHistorialDto } from "../../dtos/historial/create";
import { HistorialAccion } from "../../../enums/historial-accion.enum";
import { HistorialEntidad } from "../../../enums/historial-entidad.enum";
import { HistorialRepository } from "../../repository/historial.repository";

export interface DesfacturarPedidoUseCase {
    execute(id_pedido: string, id_user: string): Promise<PedidoEntity>;
}

// Deshace la facturación de un pedido (p. ej. se marcó por error) y limpia
// fecha, comprobante y quién facturó. requiere_factura no cambia.
export class DesfacturarPedido implements DesfacturarPedidoUseCase {
    constructor(
        private readonly pedidoRepository: PedidoRepository,
        private readonly historialRepository: HistorialRepository,
    ) { }

    async execute(id_pedido: string, id_user: string): Promise<PedidoEntity> {
        const pedido = await this.pedidoRepository.getPedidoById(id_pedido);
        if (!pedido) throw new Error('Pedido no encontrado');
        if (!pedido.facturado) throw new Error('El pedido no está facturado');

        const actualizado = await this.pedidoRepository.updateFacturacion(id_pedido, {
            facturado: false,
            fecha_facturacion: null,
            numero_comprobante: null,
            facturado_por_id: null,
        });

        const [histError, historialDto] = CreateHistorialDto.create({
            entidad: HistorialEntidad.PEDIDO,
            id_entidad: id_pedido,
            id_pedido,
            id_user,
            accion: HistorialAccion.UPDATE,
            comentario: 'Facturación deshecha',
            objeto_antes: pedido,
            objeto_despues: actualizado,
        });
        if (histError || !historialDto) throw new Error(histError ?? 'No se pudo construir el historial');
        await this.historialRepository.createHistorial(historialDto);

        return actualizado;
    }
}
