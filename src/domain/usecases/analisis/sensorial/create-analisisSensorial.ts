import { MuestraRepositoryImpl } from './../../../../infrastructure/repositories/muestra.repository.impl';
import { CreateAnalisisDto } from "../../../dtos/analisis/analisis/create";
import { CreateAnalisisSensorialDTO } from "../../../dtos/analisis/sensorial/create";
import { CreateLoteAnalisisDto } from "../../../dtos/lote-analisis/create";
import { UpdateLoteDto } from "../../../dtos/lotes/lote/update";
import { AnalisisSensorialEntity } from "../../../entities/analisisSensorial.entity";
import { AnalisisRepository } from "../../../repository/analisis.repository";
import { AnalisisSensorialRepository } from '../../../repository/analisisSensorial.repository';
import { LoteAnalisisRepository } from "../../../repository/lote-analisis.repository";
import { LoteRepository } from "../../../repository/lote.repository";
import { MuestraAnalisisRepository } from '../../../repository/muestra-analisis.repository';
import { CreateMuestraAnalisisDto } from '../../../dtos/muestra-analisis/create';
import { UpdateMuestra } from '../../muestra/update-muestra';
import { UpdateMuestraDto } from '../../../dtos/muestra/update';
import { MuestraRepository } from '../../../repository/muestra.repository';
import { UpdateAnalisisDto } from '../../../dtos/analisis/analisis/update';
import { HistorialRepository } from "../../../repository/historial.repository";
import { RecalcularCompletadoMuestra } from "../../muestra/recalcular-completado-muestra";
import { Prisma } from "@prisma/client";
import { prisma } from "../../../../data/postgres";

// nuevoReporte: confirma abrir un reporte nuevo cuando el actual ya tiene los 3 análisis
// (query ?nuevo_reporte=true). Sin confirmación se rechaza en vez de abrirlo en silencio.
export interface OpcionesCrearAnalisis {
    nuevoReporte?: boolean;
}

export interface CreateAnalisisSensorialUseCase {
    execute(createAnalisisSensorialDTO: CreateAnalisisSensorialDTO, id: string, type: string, id_user: string, opciones?: OpcionesCrearAnalisis): Promise<AnalisisSensorialEntity>;
}

export class CreateAnalisisSensorial implements CreateAnalisisSensorialUseCase {
    constructor(
        private readonly AnalisisSensorialRepository: AnalisisSensorialRepository,
        private readonly loteRepository: LoteRepository,
        private readonly analisisRepository: AnalisisRepository,
        private readonly loteAnalisisRepository: LoteAnalisisRepository,
        private readonly muestraRepository: MuestraRepository,
        private readonly muestraAnalisisRepository: MuestraAnalisisRepository,
        private readonly historialRepository: HistorialRepository,
    ) { }


    async execute(dto: CreateAnalisisSensorialDTO, id: string, type: string, id_user: string, opciones: OpcionesCrearAnalisis = {}): Promise<AnalisisSensorialEntity> {
        const nuevoReporte = opciones.nuevoReporte === true;
        if (type.toLowerCase() === 'lote') {
            // Todas las escrituras (análisis, reporte, historial y lote) en una transacción.
            return prisma.$transaction(tx => this.analisisxlote(dto, id, nuevoReporte, tx));
        } else if (type.toLowerCase() === 'muestra') {
            // Análisis, reporte, historial, muestra y completado en una transacción.
            return prisma.$transaction(async (tx) => {
                const resultado = await this.analisisxmuestra(dto, id, nuevoReporte, tx);
                // completado de la muestra = su reporte actual tiene los 3 análisis
                await new RecalcularCompletadoMuestra(this.muestraRepository, this.analisisRepository, this.historialRepository)
                    .execute(id, id_user, tx);
                return resultado;
            });
        } else {
            throw new Error(`Tipo de análisis no soportado: ${type} (usa lote o muestra)`);
        }
    }


