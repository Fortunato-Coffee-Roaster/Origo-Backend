import { UpdatePedidoDto } from "../../dtos/pedido/update";
import { PedidoEntity } from "../../entities/pedido.entity";
import { LoteRepository } from "../../repository/lote.repository";
import { PedidoRepository } from "../../repository/pedido.repository";
import { TuesteRepository } from "../../repository/tueste.repository";
import { UserRepository } from "../../repository/user.repository";
import { CreateTuesteDto } from "../../dtos/tueste/create";
import { AnalisisRepository } from "../../repository/analisis.repository";
import { AnalisisFisicoRepository } from "../../repository/analisisFisico.repository";
import { AnalisisFisicoEntity } from "../../entities/analisisFisico.entity";
import { LoteTostadoRepository } from "../../repository/loteTostado.repository";
import { InventarioLoteRepository } from '../../repository/inventario-lote.repository';
import { InventarioLoteTostadoRepository } from "../../repository/inventario-lote-tostado.repository";
import { PedidoBolsaRepository } from "../../repository/pedido-bolsa.repository";
import { PedidoItemRepository } from "../../repository/pedido-item.repository";
import { InventarioGenericoRepository } from "../../repository/inventario-generico.repository";
import { HistorialRepository } from "../../repository/historial.repository";
import { CreateHistorialDto } from "../../dtos/historial/create";
import { HistorialAccion } from "../../../enums/historial-accion.enum";
import { HistorialEntidad } from "../../../enums/historial-entidad.enum";
import { TuesteEntity } from "../../entities/tueste.entity";
import { DatosTuestePendiente } from "../../datasources/tueste.datasource";
import { prisma } from "../../../data/postgres";

export interface UpdatePedidoUseCase {
  execute(id_pedido: string, updateDto: UpdatePedidoDto, id_user?: string): Promise<PedidoEntity>;
}

export class UpdatePedido implements UpdatePedidoUseCase {
  constructor(
    private readonly pedidoRepository: PedidoRepository,
    private readonly loteRepository: LoteRepository,
    private readonly loteTostadoRepository: LoteTostadoRepository,
    private readonly tuesteRepository: TuesteRepository,
    private readonly userRepository: UserRepository,
    private readonly analisisRepository: AnalisisRepository,
    private readonly analisisFisicoRepository: AnalisisFisicoRepository,
    private readonly inventarioLoteRepository: InventarioLoteRepository,
    private readonly inventarioLoteTostadoRepository: InventarioLoteTostadoRepository,
    private readonly pedidoBolsaRepository: PedidoBolsaRepository,
    private readonly pedidoItemRepository: PedidoItemRepository,
    private readonly inventarioGenericoRepository: InventarioGenericoRepository,
    private readonly historialRepository: HistorialRepository,

  ) { }


  async execute(id_pedido: string, updateDto: UpdatePedidoDto, id_user?: string): Promise<PedidoEntity> {
    const pedido = await this.pedidoRepository.getPedidoById(id_pedido);
    if (!pedido || pedido.eliminado) throw new Error('El pedido no existe o fue eliminado');
    if (pedido.estado_pedido === 'Completado') throw new Error('No se puede modificar un pedido completado');

    if (updateDto.requiere_factura !== undefined) {
      if (pedido.owned_by_store && updateDto.requiere_factura) throw new Error('Un pedido de la tienda no se factura');
      if (pedido.facturado) throw new Error('El pedido ya está facturado: desfactúralo antes de cambiar requiere_factura');
    }


    if (pedido.tipo_pedido === 'Venta Verde') {

      return this.actualizarVentaVerde(pedido, updateDto);
    }

    if (pedido.tipo_pedido === 'Tostado Verde') {

      return this.actualizarTostadoVerde(pedido, updateDto);
    }

    if (pedido.tipo_pedido === 'Orden Tueste') {
      return this.editarOrdenTueste(pedido, updateDto, id_user);
    }

    if (pedido.tipo_pedido === 'Maquila') {
      return this.editarMaquila(pedido, updateDto);
    }

    if (pedido.tipo_pedido === 'OrdenDespacho') {
      return this.editarOrdenDespacho(pedido, updateDto);
    }

    throw new Error('Tipo de pedido inválido');
  }

