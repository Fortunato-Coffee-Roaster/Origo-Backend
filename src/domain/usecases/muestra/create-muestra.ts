import { TipoUser } from "../../../enums/tipo-user.enum";
import { CreateMuestraDto } from "../../dtos/muestra/create";
import { MuestraEntity } from "../../entities/muestra.entity";
import { MuestraRepository } from "../../repository/muestra.repository";
import { UserRepository } from "../../repository/user.repository";
import { OrigenRepository } from "../../repository/origen.repository";
import { ProveedorRepository } from "../../repository/proveedor.repository";
import { validarOrigenProveedor } from "../origen/validar-origen-proveedor";
import { AlmacenRepository } from "../../repository/almacen.repository";
import { InventarioMuestraRepository } from "../../repository/inventario-muestra.repository";
import { MovimientoAlmacenRepository } from "../../repository/movimiento-almacen.repository";
import { HistorialRepository } from "../../repository/historial.repository";
import { CreateInventarioMuestraDto } from "../../dtos/inventarios/inventario-muestra/create";
import { CreateMovimientoAlmacenDto } from "../../dtos/almacen/movimiento-almacen/create";
import { CreateHistorialDto } from "../../dtos/historial/create";
import { TipoMovimiento } from "../../../enums/tipo-movimiento.enum";
import { EntidadInventario } from "../../../enums/entidad-inventario.enum";
import { HistorialEntidad } from "../../../enums/historial-entidad.enum";
import { HistorialAccion } from "../../../enums/historial-accion.enum";

export interface CreateMuestraUseCase {
    execute(createMuestraDto: CreateMuestraDto, id_almacen: string, id_user_accion: string): Promise<MuestraEntity>;
}

export class CreateMuestra implements CreateMuestraUseCase {
    constructor(
        private readonly muestraRepository: MuestraRepository,
        private readonly userRepository: UserRepository,
        private readonly origenRepository: OrigenRepository,
        private readonly proveedorRepository: ProveedorRepository,
        private readonly almacenRepository: AlmacenRepository,
        private readonly inventarioMuestraRepository: InventarioMuestraRepository,
        private readonly movimientoAlmacenRepository: MovimientoAlmacenRepository,
        private readonly historialRepository: HistorialRepository,
    ) { }

    // Toda muestra nace con stock: crea la muestra, su InventarioMuestra (peso_g en
    // id_almacen), el MovimientoAlmacen de ingreso y el Historial de creación.
    async execute(createMuestraDto: CreateMuestraDto, id_almacen: string, id_user_accion: string): Promise<MuestraEntity> {
        if (!id_almacen) throw new Error('El almacén (id_almacen) es requerido');
        const almacen = await this.almacenRepository.getAlmacenById(id_almacen);
        if (!almacen || almacen.activo === false) throw new Error('El almacén no existe o está inactivo');

        await validarOrigenProveedor(this.origenRepository, this.proveedorRepository, {
            id_origen: createMuestraDto.id_origen,
            id_proveedor: createMuestraDto.id_proveedor,
            exigirActivo: true,
        });

        const id = await this.generarId(createMuestraDto);
        const [error, dto] = CreateMuestraDto.create({
            ...createMuestraDto,
            id_muestra: id,
        });
        if (error || !dto) throw new Error(error ?? 'No se pudo construir la muestra');
        const muestra = await this.muestraRepository.createMuestra(dto);

        const [invError, invDto] = CreateInventarioMuestraDto.create({
            id_muestra: muestra.id_muestra,
            id_almacen,
            peso_g: muestra.peso_g,
        });
        if (invError || !invDto) throw new Error(invError ?? 'No se pudo construir el inventario de la muestra');
        await this.inventarioMuestraRepository.createInventario(invDto);

        const [movError, movDto] = CreateMovimientoAlmacenDto.create({
            tipo: TipoMovimiento.INGRESO,
            entidad: EntidadInventario.MUESTRA,
            id_entidad_primario: muestra.id_muestra,
            id_almacen_destino: id_almacen,
            cantidad: muestra.peso_g,
            id_user: id_user_accion,
            objeto_despues: muestra,
            comentario: 'Ingreso inicial por creación de muestra',
        });
        if (movError || !movDto) throw new Error(movError ?? 'Error al construir movimiento de ingreso de muestra');
        await this.movimientoAlmacenRepository.createMovimiento(movDto);

        const [histError, histDto] = CreateHistorialDto.create({
            entidad: HistorialEntidad.MUESTRA,
            accion: HistorialAccion.CREATE,
            id_entidad: muestra.id_muestra,
            id_user: id_user_accion,
            comentario: `Muestra creada con ${muestra.peso_g} g en almacén ${id_almacen}`,
            objeto_antes: null,
            objeto_despues: muestra,
        });
        if (histError || !histDto) throw new Error(histError ?? 'No se pudo construir el historial');
        await this.historialRepository.createHistorial(histDto);

        return muestra;
    }

