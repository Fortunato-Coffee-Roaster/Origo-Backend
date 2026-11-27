import { UserEntity } from "../../entities/user/user.entity";
import { UserRepository } from "../../repository/user.repository";
import { TipoUser } from "../../../enums/tipo-user.enum";

export interface DeleteUserUseCase {
    execute(id: string, tipoEsperado: TipoUser): Promise<UserEntity>
}

export class DeleteUser implements DeleteUserUseCase {
    constructor(
        private readonly userRepository: UserRepository
    ){}

    // tipoEsperado: el de la ruta (/user/cliente/:id, /staff/:id, /admin/:id).
    // El permiso que pidió la ruta depende del tipo, así que un usuario de otro
    // tipo se rechaza.
    async execute(id: string, tipoEsperado: TipoUser): Promise<UserEntity> {
        const user = await this.userRepository.getUserById(id);
        if (!user) throw new Error('Usuario no encontrado');
        if (user.tipo !== tipoEsperado) throw new Error(`El usuario no es de tipo ${tipoEsperado}`);

        return this.userRepository.deleteUser(id);
    }
}