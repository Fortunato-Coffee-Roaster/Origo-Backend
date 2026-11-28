import { Router } from "express";
import { AnalisisDataSourceImpl } from "../../infrastructure/datasources/analisis.datasource.impl";
import { AnalisisRepositoryImpl } from "../../infrastructure/repositories/analisis.repository.impl";
import { AnalisisController } from "./controller";
import { authMiddleware } from "../../infrastructure/middlewares/auth.middleware";
import { checkPermission } from "../../infrastructure/middlewares/permission.middleware";

export class AnalisisRoutes{

    static get routes():Router{
        const router = Router();

        const datasource = new AnalisisDataSourceImpl();
        const analisisRepository = new AnalisisRepositoryImpl(datasource);
        const analisisController = new AnalisisController(analisisRepository);

        router.post('/', authMiddleware, checkPermission('analisis.create'), analisisController.createAnalisis);
        router.put('/:id', authMiddleware, checkPermission('analisis.update'), analisisController.updateAnalisis);
        router.get('/:id', authMiddleware, checkPermission('analisis.read'), analisisController.getAnalisisById);
        router.get('/lote/:id_lote', authMiddleware, checkPermission('analisis.read'), analisisController.getAnalisisByLoteId);
        router.get('/muestra/:id_muestra', authMiddleware, checkPermission('analisis.read'), analisisController.getAnalisisByMuestraId);
        router.get('/muestra/:id_muestra/historial', authMiddleware, checkPermission('analisis.read'), analisisController.getHistorialAnalisisMuestra);
        router.get('/', authMiddleware, checkPermission('analisis.read'), analisisController.getAllAnalisis);
        router.delete('/:id', authMiddleware, checkPermission('analisis.delete'), analisisController.deleteAnalisis);
       
        return router;
    }


}