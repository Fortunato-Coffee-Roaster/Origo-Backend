import { MuestraEntity } from "../../entities/muestra.entity";
import { MuestraRepository } from "../../repository/muestra.repository";
import { CreateHistorialDto } from "../../dtos/historial/create";
import { HistorialAccion } from "../../../enums/historial-accion.enum";
import { HistorialEntidad } from "../../../enums/historial-entidad.enum";
import { HistorialRepository } from "../../repository/historial.repository";

export interface CompleteMuestraUseCase {
    execute(id: string, completado: boolean, id_user: string): Promise<MuestraEntity>;
}

// Completado manual (PATCH /muestra/complete/:id). completado = true la marca
// (con fecha y responsable); false la revierte. Registra Historial.
// El completado también se recalcula solo al guardar análisis (RecalcularCompletadoMuestra).
export class CompleteMuestra implements CompleteMuestraUseCase {
    constructor(
        private readonly muestraRepository: MuestraRepository,
        private readonly historialRepository: HistorialRepository,
    ) { }

    async execute(id: string, completado: boolean, id_user: string): Promise<MuestraEntity> {
        const muestra = await this.muestraRepository.getMuestraById(id);
        if (!muestra) throw new Error('Muestra no encontrada');

        // Sin cambio: no se pisa quién ni cuándo la completó.
        if (muestra.completado === completado) return muestra;

        const actualizada = await this.muestraRepository.updateCompletado(id, completado
            ? { completado: true, fecha_completado: new Date(), completado_por_id: id_user }
            : { completado: false, fecha_completado: null, completado_por_id: null });

        const [histError, histDto] = CreateHistorialDto.create({
            entidad: HistorialEntidad.MUESTRA,
            accion: completado ? HistorialAccion.COMPLETE : HistorialAccion.UPDATE,
            id_entidad: id,
            id_user,
            comentario: completado ? 'Muestra completada manualmente' : 'Completado revertido manualmente',
            objeto_antes: muestra,
            objeto_despues: actualizada,
        });
        if (histError || !histDto) throw new Error(histError ?? 'No se pudo construir el historial');
        await this.historialRepository.createHistorial(histDto);

        return actualizada;
    }
}
