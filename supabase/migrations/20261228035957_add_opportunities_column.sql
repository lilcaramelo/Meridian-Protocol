/*
# Add opportunities tracking to players

1. Modified Tables
- `players`
  - `opportunities` (jsonb, not null, default '[]') — the player's current set of active field opportunities (encounters, scavenge sites, wandering merchants with their stock and buy budget). Replaces the old always-visible static location actions: opportunities are generated per location, persist across sessions, and refresh when resolved.

2. Security
- No changes: the existing table-level grants and policies on `players` cover the new column.

3. Notes
- Opportunities are stored per player so a merchant's stock and buy-budget survive reloads and are not reset by refresh.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'players' AND column_name = 'opportunities'
  ) THEN
    ALTER TABLE players ADD COLUMN opportunities jsonb NOT NULL DEFAULT '[]'::jsonb;
  END IF;
END $$;
