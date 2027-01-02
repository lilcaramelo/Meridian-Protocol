import { ITEMS } from './items';
import { ENEMIES } from './enemies';
import { BACKGROUNDS } from './backgrounds';
import { LOCATIONS, STARTING_LOCATION } from './locations';
import { ENCOUNTERS, ENCOUNTERS_BY_ID } from './encounters';
import { buyPrice, MERCHANT_NAMES } from './opportunities';
import type {
  ActiveMission,
  Attributes,
  CombatState,
  EncounterOpportunity,
  EnemyDef,
  InventoryItem,
  LootDef,
  MerchantOpportunity,
  MerchantStockEntry,
  Opportunity,
  PlayerState,
  ScavengeResult,
} from './types';

export type { CombatState, ScavengeResult };

export const XP_PER_LEVEL = 100;
export const OPPORTUNITY_COUNT = 4;
export const RECENT_MEMORY = 6;

export interface AttributeMods {
  melee: number;
  evade: number;
  crit: number;
  detect: number;
  barter: number;
}

export function attributeMods(attrs: Attributes): AttributeMods {
  return {
    melee: Math.floor((attrs.strength - 4) / 2),
    evade: Math.floor((attrs.dexterity - 4) / 2),
    crit: Math.floor((attrs.intelligence - 4) / 2),
    detect: Math.floor((attrs.intelligence - 4) / 2),
    barter: Math.floor((attrs.charisma - 4) / 2),
  };
}

export function xpForNextLevel(level: number): number {
  return XP_PER_LEVEL * level;
}

export function rollLoot(table: LootDef[]): { itemId: string; qty: number } | null {
  const total = table.reduce((sum, entry) => sum + entry.weight, 0);
  if (total <= 0) return null;
  let roll = Math.random() * total;
  for (const entry of table) {
    roll -= entry.weight;
    if (roll <= 0) {
      const qty = entry.qtyMin + Math.floor(Math.random() * (entry.qtyMax - entry.qtyMin + 1));
      return { itemId: entry.itemId, qty };
    }
  }
  return null;
}

export function addItem(inventory: InventoryItem[], itemId: string, qty: number): InventoryItem[] {
  const next = inventory.map((item) => ({ ...item }));
  const existing = next.find((i) => i.id === itemId);

  if (existing) {
    existing.qty += qty;
  } else {
    next.push({ id: itemId, qty });
  }

  return next;
}

export function removeItem(inventory: InventoryItem[], itemId: string, qty: number): InventoryItem[] {
  const next: InventoryItem[] = [];
  for (const item of inventory) {
    if (item.id === itemId) {
      if (item.qty - qty > 0) next.push({ ...item, qty: item.qty - qty });
    } else {
      next.push({ ...item });
    }
  }
  return next;
}

export function inventoryValue(inventory: InventoryItem[]): number {
  return inventory.reduce((sum, entry) => sum + (ITEMS[entry.id]?.value ?? 0) * entry.qty, 0);
}

export function applyXp(player: PlayerState, xp: number): { level: number; xp: number; levelsGained: number } {
  let level = player.level;
  let newXp = player.xp + xp;
  let levelsGained = 0;
  while (newXp >= xpForNextLevel(level)) {
    newXp -= xpForNextLevel(level);
    level += 1;
    levelsGained += 1;
  }
  return { level, xp: newXp, levelsGained };
}

export function levelUpStats(player: PlayerState): { maxHealth: number; health: number } {
  const maxHealth = player.maxHealth + 6;
  return { maxHealth, health: Math.min(player.maxHealth + 6, player.health + 6) };
}

