import { Router } from "express";
import { UserController } from "./controller";
import { UserDataSourceImpl } from "../../infrastructure/datasources/user.datasource.impl";
import { UserRepositoryImpl } from "../../infrastructure/repositories/user.repository.impl";
import { authMiddleware } from "../../infrastructure/middlewares/auth.middleware";
import { checkPermission, checkPermissionOrSelf } from "../../infrastructure/middlewares/permission.middleware";
import { TipoUser } from "../../enums/tipo-user.enum";
import { PasswordResetTokenDataSourceImpl } from "../../infrastructure/datasources/passwordResetToken.datasource.impl";
import { PasswordResetTokenRepositoryImpl } from "../../infrastructure/repositories/passwordResetToken.repository.impl";
import { EmailService } from "../../config/email";

export class UserRoutes {

    static get routes(): Router {
        const router = Router();

        const datasource = new UserDataSourceImpl();
        const userRepository = new UserRepositoryImpl(datasource);

        const passwordResetDatasource = new PasswordResetTokenDataSourceImpl();
        const passwordResetTokenRepository = new PasswordResetTokenRepositoryImpl(passwordResetDatasource);

        const emailService = new EmailService();

        const userController = new UserController(userRepository, passwordResetTokenRepository, emailService);

        // 🔐 Auth
        router.post('/login', userController.login);
        router.post('/refresh', userController.refresh);
        router.post('/logout', authMiddleware, userController.logout);
        router.get('/me', authMiddleware, userController.getSessionInfo);
        router.post('/login-pin', userController.loginPin);
        router.put('/:id/password', authMiddleware, userController.changePassword);

        // 🔑 Recuperación de contraseña (público, sin auth)
        router.post('/forgot-password', userController.forgotPassword);
        router.post('/reset-password', userController.resetPassword);

        // 👥 Users (rutas específicas primero)
        router.get('/internal', authMiddleware, userController.getUsersInternal);
        router.get('/role/:role', authMiddleware, userController.getUsersByRole);

        // CRUD
        router.get('/', authMiddleware, userController.getAllUsers);
        router.post('/cliente', authMiddleware, checkPermission('usuarios.clientes.create'), userController.createUserCliente);
        router.post('/staff', authMiddleware, checkPermission('usuarios.internos.create'), userController.createUserStaff);
        router.post('/admin', authMiddleware, checkPermission('usuarios.internos.create'), userController.createUserAdmin);
        router.put('/:id_user/role/:id_rol', authMiddleware, checkPermission('usuarios.roles.config'), userController.AssignRoleToUser);

        // Editar y eliminar: un endpoint por tipo. STAFF y ADMIN pueden editarse a sí mismos sin permiso.
        router.put('/cliente/:id', authMiddleware, checkPermission('usuarios.clientes.update'), userController.updateUser(TipoUser.CLIENTE));
        router.put('/staff/:id', authMiddleware, checkPermissionOrSelf('usuarios.internos.update'), userController.updateUser(TipoUser.STAFF));
        router.put('/admin/:id', authMiddleware, checkPermissionOrSelf('usuarios.internos.update'), userController.updateUser(TipoUser.ADMIN));
        router.delete('/cliente/:id', authMiddleware, checkPermission('usuarios.clientes.delete'), userController.deleteUser(TipoUser.CLIENTE));
        router.delete('/staff/:id', authMiddleware, checkPermission('usuarios.internos.delete'), userController.deleteUser(TipoUser.STAFF));
        router.delete('/admin/:id', authMiddleware, checkPermission('usuarios.internos.delete'), userController.deleteUser(TipoUser.ADMIN));

        // ⚠️ SIEMPRE AL FINAL
        router.get('/:id', authMiddleware, userController.getUserById);

        return router;
    }


}