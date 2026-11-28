// Validaciones comunes de los DTO de análisis.
// Un campo "vacío" es undefined o null: el 0 y el texto vacío son valores válidos.

export const esVacio = (valor: unknown): boolean => valor === undefined || valor === null;

// Devuelve el mensaje de error o undefined si el valor es un número válido.
export function errorNumero(
    campo: string,
    valor: unknown,
    opciones: { entero?: boolean; min?: number } = {},
): string | undefined {
    if (typeof valor !== 'number' || !Number.isFinite(valor)) return `${campo} debe ser un número`;
    if (opciones.entero && !Number.isInteger(valor)) return `${campo} debe ser un entero`;
    if (opciones.min !== undefined && valor < opciones.min) return `${campo} debe ser mayor o igual a ${opciones.min}`;
    return undefined;
}
