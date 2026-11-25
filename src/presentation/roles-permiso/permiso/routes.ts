import { Router } from "express";
import { PermisoController } from "./controller";
import { PermisoDataSourceImpl } from "../../../infrastructure/datasources/permiso.datasource.impl";
import { PermisoRepositoryImpl } from "../../../infrastructure/repositories/permiso.repository.impl";
import { authMiddleware } from "../../../infrastructure/middlewares/auth.middleware";
import { checkPermission } from "../../../infrastructure/middlewares/permission.middleware";

export class PermisoRoutes {
    static get routes() {
        const router = Router();

        const datasource = new PermisoDataSourceImpl();
        const repository = new PermisoRepositoryImpl(datasource);
        const controller = new PermisoController(repository);

        const configurar = [authMiddleware, checkPermission("usuarios.roles.config")];

        router.post("/", ...configurar, controller.createPermiso);
        router.get("/", ...configurar, controller.getAllPermisos);
        router.put("/:id", ...configurar, controller.updatePermiso);

        return router;
    }
}
