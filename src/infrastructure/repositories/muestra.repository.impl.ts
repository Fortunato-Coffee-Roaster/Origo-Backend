import { DatosCompletadoMuestra, MuestraRepository } from '../../domain/repository/muestra.repository';
import { MuestraDataSource } from '../../domain/datasources/muestra.datasource';
import { CreateMuestraDto } from '../../domain/dtos/muestra/create';
import { UpdateMuestraDto } from '../../domain/dtos/muestra/update';
import { MuestraConInventarioEntity, MuestraEntity } from '../../domain/entities/muestra.entity';

export class MuestraRepositoryImpl implements MuestraRepository {

    constructor(
        private readonly muestraDataSource: MuestraDataSource
    ) { }
    createMuestra(createMuestraDto: CreateMuestraDto): Promise<MuestraEntity> {
        return this.muestraDataSource.createMuestra(createMuestraDto);
    }
    getMuestraById(id: string): Promise<MuestraEntity | null> {
        return this.muestraDataSource.getMuestraById(id);
    }
    updateMuestra(id: string, updateMuestraDto: UpdateMuestraDto): Promise<MuestraEntity> {
        return this.muestraDataSource.updateMuestra(id, updateMuestraDto);
    }
    deleteMuestra(id: string): Promise<MuestraEntity> {
        return this.muestraDataSource.deleteMuestra(id);
    }
    getMuestras(): Promise<MuestraEntity[]> {
        return this.muestraDataSource.getMuestras();
    }
    getAllMuestras(): Promise<MuestraEntity[]> {
        return this.muestraDataSource.getAllMuestras();
    }
    updateCompletado(id: string, datos: DatosCompletadoMuestra): Promise<MuestraEntity> {
        return this.muestraDataSource.updateCompletado(id, datos);
    }
    getMuestrasConInventario(incluirEliminados: boolean = false): Promise<MuestraConInventarioEntity[]> {
        return this.muestraDataSource.getMuestrasConInventario(incluirEliminados);
    }

    getMuestrasOwnedByStore(incluirEliminados: boolean = false): Promise<MuestraEntity[]> {
        return this.muestraDataSource.getMuestrasOwnedByStore(incluirEliminados);
    }

    getMuestrasByUserId(id_user: string, incluirEliminados: boolean = false): Promise<MuestraEntity[]> {
        return this.muestraDataSource.getMuestrasByUserId(id_user, incluirEliminados);
    }
    getMuestraConInventarioById(id: string): Promise<MuestraConInventarioEntity | null> {
        return this.muestraDataSource.getMuestraConInventarioById(id);
    }
    existeIdMuestra(id: string): Promise<boolean> {
        return this.muestraDataSource.existeIdMuestra(id);
    }



}