    private async analisisxlote (createAnalisisSensorialDTO: CreateAnalisisSensorialDTO, id_lote: string, nuevoReporte: boolean, tx: Prisma.TransactionClient){
        // si el lote no tiene analisis
        // se crea un nuevo analisis reporte
        // se agrega el nuevo analisis reporte al historial
        // se agrega el analisis reporte al lote
        // se crea analisis sensorial y se agrega a nuevo analisis reporte
        // si el lote tiene analisis
        // si el analisis reporte este completo
        // se crea un nuevo analisis reporte
        // se agrega el nuevo analisis reporte al historial
        // se edita el analisis reporte al lote
        // se crea analisis sensorial y se agrega a nuevo analisis reporte
        // si el analisis reporte no esta completo
        // el analisis sensorial no esta agregado	
        // se crea el analisis sensorial y se agrega al analisis reporte
        // el analisis sensorial esta agregado	
        // manda error ('el analisis reporte ya tiene un analisis sensorial agregado, y no esta completo ')
        const lote = await this.loteRepository.getLoteById(id_lote, tx);
        if (!lote) {
            throw new Error('Lote no encontrado');
        }
        if (lote.eliminado) {
            throw new Error('El lote está eliminado');
        }

        if (!lote.id_analisis) {
            // se crea el analisis sensorial
            const as = await this.AnalisisSensorialRepository.createAnalisisSensorial(createAnalisisSensorialDTO, tx);
            // si el lote no tiene analisis, se crea un nuevo analisis
            const [e, newAnalisisDto] = CreateAnalisisDto.create({
                analisisSensorial_id: as.id_analisis_sensorial
            });
            if (e) {
                throw new Error(`Error al crear el reporte de análisis: ${e}`);
            }
            const newAnalisis = await this.analisisRepository.createAnalisis(newAnalisisDto!, tx);
            // se crea un nuevo lote analisis historial
            const [a, newLoteAnalisis] = CreateLoteAnalisisDto.create({
                id_lote: id_lote,
                id_analisis: (await newAnalisis).id_analisis
            });
            if (a) {
                throw new Error(`Error al registrar el reporte en el historial: ${a}`);
            }
            await this.loteAnalisisRepository.create(newLoteAnalisis!, tx);
            // se actualiza el lote con el nuevo analisis
            const [b, updateLote] = UpdateLoteDto.update({
                id_analisis: (await newAnalisis).id_analisis
            });
            if (b) {
                throw new Error(`Error al asignar el reporte al lote: ${b}`);
            }
            await this.loteRepository.updateLote(id_lote, updateLote!, tx);

            return as;

        }
        else {
            const analisis = await this.analisisRepository.getAnalisisById(lote.id_analisis, tx);
            console.log('analisis', analisis);
            if (!analisis) {
                throw new Error('Reporte de análisis no encontrado');
            }
            if (!analisis.analisisSensorial_id) {
                console.log('checkpoint 1');    
                //el reporte no esta completo
                // se crea un nuevo analisis sensorial
                const af = await this.AnalisisSensorialRepository.createAnalisisSensorial(createAnalisisSensorialDTO, tx);
                console.log('checkpoint 2');
                // se agrega el analisis sensorial al analisis reporte
                const [e, updateAnalisisDto] = UpdateAnalisisDto.update({
                    analisisSensorial_id: af.id_analisis_sensorial
                });
                if (e) {
                    throw new Error(`Error al crear el reporte de análisis: ${e}`);
                }
                console.log('checkpoint 3');
                await this.analisisRepository.updateAnalisis(analisis.id_analisis, updateAnalisisDto!, tx);
                return af;
            }
            else if (analisis.analisisSensorial_id) {
                if (!analisis.analisisFisico_id || !analisis.analisisDefectos_id) throw new Error('El reporte actual ya tiene análisis sensorial y le faltan otros análisis: complétalo antes de registrar otro');
                //el reporte esta completo
                if (!nuevoReporte) throw new Error('El reporte actual ya está completo: confirma con nuevo_reporte=true para abrir uno nuevo');
                // se crea un nuevo analisis sensorial
                const as = await this.AnalisisSensorialRepository.createAnalisisSensorial(createAnalisisSensorialDTO, tx);
                // se crea un nuevo analisis reporte
                const [e, newAnalisisDto] = CreateAnalisisDto.create({
                    analisisSensorial_id: as.id_analisis_sensorial
                });
                if (e) {
                    throw new Error(`Error al crear el reporte de análisis: ${e}`);
                }
                const newAnalisis = await this.analisisRepository.createAnalisis(newAnalisisDto!, tx);
                // se crea un nuevo lote analisis historial
                const [a, newLoteAnalisis] = CreateLoteAnalisisDto.create({
                    id_lote: id_lote,
                    id_analisis: (await newAnalisis).id_analisis
                });
                if (a) {
                    throw new Error(`Error al registrar el reporte en el historial: ${a}`);
                }
                await this.loteAnalisisRepository.create(newLoteAnalisis!, tx);
                // se actualiza el lote con el nuevo analisis
                const [b, updateLote] = UpdateLoteDto.update({
                    id_analisis: (await newAnalisis).id_analisis
                });
                if (b) {
                    throw new Error(`Error al asignar el reporte al lote: ${b}`);
                }
                await this.loteRepository.updateLote(id_lote, updateLote!, tx);
                return as;
            }
            // If none of the above conditions are met, throw an error to ensure all code paths return or throw
            throw new Error('No se pudo crear el análisis sensorial: estado del reporte no reconocido');
        }
    }

