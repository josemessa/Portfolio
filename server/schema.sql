-- Base de datos del backoffice: visitas de la web y conversaciones del chat (Neon Postgres).
-- Se crea con: npm run db:setup
-- Fechas en milisegundos (Date.now()); "day" es la fecha en hora de Madrid (AAAA-MM-DD).

CREATE TABLE IF NOT EXISTS visits (
  id       TEXT PRIMARY KEY,         -- aleatorio, solo vive mientras la página está abierta
  ts       BIGINT NOT NULL,
  day      TEXT NOT NULL,
  ref      TEXT NOT NULL DEFAULT '', -- web de la que viene ('' = directo)
  src      TEXT NOT NULL DEFAULT '', -- ?utm_source= o ?ref= del enlace
  country  TEXT NOT NULL DEFAULT '',
  device   TEXT NOT NULL DEFAULT '',
  city     TEXT NOT NULL DEFAULT '', -- aproximada, por la IP (la IP no se guarda)
  os       TEXT NOT NULL DEFAULT '', -- Windows | macOS | Linux | Android | iOS | ChromeOS
  lang     TEXT NOT NULL DEFAULT '',
  duration INTEGER NOT NULL DEFAULT 0 -- segundos con la página visible
);
CREATE INDEX IF NOT EXISTS visits_ts ON visits (ts);
ALTER TABLE visits ADD COLUMN IF NOT EXISTS city TEXT NOT NULL DEFAULT '';
ALTER TABLE visits ADD COLUMN IF NOT EXISTS os TEXT NOT NULL DEFAULT '';

-- Secciones vistas y clics: cada uno cuenta una vez por visita.
CREATE TABLE IF NOT EXISTS events (
  visit_id TEXT NOT NULL,
  ts       BIGINT NOT NULL,
  kind     TEXT NOT NULL,            -- section | click
  name     TEXT NOT NULL,
  UNIQUE (visit_id, kind, name)
);
CREATE INDEX IF NOT EXISTS events_ts ON events (ts);

CREATE TABLE IF NOT EXISTS chats (
  id       TEXT PRIMARY KEY,
  visit_id TEXT,
  started  BIGINT NOT NULL,
  updated  BIGINT NOT NULL,
  lang     TEXT NOT NULL DEFAULT '',
  country  TEXT NOT NULL DEFAULT '',
  device   TEXT NOT NULL DEFAULT '',
  city     TEXT NOT NULL DEFAULT '',
  os       TEXT NOT NULL DEFAULT '',
  turns    INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS chats_updated ON chats (updated);
ALTER TABLE chats ADD COLUMN IF NOT EXISTS city TEXT NOT NULL DEFAULT '';
ALTER TABLE chats ADD COLUMN IF NOT EXISTS os TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS messages (
  chat_id TEXT NOT NULL,
  ts      BIGINT NOT NULL,
  role    TEXT NOT NULL,             -- user | assistant
  text    TEXT NOT NULL,
  source  TEXT                       -- local | ai (elegida por IA) | fallback (solo en las respuestas)
);
CREATE INDEX IF NOT EXISTS messages_chat ON messages (chat_id, ts);

-- Mi LinkedIn: borradores semanales escritos por IA y lo publicado.
CREATE TABLE IF NOT EXISTS linkedin_posts (
  id         BIGSERIAL PRIMARY KEY,
  created    BIGINT NOT NULL,
  status     TEXT NOT NULL DEFAULT 'draft', -- draft | scheduled | published
  topic      TEXT NOT NULL DEFAULT '',      -- tema, para no repetirlo en las semanas siguientes
  text       TEXT NOT NULL,
  image      TEXT,                          -- imagen en base64 (JPEG)
  image_type TEXT,
  image_alt  TEXT NOT NULL DEFAULT '',
  image_prompt TEXT NOT NULL DEFAULT '',    -- descripción para volver a dibujarla
  model      TEXT NOT NULL DEFAULT '',
  published  BIGINT,
  post_urn   TEXT,                          -- identificador del post en LinkedIn
  error      TEXT                           -- último fallo al crear la imagen o publicar
);
CREATE INDEX IF NOT EXISTS linkedin_posts_status ON linkedin_posts (status, created);

-- Ajustes guardados por el panel. "linkedin": el permiso de LinkedIn, cifrado.
CREATE TABLE IF NOT EXISTS settings (
  key     TEXT PRIMARY KEY,
  value   TEXT NOT NULL,
  updated BIGINT NOT NULL
);
-- Tipo de post (consejo | actualidad), fuentes de las noticias (JSON) y publicación programada
-- (si se aprueba en fin de semana, se publica el lunes a las 9:00).
ALTER TABLE linkedin_posts ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'consejo';
ALTER TABLE linkedin_posts ADD COLUMN IF NOT EXISTS sources TEXT NOT NULL DEFAULT '[]';
ALTER TABLE linkedin_posts ADD COLUMN IF NOT EXISTS publish_at BIGINT;
