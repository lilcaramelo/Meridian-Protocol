import { ITEMS } from './items';
import type { ItemDef } from './types';

export interface DismantleRecipe {
  outputs: { itemId: string; qty: number }[];
}

// Dismantling yields depend on what the item is, not a flat value.
// Weapons/armor break into materials; machines parts stay raw.
export const DISMANTLE_TABLE: Record<string, DismantleRecipe> = {
  rustypipe: { outputs: [{ itemId: 'metalscrap', qty: 2 }] },
  combatknife: { outputs: [{ itemId: 'metalscrap', qty: 3 }, { itemId: 'fabric', qty: 1 }] },
  scraprifle: { outputs: [{ itemId: 'metalscrap', qty: 4 }, { itemId: 'mechparts', qty: 2 }, { itemId: 'circuitry', qty: 1 }] },
  kevlarvest: { outputs: [{ itemId: 'fabric', qty: 3 }, { itemId: 'metalscrap', qty: 1 }] },
  medgel: { outputs: [{ itemId: 'fabric', qty: 1 }, { itemId: 'circuitry', qty: 1 }] },
  stim: { outputs: [{ itemId: 'circuitry', qty: 2 }] },
  ration: { outputs: [{ itemId: 'fabric', qty: 1 }] },
  dogtags: { outputs: [{ itemId: 'metalscrap', qty: 1 }] },
  powercell: { outputs: [{ itemId: 'circuitry', qty: 2 }] },
  servo: { outputs: [{ itemId: 'mechparts', qty: 2 }, { itemId: 'metalscrap', qty: 1 }] },
  actuator: { outputs: [{ itemId: 'mechparts', qty: 2 }, { itemId: 'circuitry', qty: 1 }] },
};

export function canDismantle(itemId: string): boolean {
  const item = ITEMS[itemId];
  return Boolean(item && !item.raw && DISMANTLE_TABLE[itemId]);
}

export function dismantleOutputs(itemId: string): { itemId: string; qty: number }[] {
  const recipe = DISMANTLE_TABLE[itemId];
  if (!recipe) return [];
  return recipe.outputs.map((o) => ({ ...o }));
}

export function dismantleValueEstimate(itemId: string): number {
  return dismantleOutputs(itemId).reduce(
    (sum, o) => sum + (ITEMS[o.itemId]?.value ?? 0) * o.qty,
    0,
  );
}

export const SALVAGE_EXCHANGE_PRICES: Record<string, number> = {
  metalscrap: 3,
  circuitry: 14,
  fabric: 8,
  mechparts: 11,
};

export function salvageSellPrice(itemId: string): number {
  if (SALVAGE_EXCHANGE_PRICES[itemId] !== undefined) return SALVAGE_EXCHANGE_PRICES[itemId];
  const item = ITEMS[itemId];
  return Math.max(1, Math.round((item?.value ?? 1) / 2));
}

export function isSalvageExchangeSellable(itemId: string): boolean {
  const item: ItemDef | undefined = ITEMS[itemId];
  return Boolean(item?.raw);
}
