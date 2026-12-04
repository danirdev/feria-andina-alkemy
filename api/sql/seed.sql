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

