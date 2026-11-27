import { InventarioMuestraEntity } from "./inventario-muestra.entity";
import { OrigenEntity } from "./origen.entity";
import { ProveedorResumen } from "./proveedor.entity";

const toOptionalNumber = (v: any): number | undefined =>
    v === null || v === undefined || v === '' ? undefined : Number(v);

export class MuestraEntity {
    constructor(
        public id_muestra: string,
        public owned_by_store: boolean, 
        public nombre_muestra: string | null,
        public id_proveedor: string | null,
        public productor: string | null,
        public finca: string | null,
        public id_origen: string | null,
        public origen: OrigenEntity | null,
        public peso_g: number,
        public variedades: string[],
        public proceso: string,
        public fecha_registro: Date,
        public completado: boolean,
        public eliminado: boolean,
        public id_user?: string,
        public id_analisis?: string,
        public proveedor?: ProveedorResumen | null,
        public anio_cosecha?: number,
        public altura?: number,
        public fecha_completado?: Date | null,
        public completado_por_id?: string | null,
    ) { }

    public static fromObject(obj: { [key: string]: any }): MuestraEntity {
        const {
            id_muestra,
            owned_by_store,
            nombre_muestra,
            id_proveedor,
            productor,
            finca,
            id_origen,
            origen,
            peso_g,
            variedades,
            proceso,
            fecha_registro,
            completado = false,
            eliminado = false,
            id_user,
            id_analisis,
            proveedor,
            anio_cosecha,
            altura,
            fecha_completado,
            completado_por_id,
        } = obj;

        if (peso_g === undefined || peso_g === null) throw new Error('peso_g property is required');
        if (!variedades) throw new Error('variedades property is required');
        if (!proceso) throw new Error('proceso property is required');

        const newFechaRegistro = new Date(fecha_registro);
        if (isNaN(newFechaRegistro.getTime())) throw new Error('fecha_registro no es válida');

        return new MuestraEntity(
            id_muestra,
            !!owned_by_store,
            nombre_muestra,
            id_proveedor ?? null,
            productor,
            finca,
            id_origen ?? null,
            origen ? OrigenEntity.fromObject(origen) : null,
            peso_g,
            Array.isArray(variedades) ? variedades : [variedades],
            proceso,
            newFechaRegistro,
            completado,
            eliminado,
            id_user,
            id_analisis,
            proveedor ? { id_proveedor: proveedor.id_proveedor, nombre: proveedor.nombre } : null,
            toOptionalNumber(anio_cosecha),
            toOptionalNumber(altura),
            fecha_completado ? new Date(fecha_completado) : null,
            completado_por_id ?? null,
        );
    }
}

// Qué análisis tiene el reporte actual de la muestra.
export interface EstadoAnalisisMuestra {
    fisico: boolean;
    sensorial: boolean;
    defectos: boolean;
    completados: number;
}

export class MuestraConInventarioEntity {
    constructor(
        public id_muestra: string,
        public owned_by_store: boolean,
        public nombre_muestra: string | null,
        public id_proveedor: string | null,
        public productor: string | null,
        public finca: string | null,
        public id_origen: string | null,
        public origen: OrigenEntity | null,
        public peso_g: number,
        public variedades: string[],
        public proceso: string,
        public fecha_registro: Date,
        public completado: boolean,
        public eliminado: boolean,
        public inventarioMuestras: InventarioMuestraEntity[],
        public id_user?: string,
        public id_analisis?: string,
        public proveedor?: ProveedorResumen | null,
        public anio_cosecha?: number,
        public altura?: number,
        public fecha_completado?: Date | null,
        public completado_por_id?: string | null,
        public estado_analisis?: EstadoAnalisisMuestra,
    ) { }

    public static fromObject(obj: { [key: string]: any }): MuestraConInventarioEntity {
        const muestra = MuestraEntity.fromObject(obj);
        const inventarioMuestras = (obj.inventarioMuestras || []).map(
            (inv: any) => InventarioMuestraEntity.fromObject(inv)
        );

        return new MuestraConInventarioEntity(
            muestra.id_muestra,
            muestra.owned_by_store,
            muestra.nombre_muestra,
            muestra.id_proveedor,
            muestra.productor,
            muestra.finca,
            muestra.id_origen,
            muestra.origen,
            muestra.peso_g,
            muestra.variedades,
            muestra.proceso,
            muestra.fecha_registro,
            muestra.completado,
            muestra.eliminado,
            inventarioMuestras,
            muestra.id_user,
            muestra.id_analisis,
            muestra.proveedor,
            muestra.anio_cosecha,
            muestra.altura,
            muestra.fecha_completado,
            muestra.completado_por_id,
            MuestraConInventarioEntity.estadoAnalisis(obj.analisis),
        );
    }

    // obj.analisis = reporte actual (con los ids de sus análisis) o null.
    private static estadoAnalisis(analisis: any): EstadoAnalisisMuestra {
        const fisico = !!analisis?.analisisFisico_id;
        const sensorial = !!analisis?.analisisSensorial_id;
        const defectos = !!analisis?.analisisDefectos_id;
        return { fisico, sensorial, defectos, completados: [fisico, sensorial, defectos].filter(Boolean).length };
    }
}