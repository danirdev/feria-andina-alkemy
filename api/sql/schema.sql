CREATE TABLE IF NOT EXISTS cooperativas (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  region TEXT NOT NULL,
  descripcion TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS productos (
  id TEXT PRIMARY KEY,
  cooperativa_id TEXT NOT NULL REFERENCES cooperativas(id),
  nombre TEXT NOT NULL,
  categoria TEXT NOT NULL,
  precio NUMERIC(10, 2) NOT NULL CHECK (precio >= 0),
  descuento NUMERIC(4, 2) NOT NULL DEFAULT 0 CHECK (descuento >= 0 AND descuento <= 1),
  stock INTEGER NOT NULL CHECK (stock >= 0),
  unidad TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS pedidos (
  id TEXT PRIMARY KEY,
  cooperativa_id TEXT NOT NULL REFERENCES cooperativas(id),
  comprador_nombre TEXT NOT NULL,
  estado TEXT NOT NULL CHECK (estado IN ('recibido', 'preparado', 'entregado')),
  total NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
  creado_en TIMESTAMPTZ NOT NULL,
  actualizado_en TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS pedido_items (
  id SERIAL PRIMARY KEY,
  pedido_id TEXT NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  producto_id TEXT NOT NULL REFERENCES productos(id),
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario NUMERIC(10, 2) NOT NULL CHECK (precio_unitario >= 0),
  descuento NUMERIC(4, 2) NOT NULL DEFAULT 0 CHECK (descuento >= 0 AND descuento <= 1)
);

