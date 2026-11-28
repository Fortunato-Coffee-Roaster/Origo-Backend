import { AnalisisFisicoEntity } from "./analisisFisico.entity";
import { AnalisisSensorialEntity } from "./analisisSensorial.entity";
import { AnalisisDefectosEntity } from "./analisisDefectos.entity";


export class AnalisisEntity {

    constructor(
        public id_analisis: string,
        public fecha_registro: Date,
        public analisisFisico_id?: string ,
        public analisisSensorial_id?: string,
        public analisisDefectos_id?: string,
        public comentario?: string,
    ){}

    static fromObject(obj: { [key: string]: any }): AnalisisEntity {
        const { id_analisis, analisisFisico_id, analisisSensorial_id,analisisDefectos_id, fecha_registro, comentario } = obj;

        if (!id_analisis) throw new Error('id_analisis es requerido');
        if (!fecha_registro) throw new Error('fecha_registro es requerida');
    
        const newFechaRegistro = new Date(fecha_registro);
        if (isNaN(newFechaRegistro.getTime())) {
            throw new Error('fecha_registro no es válida');
        }
    
        return new AnalisisEntity(
            id_analisis,
            newFechaRegistro,
            analisisFisico_id,
            analisisSensorial_id,
            analisisDefectos_id, 
            comentario
        );
    }
    

}

// Reporte de análisis con sus tres análisis incluidos (null si aún no se registró).
// fecha_agregado y actual solo vienen en el historial de reportes de una muestra.
export class ReporteAnalisisEntity extends AnalisisEntity {
    constructor(
        id_analisis: string,
        fecha_registro: Date,
        analisisFisico_id: string | undefined,
        analisisSensorial_id: string | undefined,
        analisisDefectos_id: string | undefined,
        comentario: string | undefined,
        public analisisFisico: AnalisisFisicoEntity | null,
        public analisisSensorial: AnalisisSensorialEntity | null,
        public analisisDefectos: AnalisisDefectosEntity | null,
        public fecha_agregado?: Date,
        public actual?: boolean,
    ) {
        super(id_analisis, fecha_registro, analisisFisico_id, analisisSensorial_id, analisisDefectos_id, comentario);
    }

    static fromObject(obj: { [key: string]: any }): ReporteAnalisisEntity {
        const base = AnalisisEntity.fromObject(obj);
        return new ReporteAnalisisEntity(
            base.id_analisis,
            base.fecha_registro,
            base.analisisFisico_id ?? undefined,
            base.analisisSensorial_id ?? undefined,
            base.analisisDefectos_id ?? undefined,
            base.comentario ?? undefined,
            obj.analisisFisico ? AnalisisFisicoEntity.fromObject(obj.analisisFisico) : null,
            obj.analisisSensorial ? AnalisisSensorialEntity.fromObject(obj.analisisSensorial) : null,
            obj.analisisDefectos ? AnalisisDefectosEntity.fromObject(obj.analisisDefectos) : null,
            obj.fecha_agregado ? new Date(obj.fecha_agregado) : undefined,
            obj.actual,
        );
    }
}
