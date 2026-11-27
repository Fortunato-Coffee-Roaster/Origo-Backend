// undefined → no se toca ; '' / null → se limpia (null) ; otro → Number (puede dar NaN, se valida abajo)
const toNullableInt = (v: any): number | null | undefined =>
  v === undefined ? undefined : v === null || v === '' ? null : Number(v);

// undefined → no se toca ; '' / null → se vacía (null) ; otro → texto recortado
const toNullableText = (v: any): string | null | undefined =>
  v === undefined ? undefined : v === null || String(v).trim() === '' ? null : String(v).trim();

export class UpdateMuestraDto {
  private constructor(
    public readonly id_proveedor        ?: string | null,
    public readonly nombre_muestra      ?: string | null,
    public readonly productor           ?: string | null,
    public readonly finca               ?: string | null,
    public readonly id_origen           ?: string,
    public readonly proceso             ?: string,
    public readonly variedades          ?: string[],
    public readonly id_analisis         ?: string,
    public readonly anio_cosecha        ?: number | null,
    public readonly altura              ?: number | null,
  ) {}

  get values() {
    const returnObj: { [key: string]: any } = {};
    if (this.id_proveedor !== undefined) returnObj.id_proveedor = this.id_proveedor;
    if (this.nombre_muestra !== undefined) returnObj.nombre_muestra = this.nombre_muestra;
    if (this.productor !== undefined) returnObj.productor = this.productor;
    if (this.finca !== undefined) returnObj.finca = this.finca;
    if (this.id_origen) returnObj.id_origen = this.id_origen;
    if (this.proceso) returnObj.proceso = this.proceso;
    if (this.variedades) returnObj.variedades = this.variedades;
    if (this.id_analisis) returnObj.id_analisis = this.id_analisis;
    if (this.anio_cosecha !== undefined) returnObj.anio_cosecha = this.anio_cosecha;
    if (this.altura !== undefined) returnObj.altura = this.altura;

    return returnObj;
  }

  static update(props: { [key: string]: any }): [string?, UpdateMuestraDto?] {
  let {
      id_proveedor,
      nombre_muestra,
      productor,
      finca,
      id_origen,
      peso_g,
      proceso,
      variedades,
      id_analisis,
      anio_cosecha,
      altura,
    } = props;

    const alturaNum = toNullableInt(altura);
    if (typeof alturaNum === 'number' && (!Number.isInteger(alturaNum) || alturaNum <= 0)) {
      return ['La altitud debe ser un número entero mayor a 0', undefined];
    }

    const anioNum = toNullableInt(anio_cosecha);
    const anioMax = new Date().getFullYear() + 1;
    if (typeof anioNum === 'number' && (!Number.isInteger(anioNum) || anioNum < 2000 || anioNum > anioMax)) {
      return [`El año de cosecha debe estar entre 2000 y ${anioMax}`, undefined];
    }

    if (id_origen !== undefined && !id_origen) return ['El origen (id_origen) no puede quedar vacío', undefined];

    // peso_g es el peso inicial (como en los lotes): el stock vive en InventarioMuestra.
    if (peso_g !== undefined)
      return ['peso_g es el peso inicial y no se puede editar: ajusta el stock con /almacen/ajustar-stock o PUT /inventario-muestra', undefined];

    if (variedades !== undefined) {
      if (!Array.isArray(variedades) || variedades.length === 0 || variedades.some((v: any) => typeof v !== 'string' || !v.trim()))
        return ['variedades debe ser una lista de textos no vacía', undefined];
    }
    if (proceso !== undefined && (typeof proceso !== 'string' || !proceso.trim()))
      return ['El proceso no puede quedar vacío', undefined];
    // id_proveedor: undefined = no se toca, '' o null = se quita el proveedor
    const idProveedorFinal = id_proveedor === undefined ? undefined : (id_proveedor || null);

    return [
      undefined,
      new UpdateMuestraDto(
        idProveedorFinal,
        toNullableText(nombre_muestra),
        toNullableText(productor),
        toNullableText(finca),
        id_origen,
        proceso,
        variedades?.map((v: string) => v.trim()),
        id_analisis,
        anioNum,
        alturaNum,
      )
    ];
  }
}