    private async analisisxmuestra ( createAnalisisSensorialDTO: CreateAnalisisSensorialDTO, id_lote: string, nuevoReporte: boolean, tx: Prisma.TransactionClient){
        // si la muestra no tiene analisis
        // se crea un nuevo analisis reporte
        // se agrega el nuevo analisis reporte al historial
        // se agrega el analisis reporte a la muestra
        // se crea analisis sensorial y se agrega a nuevo analisis reporte
        // si la muestra tiene analisis
        // si el analisis reporte este completo
        // se crea un nuevo analisis reporte
        // se agrega el nuevo analisis reporte al historial
        // se edita el analisis reporte a la muestra
        // se crea analisis sensorial y se agrega a nuevo analisis reporte
        // si el analisis reporte no esta completo
        // el analisis sensorial no esta agregado	
        // se crea el analisis sensorial y se agrega al analisis reporte
        // el analisis sensorial esta agregado	
        // manda error ('el analisis reporte ya tiene un analisis sensorial agregado, y no esta completo ')
        const muestra = await this.muestraRepository.getMuestraById(id_lote, tx);
        if (!muestra) {
            throw new Error('Muestra no encontrada');
        }
        if (!muestra.id_analisis) {
            // se crea el analisis sensorial
            const as = await this.AnalisisSensorialRepository.createAnalisisSensorial(createAnalisisSensorialDTO, tx);
            // si la muestra no tiene analisis, se crea un nuevo analisis
            const [e, newAnalisisDto] = CreateAnalisisDto.create({
                analisisSensorial_id: as.id_analisis_sensorial
            });
            if (e) {
                throw new Error(`Error al crear el reporte de análisis: ${e}`);
            }
            const newAnalisis = await this.analisisRepository.createAnalisis(newAnalisisDto!, tx);
            // se crea un nuevo lote analisis historial
            const [a, newmuestraAnalisis] = CreateMuestraAnalisisDto.create({
                id_muestra: id_lote,
                id_analisis: (await newAnalisis).id_analisis
            });
            if (a) {
                throw new Error(`Error al registrar el reporte en el historial: ${a}`);
            }
            await this.muestraAnalisisRepository.create(newmuestraAnalisis!, tx);
            // se actualiza el lote con el nuevo analisis
            const [b, updateMuestra] = UpdateMuestraDto.update({
                id_analisis: (await newAnalisis).id_analisis
            });
            if (b) {
                throw new Error(`Error al asignar el reporte a la muestra: ${b}`);
            }
            await this.muestraRepository.updateMuestra(id_lote, updateMuestra!, tx);

            return as;

        }
        else {
            const analisis = await this.analisisRepository.getAnalisisById(muestra.id_analisis, tx);
            if (!analisis) {
                throw new Error('Reporte de análisis no encontrado');
            }
            if (!analisis.analisisSensorial_id) {
                //el reporte no esta completo
                // se crea un nuevo analisis sensorial
                const af = await this.AnalisisSensorialRepository.createAnalisisSensorial(createAnalisisSensorialDTO, tx);
                // se agrega el analisis sensorial al analisis reporte
                const [e, updateAnalisisDto] = UpdateAnalisisDto.update({
                    analisisSensorial_id: af.id_analisis_sensorial
                });
                if (e) {
                    throw new Error(`Error al crear el reporte de análisis: ${e}`);
                }
                await this.analisisRepository.updateAnalisis(analisis.id_analisis, updateAnalisisDto!, tx);
                return af;
            }
            else if (analisis.analisisSensorial_id) {
                if (!analisis.analisisFisico_id || !analisis.analisisDefectos_id) throw new Error('El reporte actual ya tiene análisis sensorial y le faltan otros análisis: complétalo antes de registrar otro');
                //el reporte esta completo
                if (!nuevoReporte) throw new Error('El reporte actual ya está completo: confirma con nuevo_reporte=true para abrir uno nuevo');
                // se crea un nuevo analisis sensorial
                const as = await this.AnalisisSensorialRepository.createAnalisisSensorial(createAnalisisSensorialDTO, tx);
                // se crea un nuevo analisis reporte
                const [e, newAnalisisDto] = CreateAnalisisDto.create({
                    analisisSensorial_id: as.id_analisis_sensorial
                });
                if (e) {
                    throw new Error(`Error al crear el reporte de análisis: ${e}`);
                }
                const newAnalisis = await this.analisisRepository.createAnalisis(newAnalisisDto!, tx);
                // se crea un nuevo lote analisis historial
                const [a, newMuestraAnalisis] = CreateMuestraAnalisisDto.create({
                    id_muestra: id_lote,
                    id_analisis: (await newAnalisis).id_analisis
                });
                if (a) {
                    throw new Error(`Error al registrar el reporte en el historial: ${a}`);
                }
                await this.muestraAnalisisRepository.create(newMuestraAnalisis!, tx);
                // se actualiza el lote con el nuevo analisis
                const [b, updateMuestra] = UpdateMuestraDto.update({
                    id_analisis: (await newAnalisis).id_analisis
                });
                if (b) {
                    throw new Error(`Error al asignar el reporte a la muestra: ${b}`);
                }
                await this.muestraRepository.updateMuestra(id_lote, updateMuestra!, tx);
                return as;
            }
            // If none of the above conditions are met, throw an error to ensure all code paths return or throw
            throw new Error('No se pudo crear el análisis sensorial: estado del reporte no reconocido');
        }
    }
    
}