function makeOppId(): string {
  return `opp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

// Level scaling: encounters above the player's level are weighted down, not
// excluded outright — rare/large encounters stay possible but uncommon.
function levelWeight(encounterWeight: number, encounterLevel: number, playerLevel: number): number {
  const gap = encounterLevel - playerLevel;
  if (gap <= 0) return encounterWeight;
  return Math.max(1, Math.round(encounterWeight / (gap * 3)));
}

export function rollEncounterOpportunities(player: PlayerState, locationId: string, count: number): EncounterOpportunity[] {
  const location = LOCATIONS[locationId];
  if (!location) return [];
  const eligible = ENCOUNTERS.filter(
    (e) => e.locations.includes(locationId) && e.minLevel <= player.level,
  );
  if (eligible.length === 0) return [];
  const recent = new Set(player.recentEncounters);
  const picked: EncounterOpportunity[] = [];
  const pool = [...eligible];
  const targetCount = Math.min(count, pool.length);
  for (let i = 0; i < targetCount && pool.length > 0; i++) {
    const weighted = pool.map((e) => {
      const base = levelWeight(e.weight, e.minLevel, player.level);
      return { e, w: recent.has(e.id) ? base * 0.3 : base };
    });
    const total = weighted.reduce((s, x) => s + x.w, 0);
    let roll = Math.random() * total;
    let chosen = weighted[0].e;
    for (const entry of weighted) {
      roll -= entry.w;
      if (roll <= 0) {
        chosen = entry.e;
        break;
      }
    }
    const idx = pool.findIndex((e) => e.id === chosen.id);
    pool.splice(idx, 1);
    picked.push({
      kind: 'encounter',
      id: makeOppId(),
      locationId,
      encounterId: chosen.id,
      label: chosen.name,
      text: chosen.description,
      category: chosen.category,
      successChance: chosen.successChance,
      minLevel: chosen.minLevel,
      resolved: false,
    });
  }
  return picked;
}

export function rollOpportunities(player: PlayerState): Opportunity[] {
  const location = LOCATIONS[player.location] ?? LOCATIONS[STARTING_LOCATION];
  const mods = attributeMods(player.attributes);
  const opportunities: Opportunity[] = [];

  const scavengeTemplates = [...location.scavenge];
  const hostilePool = [...location.enemyPool];

  // 0-2 classic scavenge opportunities from distinct templates
  const scavengeCount = Math.floor(Math.random() * 3); // 0, 1, or 2
  for (let i = 0; i < scavengeCount && scavengeTemplates.length > 0; i++) {
    const idx = Math.floor(Math.random() * scavengeTemplates.length);
    const template = scavengeTemplates.splice(idx, 1)[0];
    opportunities.push({
      kind: 'scavenge',
      id: makeOppId(),
      locationId: location.id,
      label: template.label,
      text: template.text,
      templateId: template.id,
      lootTable: template.lootTable,
      capsMin: template.capsMin,
      capsMax: template.capsMax,
      xp: template.xp,
      ambushChance: template.ambushChance,
      enemyPool: template.enemyPool,
    });
  }

  // 0-1 plain hostile contact
  if (hostilePool.length > 0 && Math.random() < 0.55) {
    const enemyId = hostilePool[Math.floor(Math.random() * hostilePool.length)];
    opportunities.push({
      kind: 'hostile',
      id: makeOppId(),
      locationId: location.id,
      label: HOSTILE_LABELS[enemyId] ?? 'Investigate Contact',
      text: HOSTILE_TEXTS[enemyId] ?? 'Movement in the ruins. Deliberate. Mechanical.',
      enemyId,
      xp: 10,
    });
  }

  // 1-3 encounters from the repository
  const encounterCount = 1 + Math.floor(Math.random() * 3);
  opportunities.push(...rollEncounterOpportunities(player, location.id, encounterCount));

  // chance of a wandering merchant with budget, stock, and specialty
  if (Math.random() < location.merchantChance) {
    opportunities.push(generateMerchantOpportunity(location.id, mods.barter));
  }

  // shuffle so categories interleave, then cap
  for (let i = opportunities.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [opportunities[i], opportunities[j]] = [opportunities[j], opportunities[i]];
  }
  return opportunities.slice(0, OPPORTUNITY_COUNT);
}

export const HOSTILE_LABELS: Record<string, string> = {
  skitterdrone: 'Hunt the Skitter Drone',
  sentryunit: 'Engage the Sentry Unit',
  crawler: 'Destroy the Crawler',
  watchertank: 'Ambush the Watcher Tank',
  hulkwalker: 'Challenge the Hulk-Walker',
};

export const HOSTILE_TEXTS: Record<string, string> = {
  skitterdrone: 'A spider-legged shape paces you between the ruins, optics flaring. It has already decided you are a target.',
  sentryunit: 'A guard post floodlight snaps on. The sentry welded to it steps forward, hydraulics shrieking.',
  crawler: 'Mine-laying tracks chew through the dust toward you. The payload is dead. The chassis is not.',
  watchertank: 'A cracked lens swivels in your direction. Treads that should be dead begin to turn.',
  hulkwalker: 'The ground shudders. A quadruped walker drags its crushed leg through the rubble, actuators screaming. It never got the order to stop.',
};

const MERCHANT_SPECIALTIES: { name: string; buys: string[]; sells: string[]; blurb: string }[] = [
  {
    name: 'Electronics Dealer',
    buys: ['circuitry', 'powercell', 'servo'],
    sells: ['stim', 'medgel', 'combatknife'],
    blurb: 'Sells medical supplies and a good blade. Pays for circuitry, cells, servos.',
  },
  {
    name: 'Field Medic',
    buys: ['fabric', 'metalscrap'],
    sells: ['medgel', 'stim', 'ration'],
    blurb: 'Trades medicine for cloth and metal.',
  },
  {
    name: 'Gun Smith',
    buys: ['mechparts', 'metalscrap'],
    sells: ['combatknife', 'scraprifle', 'rustypipe'],
    blurb: 'Sells iron. Buys mechanical parts and scrap metal.',
  },
  {
    name: 'Component Runner',
    buys: ['circuitry', 'mechparts'],
    sells: ['powercell', 'kevlarvest', 'stim'],
    blurb: 'Moves small lots of rare parts. Interested in circuitry and mech parts.',
  },
];

export function generateMerchantOpportunity(locationId: string, charismaMod: number): MerchantOpportunity {
  const spec = MERCHANT_SPECIALTIES[Math.floor(Math.random() * MERCHANT_SPECIALTIES.length)];
  const name = `${spec.name} — ${MERCHANT_NAMES[Math.floor(Math.random() * MERCHANT_NAMES.length)]}`;
  const budgetCap = 60 + Math.floor(Math.random() * 60);
  const stockCount = 2 + Math.floor(Math.random() * 2);
  const shuffledSells = [...spec.sells].sort(() => Math.random() - 0.5);
  const stock: MerchantStockEntry[] = shuffledSells.slice(0, stockCount).map((itemId) => ({
    itemId,
    qty: itemId === 'medgel' || itemId === 'ration' ? 2 + Math.floor(Math.random() * 3) : 1,
    price: buyPrice(ITEMS[itemId]?.value ?? 10, charismaMod),
  }));
  return {
    kind: 'merchant',
    id: makeOppId(),
    locationId,
    name,
    text: `A trader is working the ruins. ${spec.blurb} Stock and budget are what they are — this is not a general store.`,
    stock,
    buyBudget: budgetCap,
    budgetCap,
    buys: spec.buys,
  };
}

export function merchantBuyEntries(op: MerchantOpportunity): MerchantStockEntry[] {
  return op.stock.filter((entry) => entry.qty > 0);
}

export function merchantWantsItem(op: MerchantOpportunity, itemId: string): boolean {
  return op.buyBudget > 0 && op.buys.includes(itemId) && Boolean(ITEMS[itemId]?.raw);
}

export function merchantOfferFor(op: MerchantOpportunity, itemId: string, charismaMod: number): number {
  const base = Math.max(1, Math.round((ITEMS[itemId]?.value ?? 1) / 2));
  return Math.min(op.buyBudget, base + Math.max(0, charismaMod));
}

export function hubVendorStock(player: PlayerState): MerchantStockEntry[] {
  const mods = attributeMods(player.attributes);
  return [
    { itemId: 'medgel', qty: 5, price: buyPrice(ITEMS.medgel.value, mods.barter) },
    { itemId: 'ration', qty: 5, price: buyPrice(ITEMS.ration.value, mods.barter) },
    { itemId: 'combatknife', qty: 2, price: buyPrice(ITEMS.combatknife.value, mods.barter) },
    { itemId: 'rustypipe', qty: 3, price: buyPrice(ITEMS.rustypipe.value, mods.barter) },
    { itemId: 'scraprifle', qty: 1, price: buyPrice(ITEMS.scraprifle.value, mods.barter) },
    { itemId: 'kevlarvest', qty: 1, price: buyPrice(ITEMS.kevlarvest.value, mods.barter) },
  ];
}

export const HUB_VENDOR_NAME = 'Quartermaster Hale';
export { ENEMIES, ENCOUNTERS_BY_ID };

export interface CombatEvent {
  text: string;
  kind: 'you' | 'enemy' | 'info' | 'victory' | 'defeat' | 'danger' | 'loot' | 'system';
}

export function playerAttack(combat: CombatState, player: PlayerState): {
  combat: CombatState;
  events: CombatEvent[];
  enemyDefeated: boolean;
} {
  const mods = attributeMods(player.attributes);
  const weapon = player.inventory.find((i) => ITEMS[i.id]?.type === 'weapon');
  const weaponPower = weapon ? ITEMS[weapon.id].power ?? 0 : 1;
  const events: CombatEvent[] = [];
  const baseDamage = weaponPower + 2 + Math.max(0, mods.melee);
  const wasCovered = combat.coverActive;
  const coverHit = wasCovered && Math.random() < 0.75;
  const isCrit = Math.random() < 0.1 + mods.crit * 0.03;
  let damage = Math.max(1, baseDamage + Math.floor(Math.random() * 4) - 1 + (isCrit ? Math.ceil(baseDamage / 2) : 0));
  if (coverHit) damage *= 3;
  const enemyHealth = combat.enemyHealth - damage;
  if (coverHit) {
    events.push({
      text: `You break from cover and land a devastating shot — ${damage} damage to the ${combat.enemy.name}.`,
      kind: 'you',
    });
  } else {
    events.push({
      text: isCrit
        ? `Critical hit! Your ${weapon ? ITEMS[weapon.id].name : 'fists'} tear into the ${combat.enemy.name} for ${damage} damage.`
        : `You strike the ${combat.enemy.name} with your ${weapon ? ITEMS[weapon.id].name : 'fists'} for ${damage} damage.`,
      kind: 'you',
    });
  }
  const enemyDefeated = enemyHealth <= 0;
  if (enemyDefeated) {
    events.push({ text: `The ${combat.enemy.name} collapses in a shower of sparks.`, kind: 'victory' });
  }
  return {
    combat: { ...combat, enemyHealth, round: combat.round + 1, coverActive: false },
    events,
    enemyDefeated,
  };
}

export function takeCover(combat: CombatState): {
  combat: CombatState;
  events: CombatEvent[];
} {
  return {
    combat: { ...combat, coverActive: true },
    events: [
      {
        text: 'You dive behind cover, weapon braced. High evasion this round — but your next attack only pays off if you connect from it.',
        kind: 'info',
      },
    ],
  };
}

export function enemyAttack(
  combat: CombatState,
  player: PlayerState,
): { health: number; events: CombatEvent[]; playerDefeated: boolean } {
  const mods = attributeMods(player.attributes);
  const events: CombatEvent[] = [];
  const dodgeChance = 0.08 + mods.evade * 0.03 + (combat.coverActive ? 0.35 : 0);
  const dodge = Math.random() < dodgeChance;
  if (dodge) {
    events.push({
      text: combat.coverActive
        ? `The ${combat.enemy.name} fires — the rounds spark off the cover you're tucked behind.`
        : `The ${combat.enemy.name} lunges — you twist aside at the last instant.`,
      kind: 'info',
    });
    return { health: player.health, events, playerDefeated: false };
  }
  const damage = Math.max(
    1,
    combat.enemy.attackMin + Math.floor(Math.random() * (combat.enemy.attackMax - combat.enemy.attackMin + 1)) - Math.max(0, mods.evade),
  );
  const health = player.health - damage;
  events.push({ text: `The ${combat.enemy.name} hits you for ${damage} damage.`, kind: 'enemy' });
  const playerDefeated = health <= 0;
  if (playerDefeated) {
    events.push({ text: 'Your vision goes dark. Everything stops.', kind: 'defeat' });
  }
  return { health, events, playerDefeated };
}

