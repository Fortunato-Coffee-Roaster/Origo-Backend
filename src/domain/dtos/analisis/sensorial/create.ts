import { errorNumero, esVacio } from "../validar-campos";

// Puntajes obligatorios (el 0 es válido).
const PUNTAJES = [
    'fragancia_aroma',
    'sabor',
    'sabor_residual',
    'acidez',
    'cuerpo',
    'uniformidad',
    'balance',
    'taza_limpia',
    'dulzor',
    'puntaje_catador',
    'taza_defecto_ligero',
    'tazas_defecto_rechazo',
    'puntaje_taza',
] as const;

export class CreateAnalisisSensorialDTO {

    private constructor(
        public readonly fragancia_aroma       :number,
        public readonly sabor                 :number,
        public readonly sabor_residual        :number,
        public readonly acidez                :number,
        public readonly cuerpo                :number,
        public readonly uniformidad           :number,
        public readonly balance               :number,
        public readonly taza_limpia           :number,
        public readonly dulzor                :number,
        public readonly puntaje_catador       :number,
        public readonly taza_defecto_ligero   :number,
        public readonly tazas_defecto_rechazo :number,
        public readonly puntaje_taza          :number,
        public readonly comentario            :string | null,
    ){}

    static create(props: { [key: string]: any }): [string?, CreateAnalisisSensorialDTO?] {
        for (const campo of PUNTAJES) {
            if (esVacio(props[campo])) return [`${campo} es requerido`, undefined];
            const error = errorNumero(campo, props[campo]);
            if (error) return [error, undefined];
        }
        const comentario = esVacio(props.comentario) ? null : props.comentario;
        if (comentario !== null && typeof comentario !== 'string') return ['comentario debe ser un texto', undefined];

        return [undefined, new CreateAnalisisSensorialDTO(
            props.fragancia_aroma,
            props.sabor,
            props.sabor_residual,
            props.acidez,
            props.cuerpo,
            props.uniformidad,
            props.balance,
            props.taza_limpia,
            props.dulzor,
            props.puntaje_catador,
            props.taza_defecto_ligero,
            props.tazas_defecto_rechazo,
            props.puntaje_taza,
            comentario,
        )];
    }

}
