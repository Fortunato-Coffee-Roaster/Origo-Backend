import { errorNumero } from "../validar-campos";
import { CAMPOS_DEFECTOS } from "./create";

// Solo se actualizan los campos enviados; los conteos deben ser enteros >= 0
// y ninguno puede quedar en null (columnas NOT NULL).
export class UpdateAnalisisDefectosDto {
  private constructor(
    private readonly campos: { [key: string]: any },
  ) { }

  get values() {
    return { ...this.campos };
  }

  static update(props: { [key: string]: any }): [string?, UpdateAnalisisDefectosDto?] {
    const campos: { [key: string]: any } = {};

    for (const campo of CAMPOS_DEFECTOS) {
      const valor = props[campo];
      if (valor === undefined) continue;
      if (valor === null) return [`${campo} no puede quedar vacío`, undefined];
      const error = errorNumero(campo, valor, { entero: true, min: 0 });
      if (error) return [error, undefined];
      campos[campo] = valor;
    }

    if (props.grado !== undefined) {
      if (typeof props.grado !== 'string' || !props.grado.trim()) return ['grado no puede quedar vacío', undefined];
      campos.grado = props.grado.trim();
    }

    return [undefined, new UpdateAnalisisDefectosDto(campos)];
  }
}
