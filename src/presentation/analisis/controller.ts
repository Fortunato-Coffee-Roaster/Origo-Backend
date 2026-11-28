import { Request, Response } from 'express';
import { AnalisisRepository } from '../../domain/repository/analisis.repository';
import { CreateAnalisis } from "../../domain/usecases/analisis/analisis/create-analisis";
import { CreateAnalisisDto } from "../../domain/dtos/analisis/analisis/create";
import { GetAnalisis } from "../../domain/usecases/analisis/analisis/get-analisis";
import { UpdateAnalisisDto } from '../../domain/dtos/analisis/analisis/update';
import { UpdateAnalisis } from '../../domain/usecases/analisis/analisis/update-analisis';
import { DeleteAnalisis } from '../../domain/usecases/analisis/analisis/delete-analisis';
import { GetAllAnalisis } from '../../domain/usecases/analisis/analisis/get-all-analisis';
import { GetAnalisisByLoteId } from '../../domain/usecases/analisis/analisis/get-analisis-by-lote';
import { GetAnalisisByMuestraId } from '../../domain/usecases/analisis/analisis/get-analisis-by-muestra';
import { GetHistorialAnalisisMuestra } from '../../domain/usecases/analisis/analisis/get-historial-analisis-muestra';

export class AnalisisController {

    constructor(
        private readonly analisisRepository: AnalisisRepository
    ){}


    public createAnalisis = async (req: Request, res: Response) => {
        const [error, createAnalisisDto] = CreateAnalisisDto.create(req.body);
        if (error) {
            return res.status(400).json({ error });
        }
        new CreateAnalisis(this.analisisRepository)
            .execute(createAnalisisDto!)
            .then( analisis => res.json(analisis))
            .catch( error => res.status(400).json({ error: error?.message ?? String(error) }));
    }

    public getAnalisisById = async (req: Request, res: Response) => {
        const id_analisis = req.params.id;
        new GetAnalisis(this.analisisRepository)
            .execute(id_analisis)
            .then( analisis => res.json(analisis))
            .catch( error => res.status(400).json({ error: error?.message ?? String(error) }));
    }

    public updateAnalisis = async (req: Request, res: Response) => {
        const id_analisis = req.params.id;
        const [error, updateAnalisisDto] = UpdateAnalisisDto.update({...req.body,analisis_id: id_analisis});
        if (error) {
            return res.status(400).json({ error });
        }
        new UpdateAnalisis(this.analisisRepository)
            .execute(id_analisis,updateAnalisisDto!)
            .then( analisis => res.json(analisis))
            .catch( error => res.status(400).json({ error: error?.message ?? String(error) }));
    };

    public deleteAnalisis = async (req: Request, res: Response) => {
        const id_analisis = req.params.id;
        new DeleteAnalisis(this.analisisRepository)
            .execute(id_analisis)
            .then( analisis => res.json(analisis))
            .catch( error => res.status(400).json({ error: error?.message ?? String(error) }));
    };

    public getAllAnalisis = async (req: Request, res: Response) => {
        new GetAllAnalisis(this.analisisRepository)
            .execute()
            .then( analisis => res.json(analisis))
            .catch( error => res.status(400).json({ error: error?.message ?? String(error) }));
    };

    public getAnalisisByLoteId = async (req: Request, res: Response) => {
        const id_lote = req.params.id_lote;
        new GetAnalisisByLoteId(this.analisisRepository)
            .execute(id_lote)
            .then( analisis => res.json(analisis))
            .catch( error => res.status(400).json({ error: error?.message ?? String(error) }));
    };

    public getAnalisisByMuestraId = async (req: Request, res: Response) => {
        const id_muestra = req.params.id_muestra;
        new GetAnalisisByMuestraId(this.analisisRepository)
            .execute(id_muestra)
            .then( analisis => res.json(analisis))
            .catch( error => res.status(400).json({ error: error?.message ?? String(error) }));
    }

    public getHistorialAnalisisMuestra = async (req: Request, res: Response) => {
        const id_muestra = req.params.id_muestra;
        new GetHistorialAnalisisMuestra(this.analisisRepository)
            .execute(id_muestra)
            .then( reportes => res.json(reportes))
            .catch( error => res.status(400).json({ error: error?.message ?? String(error) }));
    }

}