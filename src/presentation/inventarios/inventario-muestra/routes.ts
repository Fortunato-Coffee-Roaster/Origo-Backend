import { Router } from "express";
import { InventarioMuestraController } from "./controller";

import { InventarioMuestraDataSourceImpl } from "../../../infrastructure/datasources/inventario-muestra.datasource.impl";
import { InventarioMuestraRepositoryImpl } from "../../../infrastructure/repositories/inventario-muestra.repository.impl";
import { authMiddleware } from "../../../infrastructure/middlewares/auth.middleware";
import { checkPermission } from "../../../infrastructure/middlewares/permission.middleware";

export class InventarioMuestraRoutes {

  static get routes(): Router {
    const router = Router();

    // Infra
    const inventarioDatasource = new InventarioMuestraDataSourceImpl();
    const inventarioRepository =
      new InventarioMuestraRepositoryImpl(inventarioDatasource);

    // Controller
    const controller = new InventarioMuestraController(inventarioRepository);

    // Routes
    router.post("/", authMiddleware, checkPermission("inventario.muestras.create"), controller.createInventario);
    router.get("/almacen/:id_almacen", authMiddleware, checkPermission("inventario.muestras.read"), controller.getByAlmacen);
    router.get("/muestra/:id_muestra/almacen/:id_almacen", authMiddleware, checkPermission("inventario.muestras.read"), controller.getByMuestraAndAlmacen);
    router.put("/:id_inventario", authMiddleware, checkPermission("inventario.muestras.update"), controller.updateInventario);

    return router;
  }
}