  private async actualizarVentaVerde(pedido: PedidoEntity, dto: UpdatePedidoDto): Promise<PedidoEntity> {
    const idAlmacen = dto.id_almacen ?? pedido.id_almacen;
    if (!idAlmacen) throw new Error('El pedido no tiene almacén');

    const idLote = dto.id_lote ?? pedido.id_lote;
    if (!idLote) throw new Error('El pedido no tiene lote');

    const inventario = await this.inventarioLoteRepository.getByLoteAndAlmacen(idLote, idAlmacen);
    if (!inventario) throw new Error('Inventario del lote no encontrado');

    const nuevaCantidad = dto.cantidad ?? pedido.cantidad;

    if (inventario.cantidad_g < nuevaCantidad) {
      throw new Error('No hay suficiente cantidad disponible en el lote original');
    }

    const pedidoActualizado = await this.pedidoRepository.updatePedido(pedido.id_pedido, dto);
    return PedidoEntity.fromObject(pedidoActualizado!);
  }

  private async actualizarTostadoVerde(pedido: PedidoEntity, dto: UpdatePedidoDto): Promise<PedidoEntity> {
    const idAlmacen = dto.id_almacen ?? pedido.id_almacen;
    if (!idAlmacen) throw new Error('El pedido no tiene almacén');

    const idLote = dto.id_lote ?? pedido.id_lote;
    if (!idLote) throw new Error('El pedido no tiene lote');

    const inventario = await this.inventarioLoteRepository.getByLoteAndAlmacen(idLote, idAlmacen);
    if (!inventario) throw new Error('Inventario del lote no encontrado');

    const nuevaCantidad = dto.cantidad ?? pedido.cantidad;
    const cantidadVerdeNecesaria = Math.ceil(nuevaCantidad * 1.1765);

    if (inventario.cantidad_g < cantidadVerdeNecesaria) {
      throw new Error('No hay suficiente cantidad verde disponible en el lote original');
    }

    const pedidoActualizado = await this.pedidoRepository.updatePedido(pedido.id_pedido, dto);
    return PedidoEntity.fromObject(pedidoActualizado!);
  }

