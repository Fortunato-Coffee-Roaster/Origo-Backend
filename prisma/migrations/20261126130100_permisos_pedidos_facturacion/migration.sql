-- Permisos de facturación de pedidos (#19).
-- Sin ellos checkPermission responde 500 ("Permiso no existe en la base de datos").
-- ON CONFLICT: si alguno ya se creó a mano, no se duplica.
-- La asignación a roles (RolPermiso) se hace aparte.

INSERT INTO "Permiso" ("id_permiso", "codigo", "descripcion", "modulo")
VALUES
  (gen_random_uuid()::text, 'pedidos.facturar',    'Permite facturar pedidos y marcar si requieren factura', 'pedidos'),
  (gen_random_uuid()::text, 'pedidos.desfacturar', 'Permite deshacer la facturación de un pedido', 'pedidos')
ON CONFLICT ("codigo") DO NOTHING;
