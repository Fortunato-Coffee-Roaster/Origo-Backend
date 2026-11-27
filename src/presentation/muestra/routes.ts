import { OrigenDataSourceImpl } from "../../infrastructure/datasources/origen.datasource.impl";
import { OrigenRepositoryImpl } from "../../infrastructure/repositories/origen.repository.impl";
import { ProveedorDataSourceImpl } from "../../infrastructure/datasources/proveedor.datasource.impl";
import { ProveedorRepositoryImpl } from "../../infrastructure/repositories/proveedor.repository.impl";
import { InventarioMuestraDataSourceImpl } from './../../infrastructure/datasources/inventario-muestra.datasource.impl';
import { Router } from "express";
import { MuestraDataSourceImpl } from "../../infrastructure/datasources/muestra.datasource.impl";
import { MuestraRepositoryImpl } from "../../infrastructure/repositories/muestra.repository.impl";
import { MuestraController } from "./controller";
import { UserDataSourceImpl } from "../../infrastructure/datasources/user.datasource.impl";
import { UserRepositoryImpl } from "../../infrastructure/repositories/user.repository.impl";
import { authMiddleware } from "../../infrastructure/middlewares/auth.middleware";
import { HistorialRepositoryImpl } from "../../infrastructure/repositories/historial.repository.impl";
import { HistorialDataSourceImpl } from "../../infrastructure/datasources/historial.datasource.impl";
import { InventarioMuestraRepositoryImpl } from "../../infrastructure/repositories/inventario-muestra.repository.impl";
import { checkPermission } from "../../infrastructure/middlewares/permission.middleware";
import { AlmacenDataSourceImpl } from "../../infrastructure/datasources/almacen.datasource.impl";
import { AlmacenRepositoryImpl } from "../../infrastructure/repositories/almacen.repository.impl";
import { MovimientoAlmacenDataSourceImpl } from "../../infrastructure/datasources/movimiento-almacen.datasource.impl";
import { MovimientoAlmacenRepositoryImpl } from "../../infrastructure/repositories/movimiento-almacen.repository.impl";


export class MuestraRoutes {

    static get routes(): Router {
        const router = Router();

        const muestraDatasource = new MuestraDataSourceImpl();
        const muestraRepository = new MuestraRepositoryImpl(muestraDatasource);

        const userDatasource = new UserDataSourceImpl();
        const userRepository = new UserRepositoryImpl(userDatasource);

        const historialDatasource = new HistorialDataSourceImpl();
        const historialRepository = new HistorialRepositoryImpl(historialDatasource);

        const inventarioMuestraDatasource = new InventarioMuestraDataSourceImpl();
        const inventarioMuestraRepository = new InventarioMuestraRepositoryImpl(inventarioMuestraDatasource);

        const muestraController = new MuestraController(
            muestraRepository, userRepository, historialRepository, inventarioMuestraRepository,
            new OrigenRepositoryImpl(new OrigenDataSourceImpl()),
            new ProveedorRepositoryImpl(new ProveedorDataSourceImpl()),
            new AlmacenRepositoryImpl(new AlmacenDataSourceImpl()),
            new MovimientoAlmacenRepositoryImpl(new MovimientoAlmacenDataSourceImpl()),
        );


        router.post('/', authMiddleware, checkPermission('inventario.muestras.create'), muestraController.createMuestra);
        router.put('/:id', authMiddleware, checkPermission('inventario.muestras.update'), muestraController.updateMuestra);
        router.patch('/complete/:id', authMiddleware, checkPermission('inventario.muestras.complete'), muestraController.completeMuestra);
        router.delete('/:id', authMiddleware, checkPermission('inventario.muestras.delete'), muestraController.deleteMuestra);

        router.get('/owned-by-store', authMiddleware, checkPermission('inventario.muestras.read'), muestraController.getMuestrasOwnedByStore);
        router.get('/user/:id', authMiddleware, checkPermission('inventario.muestras.read'), muestraController.getMuestrasByUserId);
        router.get('/inventario', authMiddleware, checkPermission('inventario.muestras.read'), muestraController.getMuestrasConInventario);
        router.get('/inventario/:id', authMiddleware, checkPermission('inventario.muestras.read'), muestraController.getMuestraConInventarioById);
        router.get('/:id', authMiddleware, checkPermission('inventario.muestras.read'), muestraController.getMuestraById);
        router.get('/', authMiddleware, checkPermission('inventario.muestras.read'), muestraController.getAllMuestra);


        return router;

    }


}