  // Edita una orden de tueste sin borrar y recrear sus tuestes (#21):
  // - Los batches completados no se tocan: no se pueden quitar ni cambiar de peso,
  //   y si hay alguno no se puede cambiar el lote.
  // - Los pendientes que siguen se actualizan (peso, fecha, tostadora, cliente y,
  //   si cambia el lote, lote + densidad/humedad); conservan su id_tueste.
  // - Los batches que faltan se crean con el num_batch siguiente; los pendientes
  //   que sobran se borran (salvo que tengan un balón de gas registrado).
  // - Si llega pesos_g, la cantidad del pedido debe ser la suma de los pesos.
  // Todo (pedido, tuestes e historial) en una transacción.
  async editarOrdenTueste(pedido: PedidoEntity, dto: UpdatePedidoDto, id_user?: string): Promise<PedidoEntity> {
    const idLote = dto.id_lote ?? pedido.id_lote;
    if (!idLote) throw new Error('Lote original no encontrado');

    const lote = await this.loteRepository.getLoteById(idLote);
    if (!lote) throw new Error('Lote original no encontrado');

    const idAlmacen = dto.id_almacen ?? pedido.id_almacen;
    if (!idAlmacen) throw new Error('El pedido no tiene almacén');

    const inventario = await this.inventarioLoteRepository.getByLoteAndAlmacen(idLote, idAlmacen);
    if (!inventario) throw new Error('Inventario del lote no encontrado');

    const nuevaCantidad = dto.cantidad ?? pedido.cantidad;

    if (dto.pesos_g) {
      if (dto.pesos_g.length === 0) throw new Error('Los pesos son requeridos');
      const suma = dto.pesos_g.reduce((total, peso) => total + peso, 0);
      if (Math.abs(suma - nuevaCantidad) > 0.001) {
        throw new Error(`La cantidad (${nuevaCantidad} g) no coincide con la suma de los batches (${suma} g)`);
      }
    }

    if (inventario.cantidad_g < nuevaCantidad) {
      throw new Error('No hay suficiente café verde disponible en el lote original');
    }

    const tuestes = (await this.tuesteRepository.getTostadosByPedido(pedido.id_pedido))
      .sort((a, b) => a.num_batch - b.num_batch);
    const completados = tuestes.filter(t => t.estado_tueste === 'Completado');

    const cambiaLote = idLote !== pedido.id_lote;
    if (cambiaLote && completados.length > 0) {
      throw new Error('No se puede cambiar el lote: la orden tiene batches completados');
    }

    // Pesos objetivo: los enviados o, si no llegan, los actuales.
    let pesos: number[] = dto.pesos_g ?? tuestes.map(t => t.peso_entrada_g);
    if (pesos.length === 0) pesos = pedido.pesos_g ?? [];
    if (pesos.length === 0) throw new Error('Los pesos son requeridos');

    // Densidad y humedad del análisis físico del lote (0 si no tiene físico).
    let analisisFisico: AnalisisFisicoEntity | null = null;
    if (lote.id_analisis) {
      const analisis = await this.analisisRepository.getAnalisisById(lote.id_analisis);
      if (analisis?.analisisFisico_id) {
        analisisFisico = await this.analisisFisicoRepository.getAnalisisFisicoById(analisis.analisisFisico_id);
      }
    }
    const densidad = analisisFisico?.densidad ?? 0;
    const humedad = analisisFisico?.humedad ?? 0;

    // --- Plan: validar todo antes de escribir ---
    const actualizar: { tueste: TuesteEntity; datos: DatosTuestePendiente }[] = [];
    const quitar: TuesteEntity[] = [];
    for (let i = 0; i < tuestes.length; i++) {
      const tueste = tuestes[i];
      const completado = tueste.estado_tueste === 'Completado';

      if (i >= pesos.length) {
        if (completado) throw new Error(`No se puede quitar el batch ${tueste.num_batch}: ya está completado`);
        if (await this.tuesteRepository.tieneBalonGas(tueste.id_tueste)) {
          throw new Error(`No se puede quitar el batch ${tueste.num_batch}: tiene un balón de gas registrado`);
        }
        quitar.push(tueste);
        continue;
      }

      if (completado) {
        if (pesos[i] !== tueste.peso_entrada_g) {
          throw new Error(`No se puede cambiar el peso del batch ${tueste.num_batch}: ya está completado`);
        }
        continue;
      }

      const datos: DatosTuestePendiente = {};
      if (pesos[i] !== tueste.peso_entrada_g) datos.peso_entrada_g = pesos[i];
      if (dto.fecha_tueste) datos.fecha_tueste = dto.fecha_tueste;
      if (dto.tostadora) datos.tostadora = dto.tostadora;
      if (dto.id_user) datos.id_cliente = dto.id_user;
      if (cambiaLote) Object.assign(datos, { id_lote: idLote, densidad, humedad });
      if (Object.keys(datos).length > 0) actualizar.push({ tueste, datos });
    }

    const ultimoBatch = tuestes.reduce((max, t) => Math.max(max, t.num_batch), 0);
    const crear: CreateTuesteDto[] = [];
    for (let i = tuestes.length; i < pesos.length; i++) {
      const [error, createTuesteDto] = CreateTuesteDto.create({
        id_lote: idLote,
        num_batch: ultimoBatch + (i - tuestes.length) + 1,
        fecha_tueste: dto.fecha_tueste ?? pedido.fecha_tueste,
        tostadora: dto.tostadora ?? pedido.tostadora,
        id_cliente: dto.id_user ?? pedido.id_user,
        owned_by_store: pedido.owned_by_store,
        densidad,
        humedad,
        peso_entrada_g: pesos[i],
        id_pedido: pedido.id_pedido,
      });
      if (error || !createTuesteDto) throw new Error(error ?? 'Error al crear DTO de tueste');
      crear.push(createTuesteDto);
    }

    const cambios: string[] = [];
    if (pesos.length !== tuestes.length) cambios.push(`Batches: ${tuestes.length} → ${pesos.length}`);
    if (quitar.length) cambios.push(`eliminados ${quitar.map(t => t.num_batch).join(', ')}`);
    if (crear.length) cambios.push(`agregados ${crear.map(c => c.num_batch).join(', ')}`);
    if (actualizar.length) cambios.push(`modificados ${actualizar.map(a => a.tueste.num_batch).join(', ')}`);

    // --- Escritura: todo o nada ---
    return prisma.$transaction(async (tx) => {
      const pedidoActualizado = await this.pedidoRepository.updatePedido(pedido.id_pedido, dto, tx);

      for (const { tueste, datos } of actualizar) {
        await this.tuesteRepository.actualizarTuestePendiente(tueste.id_tueste, datos, tx);
      }
      for (const tueste of quitar) {
        await this.tuesteRepository.deleteTueste(tueste.id_tueste, tx);
      }
      for (const createTuesteDto of crear) {
        await this.tuesteRepository.createTueste(createTuesteDto, tx);
      }

      if (id_user) {
        const [histError, histDto] = CreateHistorialDto.create({
          entidad: HistorialEntidad.PEDIDO,
          accion: HistorialAccion.UPDATE,
          id_entidad: pedido.id_pedido,
          id_pedido: pedido.id_pedido,
          id_user,
          comentario: cambios.length ? `Orden de tueste editada. ${cambios.join('; ')}` : 'Orden de tueste editada',
          objeto_antes: pedido,
          objeto_despues: pedidoActualizado,
        });
        if (histError || !histDto) throw new Error(histError ?? 'No se pudo construir el historial');
        await this.historialRepository.createHistorial(histDto, tx);
      }

      return PedidoEntity.fromObject(pedidoActualizado!);
    });
  }

