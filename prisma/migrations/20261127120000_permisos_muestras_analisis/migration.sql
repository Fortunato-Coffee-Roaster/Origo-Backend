-- Permisos de muestras y análisis (#20-A).
-- Sin ellos checkPermission responde 500 ("Permiso no existe en la base de datos").
-- ON CONFLICT: si alguno ya se creó a mano, no se duplica.
-- La asignación a roles (RolPermiso) se hace aparte.

INSERT INTO "Permiso" ("id_permiso", "codigo", "descripcion", "modulo")
VALUES
  (gen_random_uuid()::text, 'inventario.muestras.update', 'Permite editar muestras y su inventario', 'inventario'),
  (gen_random_uuid()::text, 'inventario.muestras.delete', 'Permite eliminar muestras', 'inventario'),
  (gen_random_uuid()::text, 'analisis.create',            'Permite crear reportes de analisis', 'analisis'),
  (gen_random_uuid()::text, 'analisis.update',            'Permite editar reportes de analisis', 'analisis'),
  (gen_random_uuid()::text, 'analisis.delete',            'Permite eliminar reportes y analisis', 'analisis')
ON CONFLICT ("codigo") DO NOTHING;
