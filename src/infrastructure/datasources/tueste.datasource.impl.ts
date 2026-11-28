import { Prisma } from "@prisma/client";
import { DatosTuestePendiente, TuesteDataSource } from "../../domain/datasources/tueste.datasource";
import { TuesteEntity } from "../../domain/entities/tueste.entity";
import { CreateTuesteDto } from '../../domain/dtos/tueste/create';
import { prisma } from "../../data/postgres";
import { UpdateTuesteDto } from '../../domain/dtos/tueste/update';
import { CompleteTuesteDto } from '../../domain/dtos/tueste/complete';

export class TuesteDataSourceImpl implements TuesteDataSource {

  async createTueste(createTuesteDto: CreateTuesteDto, tx: Prisma.TransactionClient | typeof prisma = prisma): Promise<TuesteEntity> {
    const newTueste = await tx.tueste.create({
      data: { ...createTuesteDto }
    });
    return TuesteEntity.fromObject(newTueste);
  }
  async getTuesteById(id: string): Promise<TuesteEntity | null> {
    const tueste = await prisma.tueste.findFirst({
      where: {
        id_tueste: id,
        eliminado: false
      }
    });
    if (!tueste) return null;
    return TuesteEntity.fromObject(tueste);
  }
  async updateTueste(id: string, updateTuesteDto: UpdateTuesteDto): Promise<TuesteEntity> {
    const tueste = this.getTuesteById(id);
    const updatedTueste = await prisma.tueste.update({
      where: { id_tueste: id },
      data: updateTuesteDto.values
    });
    return TuesteEntity.fromObject(updatedTueste);
  }
  async completarTueste(id: string, completeTuesteDto: CompleteTuesteDto): Promise<TuesteEntity> {
    const tueste = await this.getTuesteById(id);

    const tuesteCompletado = await prisma.tueste.update({
      where: { id_tueste: id },
      data: completeTuesteDto.values
    });
    return TuesteEntity.fromObject(tuesteCompletado);
  }
  async actualizarTuestePendiente(id: string, datos: DatosTuestePendiente, tx: Prisma.TransactionClient | typeof prisma = prisma): Promise<TuesteEntity> {
    const tueste = await tx.tueste.update({
      where: { id_tueste: id },
      data: datos,
    });
    return TuesteEntity.fromObject(tueste);
  }

  // Un balón de gas registrado al inicio o al final del tueste.
  async tieneBalonGas(id_tueste: string): Promise<boolean> {
    const total = await prisma.balonGas.count({
      where: { OR: [{ id_tueste_inicio: id_tueste }, { id_tueste_fin: id_tueste }] },
    });
    return total > 0;
  }

  async deleteTueste(id: string, tx: Prisma.TransactionClient | typeof prisma = prisma): Promise<TuesteEntity> {
    const tueste = this.getTuesteById(id);
    const tuesteEliminado = await tx.tueste.delete({
      where: { id_tueste: id }
    });
    return TuesteEntity.fromObject(tuesteEliminado);
  }
  async getTostadosByFecha(fecha: Date): Promise<TuesteEntity[]> {
    const tuestes = await prisma.tueste.findMany({
      where: {
        fecha_tueste: fecha,
        eliminado: false
      }
    });
    return tuestes.map(TuesteEntity.fromObject);
  }
  async getAllTuestes(): Promise<TuesteEntity[]> {
    const tuestes = await prisma.tueste.findMany({
      where: {
        eliminado: false,
        estado_tueste: { not: 'Pendiente' }
      }
    });
    return tuestes.map(TuesteEntity.fromObject);
  }
  async getTostadosByPedido(id_pedido: string, tx: Prisma.TransactionClient | typeof prisma = prisma): Promise<TuesteEntity[]> {
    const tuestes = await tx.tueste.findMany({
      where: {
        id_pedido: id_pedido,
        eliminado: false
      }
    });
    return tuestes.map(TuesteEntity.fromObject);
  }

  async getTostadosByLoteTostado(id_lote_tostado: string): Promise<TuesteEntity[]> {
    const tuestes = await prisma.tueste.findMany({
      where: {
        id_lote_tostado: id_lote_tostado,
        eliminado: false
      }
    });
    return tuestes.map(TuesteEntity.fromObject);
  }

  async getTuestesCantByLote(id_lote: string): Promise<number> {
    const tuestesCount = await prisma.tueste.count({
      where: {
        id_lote: id_lote,
        eliminado: false
      }
    });
    return tuestesCount;
  }

  async getTuestesByRango(desde: Date, hasta: Date): Promise<TuesteEntity[]> {
    const inicio = new Date(desde);
    inicio.setHours(0, 0, 0, 0);

    const fin = new Date(hasta);
    fin.setHours(23, 59, 59, 999);

    const tuestes = await prisma.tueste.findMany({
      where: {
        eliminado: false,
        estado_tueste: { not: 'Pendiente' },
        fecha_tueste: {
          gte: inicio,
          lte: fin,
        }
      }
    });

    return tuestes.map(TuesteEntity.fromObject);
  }

  async getTuestesOwnedByStore(incluirEliminados: boolean = false): Promise<TuesteEntity[]> {
    const tuestes = await prisma.tueste.findMany({
      where: {
        owned_by_store: true,
        ...(incluirEliminados ? {} : { eliminado: false })
      }
    });
    return tuestes.map(TuesteEntity.fromObject);
  }

  async getTuestesByUserId(id_cliente: string, incluirEliminados: boolean = false): Promise<TuesteEntity[]> {
    const tuestes = await prisma.tueste.findMany({
      where: {
        id_cliente,
        owned_by_store: false,
        ...(incluirEliminados ? {} : { eliminado: false })
      }
    });
    return tuestes.map(TuesteEntity.fromObject);
  }
}