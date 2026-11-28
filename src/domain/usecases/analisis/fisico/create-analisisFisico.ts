import { CreateAnalisisFisicoDto } from "../../../dtos/analisis/fisico/create";
import { AnalisisFisicoEntity } from "../../../entities/analisisFisico.entity";
import { AnalisisFisicoRepository } from "../../../repository/analisisFisico.repository";
import { LoteRepository } from '../../../repository/lote.repository';
import { AnalisisRepository } from '../../../repository/analisis.repository';
import { CreateAnalisisDto } from "../../../dtos/analisis/analisis/create";
import { CreateLoteAnalisisDto } from "../../../dtos/lote-analisis/create";
import { UpdateLoteDto } from "../../../dtos/lotes/lote/update";
import { LoteAnalisisRepository } from "../../../repository/lote-analisis.repository";
import { UpdateAnalisisDto } from "../../../dtos/analisis/analisis/update";
import { CreateMuestraAnalisisDto } from "../../../dtos/muestra-analisis/create";
import { MuestraAnalisisRepository } from "../../../repository/muestra-analisis.repository";
import { MuestraRepository } from "../../../repository/muestra.repository";
import { UpdateMuestra } from "../../muestra/update-muestra";
import { UpdateMuestraDto } from "../../../dtos/muestra/update";
import { HistorialRepository } from "../../../repository/historial.repository";
import { RecalcularCompletadoMuestra } from "../../muestra/recalcular-completado-muestra";
import { Prisma } from "@prisma/client";
import { prisma } from "../../../../data/postgres";

// nuevoReporte: confirma abrir un reporte nuevo cuando el actual ya tiene los 3 análisis
// (query ?nuevo_reporte=true). Sin confirmación se rechaza en vez de abrirlo en silencio.
export interface OpcionesCrearAnalisis {
    nuevoReporte?: boolean;
}


export interface CreateAnalisisFisicoUseCase {
    execute(createAnalisisFisicoDto: CreateAnalisisFisicoDto,id:string,type:string, id_user: string, opciones?: OpcionesCrearAnalisis): Promise<AnalisisFisicoEntity>;
}

export class CreateAnalisisFisico implements CreateAnalisisFisicoUseCase {
    constructor(
        private readonly analisisFisicoRepository: AnalisisFisicoRepository,
        private readonly loteRepository: LoteRepository,
        private readonly analisisRepository: AnalisisRepository,
        private readonly loteAnalisisRepository: LoteAnalisisRepository,
        private readonly muestraAnalisisRepository: MuestraAnalisisRepository,
        private readonly muestraRepository: MuestraRepository,
        private readonly historialRepository: HistorialRepository,
    ){}


    async execute(createAnalisisFisicoDto: CreateAnalisisFisicoDto,id:string, type:string, id_user: string, opciones: OpcionesCrearAnalisis = {}): Promise<AnalisisFisicoEntity> {
        const nuevoReporte = opciones.nuevoReporte === true;
        if (type === 'lote') {
            // Todas las escrituras (análisis, reporte, historial y lote) en una transacción.
            return prisma.$transaction(tx => this.analisisxlote(createAnalisisFisicoDto, id, nuevoReporte, tx));
        } else if (type === 'muestra') {
            // Análisis, reporte, historial, muestra y completado en una transacción.
            return prisma.$transaction(async (tx) => {
                const resultado = await this.analisisxmuestra(createAnalisisFisicoDto, id, nuevoReporte, tx);
                // completado de la muestra = su reporte actual tiene los 3 análisis
                await new RecalcularCompletadoMuestra(this.muestraRepository, this.analisisRepository, this.historialRepository)
                    .execute(id, id_user, tx);
                return resultado;
            });
        } else {
            throw new Error(`Tipo de análisis no soportado: ${type} (usa lote o muestra)`);
        }
    }

