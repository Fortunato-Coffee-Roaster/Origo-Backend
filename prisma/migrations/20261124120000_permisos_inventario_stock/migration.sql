-- Permisos para crear y editar registros de inventario de lotes (/inventario-lote).
-- Sin ellos checkPermission responde 500 ("Permiso no existe en la base de datos").
-- ON CONFLICT: si alguno ya se creó a mano, no se duplica.
-- La asignación a roles (RolPermiso) se hace aparte.

INSERT INTO "Permiso" ("id_permiso", "codigo", "descripcion", "modulo")
VALUES
  (gen_random_uuid()::text, 'inventario.stock.create', 'Permite crear registros de inventario de lotes', 'inventario'),
  (gen_random_uuid()::text, 'inventario.stock.update', 'Permite editar registros de inventario de lotes', 'inventario')
ON CONFLICT ("codigo") DO NOTHING;
