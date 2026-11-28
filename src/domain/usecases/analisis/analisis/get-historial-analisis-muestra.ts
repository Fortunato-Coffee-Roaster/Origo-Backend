import { ReporteAnalisisEntity } from "../../../entities/analisis.entity";
import { AnalisisRepository } from "../../../repository/analisis.repository";

export interface GetHistorialAnalisisMuestraUseCase {
    execute(id_muestra: string): Promise<ReporteAnalisisEntity[]>;
}

// Todos los reportes de análisis de la muestra (el actual marcado con actual = true),
// del más reciente al más antiguo, con sus tres análisis incluidos.
export class GetHistorialAnalisisMuestra implements GetHistorialAnalisisMuestraUseCase {
    constructor(
        private readonly analisisRepository: AnalisisRepository
    ) { }

    async execute(id_muestra: string): Promise<ReporteAnalisisEntity[]> {
        return this.analisisRepository.getReportesByMuestraId(id_muestra);
    }
}
