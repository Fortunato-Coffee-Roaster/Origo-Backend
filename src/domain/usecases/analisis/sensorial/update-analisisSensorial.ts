
import { UpdateAnalisisSensorialDTO } from "../../../dtos/analisis/sensorial/update";
import { AnalisisSensorialEntity } from "../../../entities/analisisSensorial.entity";
import { AnalisisRepository } from "../../../repository/analisis.repository";
import { AnalisisSensorialRepository } from '../../../repository/analisisSensorial.repository';
import { LoteRepository } from "../../../repository/lote.repository";
import { MuestraRepository } from "../../../repository/muestra.repository";


export interface UpdateAnalisisSensorialUseCase {
    execute(id: string, updateAnalisisSensorialDTO: UpdateAnalisisSensorialDTO, type: string): Promise<AnalisisSensorialEntity>;
}

export class UpdateAnalisisSensorial implements UpdateAnalisisSensorialUseCase {
    constructor(
        private readonly AnalisisSensorialRepository: AnalisisSensorialRepository,
        private readonly loteRepository: LoteRepository,
        private readonly analisisRepository: AnalisisRepository,
        private readonly muestraRepository: MuestraRepository
    ){}

    async execute(id: string, updateAnalisisSensorialDTO: UpdateAnalisisSensorialDTO, type: string): Promise<AnalisisSensorialEntity> {
        if (type === 'lote') {
            return this.lote(id, updateAnalisisSensorialDTO);
        } else if (type === 'muestra') {
            return this.muestra(id, updateAnalisisSensorialDTO);
        } else {
            throw new Error(`Tipo de análisis no soportado: ${type} (usa lote o muestra)`);
        }
    }

    private async lote (id: string, updateAnalisisSensorialDTO: UpdateAnalisisSensorialDTO) {
        // se consigue el lote por id 
        const lote = await this.loteRepository.getLoteById(id);
        if (!lote) {
            throw new Error('Lote no encontrado');
        }
        // se consigue el analisis del lote
        let analisis = await this.analisisRepository.getAnalisisByLoteId(id);
        if (!analisis) {
            throw new Error('El lote no tiene reporte de análisis');  
        }
        // se consigue el analisis sensorial del lote
        if (!analisis.analisisSensorial_id) throw new Error('El lote no tiene análisis sensorial');

        const analisisSensorial = await this.AnalisisSensorialRepository.getAnalisisSensorialById(analisis.analisisSensorial_id);
        if (!analisisSensorial) {
            throw new Error('El lote no tiene análisis sensorial');
        }
        // se edita el analisis sensorial del lote
        return this.AnalisisSensorialRepository.updateAnalisisSensorial(analisisSensorial.id_analisis_sensorial, updateAnalisisSensorialDTO);
    }

    private async muestra(id: string, updateAnalisisSensorialDTO: UpdateAnalisisSensorialDTO) {
        // se consigue la muestra por id 
        const muestra = await this.muestraRepository.getMuestraById(id);
        if (!muestra) {
            throw new Error('Muestra no encontrada');
        }
        // se consigue el analisis de la muestra
        let analisis = await this.analisisRepository.getAnalisisByMuestraId(id);
        if (!analisis) {
            throw new Error('La muestra no tiene reporte de análisis');  
        }
        // se consigue el analisis sensorial de la muestra
        if (!analisis.analisisSensorial_id) throw new Error('La muestra no tiene análisis sensorial');

        const analisisSensorial = await this.AnalisisSensorialRepository.getAnalisisSensorialById(analisis.analisisSensorial_id);
        if (!analisisSensorial) {
            throw new Error('La muestra no tiene análisis sensorial');
        }
        // se edita el analisis sensorial de la muestra
        return this.AnalisisSensorialRepository.updateAnalisisSensorial(analisisSensorial.id_analisis_sensorial, updateAnalisisSensorialDTO);
    }
}