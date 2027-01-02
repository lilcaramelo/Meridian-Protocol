import { ITEMS } from './items';
import type { MerchantOpportunity, ScavengeOpportunity, ScavengeTemplate } from './types';

export const MERCHANT_NAMES = [
  'Patch Reyes',
  'Sable',
  'Old Krieg',
  'The Vulture',
  'Corporal Noon',
  'Whistler',
  'Ash Compton',
];

export const MERCHANT_OPENERS = [
  'A scavenger caravan has rolled into the area. The trader waves you over, crate lid propped open — "Buying components, selling iron. Reasonable, given the roads."',
  'A wandering merchant has set up under a tarp of woven seatbelts. "You look like you find things. I look like I pay for them."',
  'A company runner with a pack-frame of traded goods is resting by the road. "Stims and steel, friend. Before I move on."',
  'A trader with a mule-cart of salvage flags you down. "Prices are fair and my patience is not."',
];

export const SELLABLE_ITEMS = new Set(['scrap']);

export const SELL_PRICE_DIVISOR = 2;

export function buyPrice(itemValue: number, charismaMod: number): number {
  const discount = Math.max(0, charismaMod) * 3;
  return Math.max(1, Math.round(itemValue * 1.2) - discount);
}

export function generateMerchant(
  locationId: string,
  charismaMod: number,
  stockPool: string[],
  id: string,
  buys: string[],
): MerchantOpportunity {
  const name = MERCHANT_NAMES[Math.floor(Math.random() * MERCHANT_NAMES.length)];
  const opener = MERCHANT_OPENERS[Math.floor(Math.random() * MERCHANT_OPENERS.length)];
  const budgetCap = 60 + Math.floor(Math.random() * 60);
  const stockCount = 2 + Math.floor(Math.random() * 3);
  const shuffled = [...stockPool].sort(() => Math.random() - 0.5);
  const stock = shuffled.slice(0, stockCount).map((itemId) => {
    const value = ITEMS[itemId]?.value ?? 10;
    return {
      itemId,
      qty: itemId === 'medgel' || itemId === 'ration' ? 2 + Math.floor(Math.random() * 3) : 1,
      price: buyPrice(value, charismaMod),
    };
  });
  return {
    kind: 'merchant',
    id,
    locationId,
    name,
    text: opener,
    stock,
    buys,
    buyBudget: budgetCap,
    budgetCap,
  };
}

export function generateHostile(locationId: string, enemyPool: string[], id: string): {
  kind: 'hostile';
  id: string;
  locationId: string;
  label: string;
  text: string;
  enemyId: string;
  xp: number;
} {
  const enemyId = enemyPool[Math.floor(Math.random() * enemyPool.length)];
  return {
    kind: 'hostile',
    id,
    locationId,
    label: HOSTILE_LABELS[enemyId] ?? 'Investigate Contact',
    text: HOSTILE_TEXTS[enemyId] ?? 'Movement in the ruins. Deliberate. Mechanical.',
    enemyId,
    xp: 10,
  };
}

export function generateScavenge(
  locationId: string,
  templates: ScavengeTemplate[],
  id: string,
): ScavengeOpportunity | null {
  const template = templates[Math.floor(Math.random() * templates.length)];
  if (!template) return null;
  return {
    kind: 'scavenge',
    id,
    locationId,
    label: template.label,
    text: template.text,
    templateId: template.id,
    lootTable: template.lootTable,
    capsMin: template.capsMin,
    capsMax: template.capsMax,
    xp: template.xp,
    ambushChance: template.ambushChance,
    enemyPool: template.enemyPool,
  };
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
