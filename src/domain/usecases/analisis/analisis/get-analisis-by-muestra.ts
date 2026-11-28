import { ReporteAnalisisEntity } from "../../../entities/analisis.entity";
import { AnalisisRepository } from "../../../repository/analisis.repository";

export interface GetAnalisisByMuestraIdUseCase {
    execute(id:string): Promise<ReporteAnalisisEntity | null>;
}

// Reporte actual de la muestra con físico, sensorial y defectos incluidos (null si no tiene).
export class GetAnalisisByMuestraId implements GetAnalisisByMuestraIdUseCase {
    constructor(
        private readonly analisisRepository: AnalisisRepository
    ){}

    async execute(id:string): Promise<ReporteAnalisisEntity | null> {
        return this.analisisRepository.getReporteActualByMuestraId(id);
    }
}