import { Prisma } from "@prisma/client";
import { MuestraEntity } from "../../entities/muestra.entity";
import { MuestraRepository } from "../../repository/muestra.repository";
import { AnalisisRepository } from "../../repository/analisis.repository";
import { CreateHistorialDto } from "../../dtos/historial/create";
import { HistorialAccion } from "../../../enums/historial-accion.enum";
import { HistorialEntidad } from "../../../enums/historial-entidad.enum";
import { HistorialRepository } from "../../repository/historial.repository";

export interface RecalcularCompletadoMuestraUseCase {
    execute(id_muestra: string, id_user: string, tx?: Prisma.TransactionClient): Promise<MuestraEntity | null>;
}

// completado = el reporte actual de la muestra tiene análisis físico, sensorial
// y de defectos. Se llama después de guardar un análisis de muestra: al completar
// el tercero la marca; al abrirse un reporte nuevo (con uno solo) la desmarca.
// Si cambia, registra Historial. Devuelve la muestra actualizada o null si no cambió.
export class RecalcularCompletadoMuestra implements RecalcularCompletadoMuestraUseCase {
    constructor(
        private readonly muestraRepository: MuestraRepository,
        private readonly analisisRepository: AnalisisRepository,
        private readonly historialRepository: HistorialRepository,
    ) { }

    async execute(id_muestra: string, id_user: string, tx?: Prisma.TransactionClient): Promise<MuestraEntity | null> {
        const muestra = await this.muestraRepository.getMuestraById(id_muestra, tx);
        if (!muestra) throw new Error('Muestra no encontrada');

        const analisis = muestra.id_analisis
            ? await this.analisisRepository.getAnalisisById(muestra.id_analisis, tx)
            : null;
        const completo = !!(analisis?.analisisFisico_id && analisis?.analisisSensorial_id && analisis?.analisisDefectos_id);

        if (completo === muestra.completado) return null;

        const actualizada = await this.muestraRepository.updateCompletado(id_muestra, completo
            ? { completado: true, fecha_completado: new Date(), completado_por_id: id_user }
            : { completado: false, fecha_completado: null, completado_por_id: null }, tx);

        const [histError, histDto] = CreateHistorialDto.create({
            entidad: HistorialEntidad.MUESTRA,
            accion: completo ? HistorialAccion.COMPLETE : HistorialAccion.UPDATE,
            id_entidad: id_muestra,
            id_user,
            comentario: completo
                ? 'Muestra completada automáticamente por análisis (físico, sensorial y defectos)'
                : 'Completado revertido automáticamente por análisis (nuevo reporte)',
            objeto_antes: muestra,
            objeto_despues: actualizada,
        });
        if (histError || !histDto) throw new Error(histError ?? 'No se pudo construir el historial');
        await this.historialRepository.createHistorial(histDto, tx);

        return actualizada;
    }
}