    generarId = async (dto: CreateMuestraDto): Promise<string> => {
        // 1. Identificar si es cliente 
        const user = dto.id_user
            ? await this.userRepository.getUserById(dto.id_user)
            : null;
        const esCliente = user?.tipo === TipoUser.CLIENTE;


        // 2. Lógica de siglas base 
        const { productor, variedades, proceso } = dto;
        const nombres = productor.trim().split(' ');
        const inicialNombre = nombres[0]?.charAt(0).toUpperCase() || '';
        const inicialApellido = nombres[1]?.charAt(0).toUpperCase() || '';

        let inicialVariedad = '';
        if (variedades.length >= 3) {
            inicialVariedad = 'BL';
        } else {
            for (const variedad of variedades) {
                const palabras = variedad.trim().split(' ');
                if (palabras.length > 0) {
                    inicialVariedad += palabras[0].slice(0, 2).toUpperCase();
                    for (let i = 1; i < palabras.length; i++) {
                        inicialVariedad += palabras[i].charAt(0).toUpperCase();
                    }
                }
            }
        }

        let inicialProceso = '';
        if (proceso.toLowerCase() === 'natural') {
            inicialProceso = 'NA';
        } else if (proceso.toLowerCase() === 'honey') {
            inicialProceso = 'HO';
        } else if (proceso.toLowerCase() === 'lavado') {
            inicialProceso = '';
        }

        let idGenerado = `${inicialNombre}${inicialApellido}${inicialVariedad}${inicialProceso}`;

        // 3. NUMERO FINAL 
        // Usa getMuestrasOwnedByStore si es tienda, o por usuario si es cliente
        const numeroMuestraFinal = dto.owned_by_store
            ? (await this.muestraRepository.getMuestrasOwnedByStore(true)).length + 1
            : (await this.muestraRepository.getMuestrasByUserId(dto.id_user!, true)).length + 1;

        idGenerado = `${idGenerado}-${numeroMuestraFinal}`;

        // 4. LOTE PARA CLIENTE
        if (esCliente && !dto.owned_by_store) {
            const partesNombre = user!.nombre.trim().split(' ');
            const inicialNombreUser = partesNombre[0]?.charAt(0).toUpperCase() || '';
            const inicialApellidoUser = partesNombre[1]?.charAt(0).toUpperCase() || '';

            return this.asegurarIdUnico(letra =>
                `${inicialNombreUser}${inicialApellidoUser}${letra}-${idGenerado}`
            );
        }

        return this.asegurarIdUnico(letra => `${idGenerado}${letra}`);
    }

    // Igual que en CreateLote: "cantidad + 1" puede repetir un id ya usado. Si existe,
    // se prueba añadiendo una letra: '', A, B ... Z.
    private async asegurarIdUnico(construir: (letra: string) => string): Promise<string> {
        for (const letra of ['', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']) {
            const id = construir(letra);
            if (!(await this.muestraRepository.existeIdMuestra(id))) return id;
        }
        throw new Error('No se pudo generar un id único para la muestra');
    }
}