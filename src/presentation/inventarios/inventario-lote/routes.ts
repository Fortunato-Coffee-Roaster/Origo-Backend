import { Router } from "express";
import { InventarioLoteController } from "./controller";

import { InventarioLoteDataSourceImpl } from "../../../infrastructure/datasources/inventario-lote.datasource.impl";
import { InventarioLoteRepositoryImpl } from "../../../infrastructure/repositories/inventario-lote.repository.impl";
import { authMiddleware } from "../../../infrastructure/middlewares/auth.middleware";
import { checkPermission } from "../../../infrastructure/middlewares/permission.middleware";

export class InventarioLoteRoutes {

  static get routes(): Router {
    const router = Router();

    // Infra
    const inventarioDatasource = new InventarioLoteDataSourceImpl();
    const inventarioRepository = new InventarioLoteRepositoryImpl(inventarioDatasource);

    // Controller
    const controller = new InventarioLoteController(inventarioRepository);

    // Permisos
    const leer = [authMiddleware, checkPermission("inventario.stock.read")];
    const crear = [authMiddleware, checkPermission("inventario.stock.create")];
    const editar = [authMiddleware, checkPermission("inventario.stock.update")];

    // ---- Routes ----
    router.post("/", ...crear, controller.createInventario);
    router.get("/almacen/:id_almacen", ...leer, controller.getByAlmacen);
    router.get("/lote/:id_lote/almacen/:id_almacen", ...leer, controller.getByLoteAndAlmacen);
    router.get("/lote/:id_lote", ...leer, controller.getByLote);
    router.put("/:id_inventario", ...editar, controller.updateInventario);

    return router;
  }
}
