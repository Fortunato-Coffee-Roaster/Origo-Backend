import { errorNumero, esVacio } from "../validar-campos";

// Los 16 conteos de defectos: enteros >= 0, todos obligatorios.
export const CAMPOS_DEFECTOS = [
  'grano_negro',
  'grano_agrio',
  'grano_con_hongos',
  'cereza_seca',
  'materia_estrana',
  'broca_severa',
  'negro_parcial',
  'agrio_parcial',
  'pergamino',
  'flotadores',
  'inmaduro',
  'averanado',
  'conchas',
  'cascara_pulpa_seca',
  'partido_mordido_cortado',
  'broca_leva',
] as const;

export class CreateAnalisisDefectosDto {
  constructor(
    public grano_negro: number,
    public grano_agrio: number,
    public grano_con_hongos: number,
    public cereza_seca: number,
    public materia_estrana: number,
    public broca_severa: number,
    public negro_parcial: number,
    public agrio_parcial: number,
    public pergamino: number,
    public flotadores: number,
    public inmaduro: number,
    public averanado: number,
    public conchas: number,
    public cascara_pulpa_seca: number,
    public partido_mordido_cortado: number,
    public broca_leva: number,
    public grado: string,
  ) { }

  static create(props: { [key: string]: any }): [string?, CreateAnalisisDefectosDto?] {
    for (const campo of CAMPOS_DEFECTOS) {
      if (esVacio(props[campo])) return [`${campo} es requerido`, undefined];
      const error = errorNumero(campo, props[campo], { entero: true, min: 0 });
      if (error) return [error, undefined];
    }
    if (typeof props.grado !== 'string' || !props.grado.trim()) return ['grado es requerido', undefined];

    return [
      undefined,
      new CreateAnalisisDefectosDto(
        props.grano_negro,
        props.grano_agrio,
        props.grano_con_hongos,
        props.cereza_seca,
        props.materia_estrana,
        props.broca_severa,
        props.negro_parcial,
        props.agrio_parcial,
        props.pergamino,
        props.flotadores,
        props.inmaduro,
        props.averanado,
        props.conchas,
        props.cascara_pulpa_seca,
        props.partido_mordido_cortado,
        props.broca_leva,
        props.grado.trim(),
      ),
    ];
  }
}