    private async analisisxlote(createAnalisisFisicoDto: CreateAnalisisFisicoDto, id_lote: string, nuevoReporte: boolean, tx: Prisma.TransactionClient): Promise<AnalisisFisicoEntity> {
        // si el lote tiene analisis
		    // si el analisis reporte este completo
		    	// se crea un nuevo analisis reporte
		    	// se agrega el nuevo analisis reporte al historial
		    	// se edita el analisis reporte al lote
		    	// se crea analisis fisico y se agrega a nuevo analisis reporte
		    // si el analisis reporte no esta completo
		    	// el analisis fisico no esta agregado	
		    		// se crea el analisis fisico y se agrega al analisis reporte
		    	// el analisis fisico esta agregado	
		    		// manda error ('el analisis reporte ya tiene un analisis fisico agregado, y no esta completo ')
        // si el lote no tiene analisis
            // se crea un nuevo analisis reporte
            // se agrega el nuevo analisis reporte al historial
            // se agrega el analisis reporte al lote
            // se crea analisis fisico y se agrega a nuevo analisis reporte
        const lote = await this.loteRepository.getLoteById(id_lote, tx);
        if (!lote) {
            throw new Error('Lote no encontrado');
        }
        if (lote.eliminado) {
            throw new Error('El lote está eliminado');
        }
        if (!lote.id_analisis) {
            // se crea el analisis fisico
            const af = await this.analisisFisicoRepository.createAnalisisFisico(createAnalisisFisicoDto, tx); 
            // si el lote no tiene analisis, se crea un nuevo analisis
            const [e, newAnalisisDto] = CreateAnalisisDto.create({
                analisisFisico_id: af.id_analisis_fisico
            });
            if (e){
                throw new Error(`Error al crear el reporte de análisis: ${e}`);
            }
            const newAnalisis = await this.analisisRepository.createAnalisis(newAnalisisDto!, tx);
            // se crea un nuevo lote analisis historial
            const [a , newLoteAnalisis] = CreateLoteAnalisisDto.create({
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

            return af;

        }
        else{
            const analisis = await this.analisisRepository.getAnalisisById(lote.id_analisis, tx);
            if (!analisis) {
                throw new Error('Reporte de análisis no encontrado');
            }
            if (!analisis.analisisFisico_id) {
                // se crea un nuevo analisis fisico
                const af = await this.analisisFisicoRepository.createAnalisisFisico(createAnalisisFisicoDto, tx);
                // se agrega el analisis fisico al analisis reporte\
                console.log(af);
                const [e, updateAnalisisDto] = UpdateAnalisisDto.update({
                    analisisFisico_id: (await af).id_analisis_fisico
                });
                if (e){
                    throw new Error(`Error al crear el reporte de análisis: ${e}`);
                }
                await this.analisisRepository.updateAnalisis(analisis.id_analisis, updateAnalisisDto!, tx);
                return af;                
            }
            else if (analisis.analisisFisico_id){
                if (!analisis.analisisSensorial_id || !analisis.analisisDefectos_id) throw new Error('El reporte actual ya tiene análisis físico y le faltan otros análisis: complétalo antes de registrar otro');
                //el reporte esta completo
                if (!nuevoReporte) throw new Error('El reporte actual ya está completo: confirma con nuevo_reporte=true para abrir uno nuevo');
                // se crea un nuevo analisis fisico
                const af = await this.analisisFisicoRepository.createAnalisisFisico(createAnalisisFisicoDto, tx);
                // se crea un nuevo analisis reporte
                const [e, newAnalisisDto] = CreateAnalisisDto.create({
                    analisisFisico_id: af.id_analisis_fisico
                });
                if (e){
                    throw new Error(`Error al crear el reporte de análisis: ${e}`);
                }
                const newAnalisis = await this.analisisRepository.createAnalisis(newAnalisisDto!, tx);
                // se crea un nuevo lote analisis historial
                const [a , newLoteAnalisis] = CreateLoteAnalisisDto.create({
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
                return af;
            }
            // If none of the above conditions are met, throw an error to ensure all code paths return or throw
            throw new Error('No se pudo crear el análisis físico: estado del reporte no reconocido');
        }
    }

    private async analisisxmuestra(createAnalisisFisicoDto: CreateAnalisisFisicoDto, id_muestra: string, nuevoReporte: boolean, tx: Prisma.TransactionClient): Promise<AnalisisFisicoEntity> {
        // si el lote tiene analisis
		    // si el analisis reporte este completo
		    	// se crea un nuevo analisis reporte
		    	// se agrega el nuevo analisis reporte al historial
		    	// se edita el analisis reporte al lote
		    	// se crea analisis fisico y se agrega a nuevo analisis reporte
		    // si el analisis reporte no esta completo
		    	// el analisis fisico no esta agregado	
		    		// se crea el analisis fisico y se agrega al analisis reporte
		    	// el analisis fisico esta agregado	
		    		// manda error ('el analisis reporte ya tiene un analisis fisico agregado, y no esta completo ')
        // si el lote no tiene analisis
            // se crea un nuevo analisis reporte
            // se agrega el nuevo analisis reporte al historial
            // se agrega el analisis reporte al lote
            // se crea analisis fisico y se agrega a nuevo analisis reporte
        const muestra = await this.muestraRepository.getMuestraById(id_muestra, tx);
        if (!muestra) {
            throw new Error('Muestra no encontrada');
        }
        if (!muestra.id_analisis) {
            // se crea el analisis fisico
            const af = await this.analisisFisicoRepository.createAnalisisFisico(createAnalisisFisicoDto, tx); 
            // si el lote no tiene analisis, se crea un nuevo analisis
            const [e, newAnalisisDto] = CreateAnalisisDto.create({
                analisisFisico_id: af.id_analisis_fisico
            });
            if (e) {
                throw new Error(`Error al crear el reporte de análisis: ${e}`);
            }
            const newAnalisis = await this.analisisRepository.createAnalisis(newAnalisisDto!, tx);
            // se crea un nuevo lote analisis historial
            const [a , newMuestraAnalisis] = CreateMuestraAnalisisDto.create({
                id_muestra: id_muestra,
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
            await this.muestraRepository.updateMuestra(id_muestra, updateMuestra!, tx);

            return af;

        }
        else{
            const analisis = await this.analisisRepository.getAnalisisById(muestra.id_analisis, tx);
            if (!analisis) {
                throw new Error('Reporte de análisis no encontrado');
            }
            if (!analisis.analisisFisico_id) {
                // se crea un nuevo analisis fisico
                const af = await this.analisisFisicoRepository.createAnalisisFisico(createAnalisisFisicoDto, tx);
                // se agrega el analisis fisico al analisis reporte
                const [e, updateAnalisisDto] = UpdateAnalisisDto.update({
                    analisisFisico_id: af.id_analisis_fisico
                });
                if (e){
                    throw new Error(`Error al crear el reporte de análisis: ${e}`);
                }
                await this.analisisRepository.updateAnalisis(analisis.id_analisis, updateAnalisisDto!, tx);
                return af;                
            }
            else if (analisis.analisisFisico_id){
                if (!analisis.analisisSensorial_id || !analisis.analisisDefectos_id) throw new Error('El reporte actual ya tiene análisis físico y le faltan otros análisis: complétalo antes de registrar otro');
                //el reporte esta completo
                if (!nuevoReporte) throw new Error('El reporte actual ya está completo: confirma con nuevo_reporte=true para abrir uno nuevo');
                // se crea un nuevo analisis fisico
                const af = await this.analisisFisicoRepository.createAnalisisFisico(createAnalisisFisicoDto, tx);
                // se crea un nuevo analisis reporte
                const [e, newAnalisisDto] = CreateAnalisisDto.create({
                    analisisFisico_id: af.id_analisis_fisico
                });
                if (e){
                    throw new Error(`Error al crear el reporte de análisis: ${e}`);
                }
                const newAnalisis = await this.analisisRepository.createAnalisis(newAnalisisDto!, tx);
                // se crea un nuevo lote analisis historial
                const [a , newMuestraAnalisis] = CreateMuestraAnalisisDto.create({
                    id_muestra: id_muestra,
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
                await this.muestraRepository.updateMuestra(id_muestra, updateMuestra!, tx);
                return af;
            }
            // If none of the above conditions are met, throw an error to ensure all code paths return or throw
            throw new Error('No se pudo crear el análisis físico: estado del reporte no reconocido');
        }
    }
}
