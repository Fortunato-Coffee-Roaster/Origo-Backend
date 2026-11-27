import { MuestraConInventarioEntity } from "../../entities/muestra.entity";
import { MuestraRepository } from "../../repository/muestra.repository";

export interface GetMuestraConInventarioByIdUseCase {
    execute(id: string): Promise<MuestraConInventarioEntity>;
}

// Una muestra con su stock por almacén (inventarioMuestras con almacen).
export class GetMuestraConInventarioById implements GetMuestraConInventarioByIdUseCase {
    constructor(private readonly muestraRepository: MuestraRepository) { }

    async execute(id: string): Promise<MuestraConInventarioEntity> {
        const muestra = await this.muestraRepository.getMuestraConInventarioById(id);
        if (!muestra) throw new Error('Muestra no encontrada');
        return muestra;
    }
}
