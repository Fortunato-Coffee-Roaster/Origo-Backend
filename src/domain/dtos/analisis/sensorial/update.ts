import { errorNumero, esVacio } from "../validar-campos";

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

// Solo se actualizan los campos enviados (!== undefined). El 0 es válido y
// comentario acepta null para vaciarlo; los puntajes no pueden quedar en null.
export class UpdateAnalisisSensorialDTO {

    private constructor(
        private readonly campos: { [key: string]: any },
    ){}

    get values() {
        return { ...this.campos };
    }

    static update(props: { [key: string]: any }): [string?, UpdateAnalisisSensorialDTO?] {
        const campos: { [key: string]: any } = {};

        for (const campo of PUNTAJES) {
            const valor = props[campo];
            if (valor === undefined) continue;
            if (valor === null) return [`${campo} no puede quedar vacío`, undefined];
            const error = errorNumero(campo, valor);
            if (error) return [error, undefined];
            campos[campo] = valor;
        }

        if (props.comentario !== undefined) {
            if (props.comentario !== null && typeof props.comentario !== 'string') return ['comentario debe ser un texto', undefined];
            campos.comentario = props.comentario;
        }

        return [undefined, new UpdateAnalisisSensorialDTO(campos)];
    }

}
