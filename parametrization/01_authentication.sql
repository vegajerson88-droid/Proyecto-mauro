-- Esquema exclusivo del microservicio de autenticación y del flujo OAuth.
CREATE SCHEMA IF NOT EXISTS authentication;
CREATE TABLE IF NOT EXISTS authentication.cuenta (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  correo TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  google_id TEXT UNIQUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS authentication.oauth_state (
  state TEXT PRIMARY KEY,
  expira_en TIMESTAMPTZ NOT NULL
);
CREATE TABLE IF NOT EXISTS authentication.codigo_un_solo_uso (
  codigo TEXT PRIMARY KEY,
  cuenta_id BIGINT NOT NULL REFERENCES authentication.cuenta(id) ON DELETE CASCADE,
  expira_en TIMESTAMPTZ NOT NULL,
  usado BOOLEAN NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS oauth_state_expira_idx ON authentication.oauth_state(expira_en);
