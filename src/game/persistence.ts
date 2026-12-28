import type { Attributes, InventoryItem, Opportunity, PlayerState, ActiveMission } from '@/game/types';

interface PlayerRow {
  id: string;
  player_key: string;
  name: string;
  background: string;
  strength: number;
  dexterity: number;
  intelligence: number;
  charisma: number;
  health: number;
  max_health: number;
  xp: number;
  level: number;
  caps: number;
  inventory: InventoryItem[];
  storage: InventoryItem[];
  location: string;
  opportunities: Opportunity[];
  recent_encounters: string[];
  active_mission: ActiveMission | null;
}

export function rowToState(row: PlayerRow): PlayerState {
  return {
    id: row.id,
    playerKey: row.player_key,
    name: row.name,
    background: row.background,
    attributes: {
      strength: row.strength,
      dexterity: row.dexterity,
      intelligence: row.intelligence,
      charisma: row.charisma,
    } as Attributes,
    health: row.health,
    maxHealth: row.max_health,
    xp: row.xp,
    level: row.level,
    caps: row.caps,
    inventory: row.inventory ?? [],
    storage: row.storage ?? [],
    location: row.location,
    opportunities: row.opportunities ?? [],
    recentEncounters: row.recent_encounters ?? [],
    activeMission: row.active_mission ?? null,
  };
}

export function stateToPatch(player: PlayerState) {
  return {
    name: player.name,
    background: player.background,
    strength: player.attributes.strength,
    dexterity: player.attributes.dexterity,
    intelligence: player.attributes.intelligence,
    charisma: player.attributes.charisma,
    health: player.health,
    max_health: player.maxHealth,
    xp: player.xp,
    level: player.level,
    caps: player.caps,
    inventory: player.inventory,
    storage: player.storage,
    location: player.location,
    opportunities: player.opportunities,
    recent_encounters: player.recentEncounters,
    active_mission: player.activeMission,
    updated_at: new Date().toISOString(),
  };
}