export function combatRewards(enemy: EnemyDef, player: PlayerState): {
  xp: number;
  caps: number;
  loot: { itemId: string; qty: number }[];
} {
  const barter = attributeMods(player.attributes).barter;
  const caps = enemy.caps + Math.floor(Math.random() * 6) + Math.max(0, barter);
  const loot: { itemId: string; qty: number }[] = [];
  for (const entry of enemy.loot) {
    if (Math.random() * 100 < entry.weight / 2) {
      loot.push({
        itemId: entry.itemId,
        qty: entry.qtyMin + Math.floor(Math.random() * (entry.qtyMax - entry.qtyMin + 1)),
      });
    }
  }
  return { xp: enemy.xp, caps, loot };
}

export function newPlayerState(playerKey: string, name: string, backgroundId: string, attrs: Attributes): PlayerState {
  const maxHealth = 18 + attrs.strength * 2;
  const bg = BACKGROUNDS.find((b) => b.id === backgroundId) ?? BACKGROUNDS[0];
  const fresh: PlayerState = {
    id: '',
    playerKey,
    name,
    background: bg.id,
    attributes: attrs,
    health: maxHealth,
    maxHealth,
    xp: 0,
    level: 1,
    caps: 10,
    inventory: [{ id: bg.startingItem, qty: 1 }],
    storage: [],
    location: STARTING_LOCATION,
    opportunities: [],
    recentEncounters: [],
    activeMission: null,
  };
  fresh.opportunities = rollOpportunities(fresh);
  return fresh;
}

export const FREE_HEAL_PROMPT = 'The doc patches you up. Company owes you that much.';

export const MISSIONS = [
  {
    id: 'scrap_run',
    name: 'Scrap Run',
    giver: 'Quartermaster Hale',
    description: 'The motor pool runs on salvage. Bring me 5 units of any raw materials and the company settles in caps.',
    goal: 5,
    rewardCaps: 60,
    rewardXp: 40,
  },
  {
    id: 'parts_detail',
    name: 'Circuit Detail',
    giver: 'Doc Marlow',
    description: 'My auto-docs burn through circuitry. 3 circuit boards and I keep you in stims.',
    goal: 3,
    rewardCaps: 80,
    rewardXp: 55,
  },
] as const;

export function missionReward(mission: ActiveMission): { rewardCaps: number; rewardXp: number } | null {
  const def = MISSIONS.find((m) => m.id === mission.id);
  if (!def) return null;
  return { rewardCaps: def.rewardCaps, rewardXp: def.rewardXp };
}
