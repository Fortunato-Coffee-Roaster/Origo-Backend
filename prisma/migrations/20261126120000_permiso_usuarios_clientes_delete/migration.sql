-- Permiso para eliminar usuarios clientes (DELETE /user/cliente/:id).
-- Sin él checkPermission responde 500 ("Permiso no existe en la base de datos").
-- ON CONFLICT: si ya se creó a mano, no se duplica.
-- La asignación a roles (RolPermiso) se hace aparte.

INSERT INTO "Permiso" ("id_permiso", "codigo", "descripcion", "modulo")
VALUES
  (gen_random_uuid()::text, 'usuarios.clientes.delete', 'Permite eliminar usuarios clientes', 'usuarios')
ON CONFLICT ("codigo") DO NOTHING;