  async editarMaquila(pedido: PedidoEntity, dto: UpdatePedidoDto): Promise<PedidoEntity> {

    // 1. Validar lote tostado (puede venir uno nuevo en el DTO o usar el actual)
    const idLoteTostado = pedido.id_lote_tostado;
    if (!idLoteTostado) throw new Error('El pedido de maquila no tiene lote tostado de origen');

    const loteTostado = await this.loteTostadoRepository.getLoteTostadoById(idLoteTostado);
    if (!loteTostado || loteTostado.eliminado) throw new Error('Lote tostado no válido o eliminado');

    // 2. Validar cantidad
    const nuevaCantidad = dto.cantidad ?? pedido.cantidad;
    if (nuevaCantidad <= 0) throw new Error('La cantidad de bolsas debe ser mayor a 0');

    // 3. Leer PedidoBolsas actuales para calcular el stock real que se necesita
    const pedidoBolsas = await this.pedidoBolsaRepository.getByPedido(pedido.id_pedido);
    if (!pedidoBolsas || pedidoBolsas.length === 0)
      throw new Error('El pedido no tiene combinaciones de bolsas definidas');

    // 4. Validar que la nueva cantidad coincida con la suma de PedidoBolsas
    const totalUnidades = pedidoBolsas.reduce((acc, b) => acc + b.cantidad, 0);
    if (nuevaCantidad !== totalUnidades) {
      throw new Error(
        `La cantidad del pedido (${nuevaCantidad}) no coincide con la suma de bolsas definidas (${totalUnidades}). ` +
        `Edita primero las combinaciones de bolsas en /pedido-bolsa/pedido/${pedido.id_pedido}`
      );
    }

    // 5. Calcular total en gramos que se necesita del inventario
    const totalSolicitadoGr = pedidoBolsas.reduce(
      (acc, b) => acc + b.gramaje * b.cantidad, 0
    );

    // 6. Validar stock en el almacén (puede haber cambiado en el DTO)
    const idAlmacen = dto.id_almacen ?? pedido.id_almacen;
    if (!idAlmacen) throw new Error('El pedido no tiene almacén');

    const inventarioLoteTostado = await this.inventarioLoteTostadoRepository.getByLoteTostadoAndAlmacen(
      loteTostado.id_lote_tostado,
      idAlmacen
    );
    if (!inventarioLoteTostado)
      throw new Error('No se encontró inventario para el lote tostado en el almacén');
    if (inventarioLoteTostado.cantidad_g < totalSolicitadoGr) {
      throw new Error(
        `Stock insuficiente. Se necesitan ${totalSolicitadoGr}gr, ` +
        `solo hay ${inventarioLoteTostado.cantidad_g}gr disponibles`
      );
    }

    // 7. Actualizar pedido
    const pedidoActualizado = await this.pedidoRepository.updatePedido(pedido.id_pedido, dto);
    return PedidoEntity.fromObject(pedidoActualizado!);
  }


  async editarOrdenDespacho(pedido: PedidoEntity, dto: UpdatePedidoDto): Promise<PedidoEntity> {
    const idAlmacen = dto.id_almacen ?? pedido.id_almacen;
    if (!idAlmacen) throw new Error('El almacén es requerido para una Orden de Despacho');

    if (dto.id_almacen && dto.id_almacen !== pedido.id_almacen) {
      const items = await this.pedidoItemRepository.getByPedido(pedido.id_pedido);

      for (const item of items) {
        const disponible = await this.inventarioGenericoRepository.obtenerStockDisponible({
          entidad: item.entidad,
          id_entidad: item.id_entidad,
          id_almacen: idAlmacen,
          cantidad: item.cantidad,
        });
        if (disponible < item.cantidad) {
          throw new Error(`Stock insuficiente para ${item.entidad} ${item.id_entidad} en el nuevo almacén`);
        }
      }
    }

    const pedidoActualizado = await this.pedidoRepository.updatePedido(pedido.id_pedido, dto);
    return PedidoEntity.fromObject(pedidoActualizado!);
  }


}
