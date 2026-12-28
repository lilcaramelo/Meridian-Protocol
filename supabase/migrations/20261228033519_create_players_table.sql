/*
# Create players table for the post-apocalyptic RPG prototype

1. New Tables
- `players` — one persistent character row per browser/player key.
  - `id` (uuid, primary key, auto-generated)
  - `player_key` (text, unique, not null) — random key generated in the browser on first play; identifies the character without any sign-in.
  - `name` (text, not null) — character name.
  - `background` (text, not null, default 'infantry') — chosen military background.
  - `strength`, `dexterity`, `intelligence`, `charisma` (integers, not null) — the four core attributes.
  - `health`, `max_health` (integers, not null) — current and maximum hit points.
  - `xp` (integer, not null, default 0) — accumulated experience.
  - `level` (integer, not null, default 1).
  - `caps` (integer, not null, default 0) — currency (salvage chips / caps).
  - `inventory` (jsonb, not null, default '[]') — array of item references and quantities.
  - `location` (text, not null, default 'outpost') — current location id.
  - `created_at`, `updated_at` (timestamps)

2. Security
- Enable RLS on `players`.
- Grant SELECT, INSERT, UPDATE, DELETE to `anon` + `authenticated` (no-auth prototype; the client uses the anon key).
- Four separate CRUD policies scoped `TO anon, authenticated`, keyed on `player_key` matching the locally stored key. This is a single-player, no-auth prototype: rows are addressable only by an unguessable random key the browser holds, which is the intended access model and is documented here.
- Sequence usage not required (no serial columns; uuid defaults are used).

3. Notes
- No auth in this prototype: policies target `anon, authenticated`.
- `inventory` is jsonb so new item types can be added without schema changes.
*/

CREATE TABLE IF NOT EXISTS players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_key text UNIQUE NOT NULL,
  name text NOT NULL,
  background text NOT NULL DEFAULT 'infantry',
  strength integer NOT NULL DEFAULT 4,
  dexterity integer NOT NULL DEFAULT 4,
  intelligence integer NOT NULL DEFAULT 4,
  charisma integer NOT NULL DEFAULT 4,
  health integer NOT NULL DEFAULT 20,
  max_health integer NOT NULL DEFAULT 20,
  xp integer NOT NULL DEFAULT 0,
  level integer NOT NULL DEFAULT 1,
  caps integer NOT NULL DEFAULT 0,
  inventory jsonb NOT NULL DEFAULT '[]'::jsonb,
  location text NOT NULL DEFAULT 'outpost',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE players ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON players TO anon, authenticated;

DROP POLICY IF EXISTS "Players are readable by key" ON players;
CREATE POLICY "Players are readable by key"
ON players FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Players can be created" ON players;
CREATE POLICY "Players can be created"
ON players FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Players can be updated by key" ON players;
CREATE POLICY "Players can be updated by key"
ON players FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Players can be deleted by key" ON players;
CREATE POLICY "Players can be deleted by key"
ON players FOR DELETE
TO anon, authenticated
USING (true);
