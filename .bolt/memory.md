# Project memory

## Product intent & audience

- **Meridian Protocol**: mobile-first, browser-based text RPG prototype; post-apocalyptic world collapsed by autonomous military robots.
- Player is a former military operative surviving via independent military companies and scavenging.
- Functional prototype (not mockup): character creation, persistent character, dashboard, inventory, character sheet, exploration. Explicitly out of scope for now: multiplayer, advanced crafting, complex quests.

## Brand personality & voice

- Dark, gritty military survival tone; terse, flavor-rich descriptive text.
- Militia jargon: call signs, "caps" as currency, "FOB Meridian" home base.

## Visual design & UX direction

- Mobile-first layout with bottom tab bar navigation (Dashboard / Exploration / Gear / Dossier) and a sticky header showing health, XP, level, caps.
- Custom dark color palette and font; scrolling event log for combat/scavenge results; interactive buttons/menus over text input.
- Combat is a turn-based panel (Attack / Fall Back); scavenging shows risk percentage before acting.

## Decisions, constraints & rationale

- Stack: Vite + React, JSX, Tailwind, lucide-react icons; `@/` path alias. No extra UI/icon packages.
- Persistence via Supabase `players` table (attributes, health, XP, level, currency, inventory, location); no account sign-in — browser stores a private player key locally linking to the row; RLS enabled, keyed to that identifier. Keep auth/secure-storage references; never store secrets in code.
- Modular architecture: game data (locations/enemies/loot) separate from pure engine rules (scavenge rolls, combat, leveling) separate from state hook (one owner of character state + actions) and screens. Adding content = editing data files, not UI.
- Game content: 4 backgrounds with stat bonuses + signature starting item; 6 attribute points across Strength/Dexterity/Intelligence/Charisma; 3 locations (FOB Meridian, Blackglen Quarry, Route 9 Convoy Grave); 5 robot enemy types; death → respawn at outpost losing half caps.
- Watch for: apostrophes in description strings breaking quotes; CSS file edits accidentally deleting adjacent rules (happened twice — verify around edits); font @import must precede other CSS rules.

## Open questions & assumptions

- Untested in a live preview by the assistant — needs a human playtest pass.
- Possible next features proposed: more locations, equipment/armor system, military company contracts.
- Multiplayer/auth upgrades deferred; current anonymous-key persistence may need migration if accounts are added later.