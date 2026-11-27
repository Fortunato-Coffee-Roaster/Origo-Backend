import { AnalisisDefectosDataSourceImpl } from './../../infrastructure/datasources/analisisDefectos.datasource.impl';
import { AnalisisDefectosRespositoryImpl } from './../../infrastructure/repositories/analisisDefectos.repository.impl';
import { Router } from "express";
import { LoteDataSourceImpl } from "../../infrastructure/datasources/lote.datasource.impl";
import { LoteRepositoryImpl } from "../../infrastructure/repositories/lote.repository.impl";
import { AnalisisDataSourceImpl } from "../../infrastructure/datasources/analisis.datasource.impl";
import { AnalisisRepositoryImpl } from "../../infrastructure/repositories/analisis.repository.impl";
import { LoteAnalisisDataSourceImpl } from "../../infrastructure/datasources/lote-analisis.datasource.impl";
import { LoteAnalisisRepositoryImpl } from "../../infrastructure/repositories/lote-analisis.repository.impl";
import { MuestraDataSourceImpl } from "../../infrastructure/datasources/muestra.datasource.impl";
import { MuestraRepositoryImpl } from "../../infrastructure/repositories/muestra.repository.impl";
import { MuestraAnalisisDatasourceImpl } from "../../infrastructure/datasources/muestra-analisis.datasource.impl";
import { MuestraAnalisisRespositoryImpl } from "../../infrastructure/repositories/muestra-analisis.repository.impl";
import { AnalisisDefectosController } from './controller';
import { authMiddleware } from "../../infrastructure/middlewares/auth.middleware";
import { checkPermission } from "../../infrastructure/middlewares/permission.middleware";
import { HistorialDataSourceImpl } from "../../infrastructure/datasources/historial.datasource.impl";
import { HistorialRepositoryImpl } from "../../infrastructure/repositories/historial.repository.impl";

export class AnalisisDefectosRoutes {
    static get routes(): Router {
        const router = Router();

        const AnalisisDefectosDatasource = new AnalisisDefectosDataSourceImpl();
        const AnalisisDefectosRepository = new AnalisisDefectosRespositoryImpl(AnalisisDefectosDatasource);

        const LoteDataSource = new LoteDataSourceImpl();
        const LoteRepository = new LoteRepositoryImpl(LoteDataSource);

        const AnalisisDataSource = new AnalisisDataSourceImpl();
        const AnalisisRepository = new AnalisisRepositoryImpl(AnalisisDataSource);

        const LoteAnalisisDataSource = new LoteAnalisisDataSourceImpl();
        const LoteAnalisisRepository = new LoteAnalisisRepositoryImpl(LoteAnalisisDataSource);

        const MuestraDataSource = new MuestraDataSourceImpl();
        const MuestraRepository = new MuestraRepositoryImpl(MuestraDataSource);

        const MuestraAnalisisDataSource = new MuestraAnalisisDatasourceImpl();
        const MuestraAnalisisRepository = new MuestraAnalisisRespositoryImpl(MuestraAnalisisDataSource);

        const analisisDefectosController = new AnalisisDefectosController(
            AnalisisDefectosRepository,
            LoteRepository,
            MuestraRepository,
            AnalisisRepository,
            LoteAnalisisRepository,
            MuestraAnalisisRepository,
            new HistorialRepositoryImpl(new HistorialDataSourceImpl()),
        )

        router.post('/:id/:type', authMiddleware, checkPermission('analisis.defectos.create'), analisisDefectosController.createAnalisisDefectos);
        router.get('/:id', authMiddleware, checkPermission('analisis.read'), analisisDefectosController.getAnalisisDefectosById);
        router.put('/:id/:type', authMiddleware, checkPermission('analisis.defectos.update'), analisisDefectosController.updateAnalisisDefectos);
        router.delete('/:id', authMiddleware, checkPermission('analisis.delete'), analisisDefectosController.deleteAnalisisDefectos);
        
        return router;
    }
}