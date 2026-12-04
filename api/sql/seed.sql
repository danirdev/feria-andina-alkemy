INSERT INTO cooperativas (id, nombre, region, descripcion) VALUES
  ('coop-1', 'Manos de la Quebrada', 'Quebrada de Humahuaca, Jujuy', 'Productores y artesanos de textiles en telar y alimentos regionales.'),
  ('coop-2', 'Cooperativa Textil Puna', 'Abra Pampa, Jujuy', 'Tejedoras artesanales de fibra de llama y oveja con tintes naturales.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO productos (id, cooperativa_id, nombre, categoria, precio, descuento, stock, unidad) VALUES
  ('prod-1', 'coop-1', 'Poncho tejido en telar', 'Textiles', 38500, 0.10, 5, 'unidad'),
  ('prod-2', 'coop-1', 'Quinua real orgánica', 'Granos Andinos', 4200, 0, 12, 'kg'),
  ('prod-3', 'coop-1', 'Cerámica pintada a mano', 'Cerámica', 9500, 0.05, 0, 'unidad'),
  ('prod-4', 'coop-2', 'Gorrito de lana de llama', 'Textiles', 12400, 0, 8, 'unidad')
ON CONFLICT (id) DO NOTHING;

INSERT INTO pedidos (id, cooperativa_id, comprador_nombre, estado, total, creado_en, actualizado_en) VALUES
  ('PED-1', 'coop-1', 'Martín Sosa', 'entregado', 12600, '2026-11-18T11:15:00.000Z', '2026-11-20T18:00:00.000Z'),
  ('PED-2', 'coop-1', 'Laura Méndez', 'recibido', 43050, '2026-12-02T15:30:00.000Z', '2026-12-02T15:30:00.000Z'),
  ('PED-3', 'coop-2', 'Clara Benítez', 'preparado', 24800, '2026-11-25T10:00:00.000Z', '2026-11-26T09:00:00.000Z')
ON CONFLICT (id) DO NOTHING;

INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario, descuento)
SELECT 'PED-1', 'prod-2', 3, 4200, 0
WHERE NOT EXISTS (SELECT 1 FROM pedido_items WHERE pedido_id = 'PED-1');

INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario, descuento)
SELECT 'PED-2', 'prod-1', 1, 38500, 0.10
WHERE NOT EXISTS (SELECT 1 FROM pedido_items WHERE pedido_id = 'PED-2');

INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario, descuento)
SELECT 'PED-2', 'prod-2', 2, 4200, 0
WHERE NOT EXISTS (SELECT 1 FROM pedido_items WHERE pedido_id = 'PED-2' AND producto_id = 'prod-2');

INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario, descuento)
SELECT 'PED-3', 'prod-4', 2, 12400, 0
WHERE NOT EXISTS (SELECT 1 FROM pedido_items WHERE pedido_id = 'PED-3');

