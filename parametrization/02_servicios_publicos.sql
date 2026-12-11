-- Esquema de negocio: clientes, servicios contratados, consumos, facturas y PQRS.
CREATE SCHEMA IF NOT EXISTS servicios_publicos;
CREATE TABLE IF NOT EXISTS servicios_publicos.cliente (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cuenta_id BIGINT NOT NULL,
  nombre TEXT NOT NULL CHECK (char_length(nombre) BETWEEN 1 AND 120),
  documento TEXT NOT NULL UNIQUE CHECK (char_length(documento) BETWEEN 1 AND 40),
  direccion TEXT NOT NULL CHECK (char_length(direccion) BETWEEN 1 AND 200),
  ciudad TEXT NOT NULL CHECK (char_length(ciudad) BETWEEN 1 AND 100),
  estado SMALLINT NOT NULL DEFAULT 1 CHECK (estado IN (0,1)),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS servicios_publicos.servicio_contratado (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cliente_id BIGINT NOT NULL REFERENCES servicios_publicos.cliente(id),
  tipo TEXT NOT NULL CHECK (tipo IN ('Acueducto','Energía','Gas')),
  estado SMALLINT NOT NULL DEFAULT 1 CHECK (estado IN (0,1)),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS un_servicio_activo_por_tipo ON servicios_publicos.servicio_contratado(cliente_id,tipo) WHERE estado=1;
CREATE TABLE IF NOT EXISTS servicios_publicos.consumo (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  servicio_id BIGINT NOT NULL REFERENCES servicios_publicos.servicio_contratado(id),
  periodo DATE NOT NULL,
  fecha_lectura DATE NOT NULL,
  cantidad NUMERIC(12,3) NOT NULL CHECK (cantidad > 0),
  temperatura_prom NUMERIC(6,2),
  precipitacion_prom NUMERIC(8,2),
  UNIQUE(servicio_id,periodo)
);
CREATE TABLE IF NOT EXISTS servicios_publicos.factura (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cliente_id BIGINT NOT NULL REFERENCES servicios_publicos.cliente(id),
  servicio_id BIGINT NOT NULL REFERENCES servicios_publicos.servicio_contratado(id),
  consumo_id BIGINT NOT NULL UNIQUE REFERENCES servicios_publicos.consumo(id),
  tarifa NUMERIC(12,4) NOT NULL,
  valor_total NUMERIC(14,2) NOT NULL,
  estado_pago TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado_pago IN ('pendiente','pagada')),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS servicios_publicos.pqrs (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cliente_id BIGINT NOT NULL REFERENCES servicios_publicos.cliente(id),
  tipo TEXT NOT NULL CHECK(tipo IN ('peticion','queja','reclamo','sugerencia')),
  descripcion TEXT NOT NULL CHECK(char_length(descripcion) BETWEEN 1 AND 2000),
  estado TEXT NOT NULL DEFAULT 'abierta' CHECK(estado IN ('abierta','respondida')),
  respuesta TEXT,
  fecha TIMESTAMPTZ NOT NULL DEFAULT now()
);
