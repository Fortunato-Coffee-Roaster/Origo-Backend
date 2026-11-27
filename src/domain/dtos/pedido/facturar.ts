// Body de PUT /pedido/:id/facturar. Todo es opcional:
// - numero_comprobante: número de la factura/boleta emitida.
// - fecha_facturacion: si no se envía, el use case usa la fecha actual.
export class FacturarPedidoDto {
    private constructor(
        public readonly numero_comprobante?: string,
        public readonly fecha_facturacion?: Date,
    ) { }

    static create(props: { [key: string]: any } = {}): [string?, FacturarPedidoDto?] {
        const { numero_comprobante, fecha_facturacion } = props;

        if (numero_comprobante !== undefined && numero_comprobante !== null && typeof numero_comprobante !== 'string')
            return ['numero_comprobante debe ser texto', undefined];

        let fecha: Date | undefined;
        if (fecha_facturacion !== undefined && fecha_facturacion !== null && fecha_facturacion !== '') {
            fecha = new Date(fecha_facturacion);
            if (isNaN(fecha.getTime())) return ['fecha_facturacion no es una fecha válida', undefined];
        }

        const comprobante = typeof numero_comprobante === 'string' && numero_comprobante.trim()
            ? numero_comprobante.trim()
            : undefined;

        return [undefined, new FacturarPedidoDto(comprobante, fecha)];
    }
}
