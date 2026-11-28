import { errorNumero } from "../validar-campos";

// Columnas NOT NULL: si llegan, no pueden ser null.
const NUMEROS_OBLIGATORIOS = [
  'peso_muestra_g',
  'peso_pergamino_g',
  'wa',
  'temperatura_wa',
  'humedad',
  'temperatura_humedad',
  'densidad',
  'superior_malla_18',
  'superior_malla_16',
  'superior_malla_14',
  'menor_malla_14',
  'peso_defectos_g',
] as const;
const TEXTOS_OBLIGATORIOS = ['color_grano_verde', 'olor'] as const;
// Columnas nullable: null las vacía.
const NUMEROS_OPCIONALES = [
  'quaquers',
  'peso_muestra_tostada_g',
  'desarrollo',
  'porcentaje_caramelizacion',
  'c_desarrollo',
] as const;

export class UpdateAnalisisFisicoDto {
  private constructor(
    private readonly campos: Record<string, any>,
  ) {}

  /** Sólo incluye en el UPDATE los campos enviados (!== undefined) */
  get values() {
    return { ...this.campos };
  }

  static update(props: { [key: string]: any }): [string?, UpdateAnalisisFisicoDto?] {
    const campos: Record<string, any> = {};

    for (const campo of NUMEROS_OBLIGATORIOS) {
      const valor = props[campo];
      if (valor === undefined) continue;
      if (valor === null) return [`${campo} no puede quedar vacío`, undefined];
      const error = errorNumero(campo, valor);
      if (error) return [error, undefined];
      campos[campo] = valor;
    }

    for (const campo of TEXTOS_OBLIGATORIOS) {
      const valor = props[campo];
      if (valor === undefined) continue;
      if (typeof valor !== 'string' || !valor.trim()) return [`${campo} no puede quedar vacío`, undefined];
      campos[campo] = valor;
    }

    for (const campo of NUMEROS_OPCIONALES) {
      const valor = props[campo];
      if (valor === undefined) continue;
      if (valor !== null) {
        const error = errorNumero(campo, valor);
        if (error) return [error, undefined];
      }
      campos[campo] = valor;
    }

    if (props.comentario !== undefined) {
      if (props.comentario !== null && typeof props.comentario !== 'string') return ['comentario debe ser un texto', undefined];
      campos.comentario = props.comentario;
    }

    return [undefined, new UpdateAnalisisFisicoDto(campos)];
  }
}
