import { Prisma } from "@prisma/client";
import { CreateInventarioInsumoDto } from '../dtos/inventarios/inventario-insumo/create';
import { UpdateInventarioInsumoDto } from '../dtos/inventarios/inventario-insumo/update';
import { InventarioInsumoEntity } from '../entities/inventario-insumo.entity';

export abstract class InventarioInsumoRepository {
  abstract createInventario(dto: CreateInventarioInsumoDto): Promise<InventarioInsumoEntity>;
  abstract updateInventario(id_inventario: string, dto: UpdateInventarioInsumoDto, tx?: Prisma.TransactionClient): Promise<InventarioInsumoEntity>;
  abstract getByInsumoAndAlmacen(id_insumo: string, id_almacen: string): Promise<InventarioInsumoEntity | null>;
  abstract getByAlmacen(id_almacen: string): Promise<InventarioInsumoEntity[]>;
  abstract getAllInventarios():Promise<InventarioInsumoEntity[]>;
  abstract getInventariosByInsumo(id_insumo: string): Promise<InventarioInsumoEntity[]>;


}
