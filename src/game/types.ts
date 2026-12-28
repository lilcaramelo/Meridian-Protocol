export type AttributeKey = 'strength' | 'dexterity' | 'intelligence' | 'charisma';

export interface Attributes {
  strength: number;
  dexterity: number;
  intelligence: number;
  charisma: number;
}

export interface InventoryItem {
  id: string;
  qty: number;
}

export interface PlayerState {
  id: string;
  playerKey: string;
  name: string;
  background: string;
  attributes: Attributes;
  health: number;
  maxHealth: number;
  xp: number;
  level: number;
  caps: number;
  inventory: InventoryItem[];
  storage: InventoryItem[];
  location: string;
  opportunities: Opportunity[];
  recentEncounters: string[];
  activeMission: ActiveMission | null;
}

export interface Background {
  id: string;
  name: string;
  description: string;
  bonuses: Partial<Attributes>;
  startingItem: string;
}

export interface ItemDef {
  id: string;
  name: string;
  description: string;
  type: 'weapon' | 'armor' | 'consumable' | 'misc';
  power?: number;
  value: number;
  raw?: boolean;
}

export interface LootDef {
  itemId: string;
  qtyMin: number;
  qtyMax: number;
  weight: number;
}

export interface EnemyDef {
  id: string;
  name: string;
  description: string;
  health: number;
  attackMin: number;
  attackMax: number;
  xp: number;
  caps: number;
  loot: LootDef[];
}

export interface ScavengeTemplate {
  id: string;
  label: string;
  text: string;
  lootTable: LootDef[];
  capsMin: number;
  capsMax: number;
  xp: number;
  ambushChance: number;
  enemyPool: string[];
}

export interface LocationDef {
  id: string;
  name: string;
  description: string;
  isHub?: boolean;
  scavenge: ScavengeTemplate[];
  enemyPool: string[];
  merchantChance: number;
}

export interface MerchantStockEntry {
  itemId: string;
  qty: number;
  price: number;
}

export interface ScavengeOpportunity {
  kind: 'scavenge';
  id: string;
  locationId: string;
  label: string;
  text: string;
  templateId: string;
  lootTable: LootDef[];
  capsMin: number;
  capsMax: number;
  xp: number;
  ambushChance: number;
  enemyPool: string[];
}

export interface HostileOpportunity {
  kind: 'hostile';
  id: string;
  locationId: string;
  label: string;
  text: string;
  enemyId: string;
  xp: number;
}

export interface MerchantOpportunity {
  kind: 'merchant';
  id: string;
  locationId: string;
  name: string;
  text: string;
  stock: MerchantStockEntry[];
  buyBudget: number;
  budgetCap: number;
  buys: string[];
}

export interface EncounterOpportunity {
  kind: 'encounter';
  id: string;
  locationId: string;
  encounterId: string;
  label: string;
  text: string;
  category: EncounterCategory;
  successChance: number;
  minLevel: number;
  resolved: boolean;
}

export type Opportunity = ScavengeOpportunity | HostileOpportunity | MerchantOpportunity | EncounterOpportunity;

export type EncounterCategory = 'combat' | 'npc' | 'trade' | 'scavenge';

export type Rarity = 'common' | 'uncommon' | 'rare';

export interface EncounterRewards {
  xp?: number;
  capsMin?: number;
  capsMax?: number;
  loot?: LootDef[];
}

export interface EncounterConsequence {
  damageMin?: number;
  damageMax?: number;
  loseItemId?: string;
  loseQty?: number;
  followUp?: string;
  text?: string;
}

export interface EncounterDef {
  id: string;
  name: string;
  category: EncounterCategory;
  description: string;
  rarity: Rarity;
  weight: number;
  successChance: number;
  minLevel: number;
  locations: string[];
  rewards: EncounterRewards;
  failure: EncounterConsequence;
  followUp?: string;
  merchantStock?: string[];
}

export interface ActiveMission {
  id: string;
  progress: number;
  goal: number;
}

export interface CombatState {
  enemy: EnemyDef;
  enemyHealth: number;
  round: number;
  coverActive: boolean;
  opportunityId?: string;
}

export interface ScavengeResult {
  text: string;
  itemId?: string;
  qty?: number;
  caps?: number;
  xp?: number;
  ambush?: EnemyDef;
}
