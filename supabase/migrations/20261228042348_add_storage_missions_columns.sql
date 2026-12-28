/*
# Add storage, encounter history, and mission tracking to players

1. Modified Tables
- `players`
  - `storage` (jsonb, not null, default '[]') — items the player has stashed at the Base Hub, same shape as inventory.
  - `recent_encounters` (jsonb, not null, default '[]') — ids of recently generated encounters, used by the opportunity generator to avoid repetition.
  - `active_mission` (jsonb, not null, default 'null') — the mission currently accepted from the Mission Board ({ id, progress }) or null.

2. Security
- No changes: existing table-level grants and RLS policies on `players` cover the new columns.

3. Notes
- All three are jsonb so new content types (storage categories, mission types) can be added without further schema changes.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'players' AND column_name = 'storage'
  ) THEN
    ALTER TABLE players ADD COLUMN storage jsonb NOT NULL DEFAULT '[]'::jsonb;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'players' AND column_name = 'recent_encounters'
  ) THEN
    ALTER TABLE players ADD COLUMN recent_encounters jsonb NOT NULL DEFAULT '[]'::jsonb;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'players' AND column_name = 'active_mission'
  ) THEN
    ALTER TABLE players ADD COLUMN active_mission jsonb NOT NULL DEFAULT 'null'::jsonb;
  END IF;
END $$;
