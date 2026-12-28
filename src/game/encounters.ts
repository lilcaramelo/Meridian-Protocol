import type { EncounterDef } from './types';

export const MATERIAL_IDS = ['metalscrap', 'circuitry', 'fabric', 'mechparts'] as const;

export const ENCOUNTERS: EncounterDef[] = [
  {
    id: 'abandoned_convoy',
    name: 'Abandoned Military Convoy',
    category: 'scavenge',
    description:
      'A destroyed military convoy sits along the roadside. Several supply containers remain intact, but robotic activity has been detected nearby.',
    rarity: 'common',
    weight: 20,
    successChance: 0.6,
    minLevel: 1,
    locations: ['outpost', 'convoy', 'quarry'],
    rewards: {
      xp: 20,
      capsMin: 10,
      capsMax: 30,
      loot: [
        { itemId: 'ration', qtyMin: 1, qtyMax: 2, weight: 35 },
        { itemId: 'scrap', qtyMin: 2, qtyMax: 4, weight: 30 },
        { itemId: 'medgel', qtyMin: 1, qtyMax: 1, weight: 20 },
        { itemId: 'kevlarvest', qtyMin: 1, qtyMax: 1, weight: 10 },
      ],
    },
    failure: {
      damageMin: 4,
      damageMax: 9,
      followUp: 'drone_reinforcements',
      text: 'A tripwire of dead wire sings — the convoy still has an alarm running.',
    },
  },
  {
    id: 'overgrown_cache',
    name: 'Forgotten Weapons Cache',
    category: 'scavenge',
    description:
      'A supply cache sealed under a collapsed walkway, marker stencil still legible: 4TH SUPPLY. The lock is rusted but the door is sound.',
    rarity: 'uncommon',
    weight: 12,
    successChance: 0.55,
    minLevel: 1,
    locations: ['outpost', 'quarry', 'convoy'],
    rewards: {
      xp: 26,
      capsMin: 15,
      capsMax: 40,
      loot: [
        { itemId: 'combatknife', qtyMin: 1, qtyMax: 1, weight: 30 },
        { itemId: 'stim', qtyMin: 1, qtyMax: 1, weight: 30 },
        { itemId: 'scraprifle', qtyMin: 1, qtyMax: 1, weight: 15 },
        { itemId: 'powercell', qtyMin: 1, qtyMax: 2, weight: 25 },
      ],
    },
    failure: {
      damageMin: 3,
      damageMax: 7,
      loseItemId: 'scrap',
      loseQty: 2,
      text: 'The ceiling girder shifts as you pry the door. You get out with less than you came in with.',
    },
  },
  {
    id: 'robot_patrol',
    name: 'Robotic Patrol Route',
    category: 'combat',
    description:
      'You spot a two-machine patrol walking a fixed route between wrecked hulls. You could pick the fight on your terms — or double back.',
    rarity: 'common',
    weight: 18,
    successChance: 0.65,
    minLevel: 1,
    locations: ['outpost', 'quarry', 'convoy'],
    rewards: {
      xp: 30,
      capsMin: 12,
      capsMax: 28,
      loot: [
        { itemId: 'scrap', qtyMin: 2, qtyMax: 3, weight: 45 },
        { itemId: 'powercell', qtyMin: 1, qtyMax: 1, weight: 35 },
        { itemId: 'servo', qtyMin: 1, qtyMax: 1, weight: 20 },
      ],
    },
    failure: {
      damageMin: 5,
      damageMax: 10,
      followUp: 'drone_reinforcements',
      text: 'The patrol clocks you first. You take fire breaking contact.',
    },
  },
  {
    id: 'drone_reinforcements',
    name: 'Robotic Reinforcements',
    category: 'combat',
    description:
      'The noise drew more of them. A second wave of machines closes in through the wreckage — no scavenge this time, only the fight.',
    rarity: 'common',
    weight: 15,
    successChance: 0.5,
    minLevel: 1,
    locations: ['outpost', 'quarry', 'convoy'],
    rewards: {
      xp: 40,
      capsMin: 18,
      capsMax: 38,
      loot: [
        { itemId: 'scrap', qtyMin: 2, qtyMax: 5, weight: 40 },
        { itemId: 'servo', qtyMin: 1, qtyMax: 2, weight: 30 },
        { itemId: 'actuator', qtyMin: 1, qtyMax: 1, weight: 15 },
      ],
    },
    failure: {
      damageMin: 6,
      damageMax: 12,
      text: 'You barely disengage. The machines do not pursue beyond their territory.',
    },
  },
  {
    id: 'wounded_survivor',
    name: 'Wounded Survivor',
    category: 'npc',
    description:
      'A survivor lies in the lee of a flipped truck, leg bound with a stripped inner tube. "Lost my pack to the machines," she rasps. "Help me reach the outpost road and what\'s left is yours."',
    rarity: 'uncommon',
    weight: 10,
    successChance: 0.7,
    minLevel: 1,
    locations: ['outpost', 'quarry', 'convoy'],
    rewards: {
      xp: 22,
      capsMin: 14,
      capsMax: 32,
      loot: [
        { itemId: 'dogtags', qtyMin: 1, qtyMax: 1, weight: 40 },
        { itemId: 'medgel', qtyMin: 1, qtyMax: 1, weight: 35 },
      ],
    },
    failure: {
      damageMin: 0,
      damageMax: 0,
      text: 'You carry her as far as the crossroads before she gives out. She waves you off. Nothing gained, nothing lost.',
    },
  },
  {
    id: 'info_broker',
    name: 'Information Broker',
    category: 'npc',
    description:
      'A thin man in a patched company coat sits on a crate like a throne. "Routes, patrol times, what the drones guard. I sell, I don\'t give." He\'ll trade what he knows for salvage.',
    rarity: 'rare',
    weight: 6,
    successChance: 0.75,
    minLevel: 2,
    locations: ['outpost', 'convoy'],
    rewards: {
      xp: 30,
      capsMin: 25,
      capsMax: 55,
      loot: [
        { itemId: 'powercell', qtyMin: 1, qtyMax: 2, weight: 40 },
        { itemId: 'stim', qtyMin: 1, qtyMax: 1, weight: 30 },
      ],
    },
    failure: {
      damageMin: 0,
      damageMax: 0,
      text: 'He reads your empty pockets at a glance. "Come back when you have something to trade, contractor."',
    },
  },
  {
    id: 'scavenger_skirmish',
    name: 'Scavenger Skirmish',
    category: 'combat',
    description:
      'Two scavengers are fighting over a stripped supply drop — and you are the third party neither of them saw. You could wade in and take the field.',
    rarity: 'uncommon',
    weight: 12,
    successChance: 0.6,
    minLevel: 1,
    locations: ['convoy', 'quarry'],
    rewards: {
      xp: 34,
      capsMin: 16,
      capsMax: 36,
      loot: [
        { itemId: 'scrap', qtyMin: 2, qtyMax: 4, weight: 40 },
        { itemId: 'medgel', qtyMin: 1, qtyMax: 1, weight: 30 },
        { itemId: 'combatknife', qtyMin: 1, qtyMax: 1, weight: 15 },
      ],
    },
    failure: {
      damageMin: 5,
      damageMax: 10,
      loseItemId: 'scrap',
      loseQty: 2,
      text: 'The scavengers fight dirtier than the machines. They take your salvage as a toll and melt into the ruins.',
    },
  },
  {
    id: 'research_shack',
    name: 'Abandoned Research Facility',
    category: 'scavenge',
    description:
      'A survey shack with solar panels long dead, stenciled RESEARCH — 7. The door seal is intact. Something inside still hums.',
    rarity: 'rare',
    weight: 8,
    successChance: 0.5,
    minLevel: 2,
    locations: ['quarry', 'convoy'],
    rewards: {
      xp: 45,
      capsMin: 25,
      capsMax: 60,
      loot: [
        { itemId: 'powercell', qtyMin: 2, qtyMax: 3, weight: 35 },
        { itemId: 'servo', qtyMin: 1, qtyMax: 2, weight: 30 },
        { itemId: 'actuator', qtyMin: 1, qtyMax: 1, weight: 20 },
        { itemId: 'stim', qtyMin: 1, qtyMax: 2, weight: 15 },
      ],
    },
    failure: {
      damageMin: 6,
      damageMax: 12,
      followUp: 'drone_reinforcements',
      text: 'The hum is a charge cycle. The facility\'s custodian drone comes off its cradle at you.',
    },
  },
  {
    id: 'deserters',
    name: 'Military Deserters',
    category: 'npc',
    description:
      'Three soldiers in stripped-down kit hunker under a tarp. "We served. We stopped." Their sergeant eyes your gear. "Salvage for supplies, contractor. One trade, no trouble."',
    rarity: 'uncommon',
    weight: 10,
    successChance: 0.7,
    minLevel: 1,
    locations: ['outpost', 'convoy'],
    rewards: {
      xp: 24,
      capsMin: 12,
      capsMax: 30,
      loot: [
        { itemId: 'ration', qtyMin: 1, qtyMax: 2, weight: 40 },
        { itemId: 'kevlarvest', qtyMin: 1, qtyMax: 1, weight: 20 },
      ],
    },
    failure: {
      damageMin: 0,
      damageMax: 0,
      text: 'The parley sours. They melt into the ruins and you let them go — starting a war with three rifles for a can of peaches isn\'t the trade you came for.',
    },
  },
  {
    id: 'smugglers',
    name: 'Smuggler Pickup',
    category: 'trade',
    description:
      'A fast car with a rebuilt engine idles in the shadow of an overpass. The driver leans out. "Parts, cells, servos. I pay better than the companies and ask nothing at all."',
    rarity: 'uncommon',
    weight: 10,
    successChance: 0.8,
    minLevel: 1,
    locations: ['convoy', 'quarry', 'outpost'],
    rewards: {
      xp: 18,
      capsMin: 20,
      capsMax: 45,
    },
    failure: {
      damageMin: 0,
      damageMax: 0,
      text: 'The driver clocks a machine signal on the wind and guns it. You\'re left in the dust with your salvage.',
    },
  },
  {
    id: 'enemy_outpost',
    name: 'Machine Outpost',
    category: 'combat',
    description:
      'The machines have wired a junction into a strongpoint — barrels, sandbags, a powered floodlight. The salvage inside is worth the assault. The defenses are up to it.',
    rarity: 'rare',
    weight: 7,
    successChance: 0.45,
    minLevel: 3,
    locations: ['quarry', 'convoy'],
    rewards: {
      xp: 60,
      capsMin: 30,
      capsMax: 70,
      loot: [
        { itemId: 'actuator', qtyMin: 1, qtyMax: 2, weight: 35 },
        { itemId: 'servo', qtyMin: 1, qtyMax: 2, weight: 35 },
        { itemId: 'scraprifle', qtyMin: 1, qtyMax: 1, weight: 15 },
      ],
    },
    failure: {
      damageMin: 8,
      damageMax: 14,
      text: 'The strongpoint holds. You fall back under fire, leaving blood in the sand.',
    },
  },
  {
    id: 'supply_shipment',
    name: 'Unsecured Equipment Shipment',
    category: 'scavenge',
    description:
      'A pallet of company gear sits where its escort stopped moving, shrink-wrap gone, crates open to the road. Nobody has claimed it yet. Nobody alive, anyway.',
    rarity: 'common',
    weight: 15,
    successChance: 0.65,
    minLevel: 1,
    locations: ['outpost', 'convoy'],
    rewards: {
      xp: 24,
      capsMin: 12,
      capsMax: 34,
      loot: [
        { itemId: 'scrap', qtyMin: 2, qtyMax: 4, weight: 35 },
        { itemId: 'ration', qtyMin: 1, qtyMax: 2, weight: 30 },
        { itemId: 'medgel', qtyMin: 1, qtyMax: 1, weight: 20 },
        { itemId: 'rustypipe', qtyMin: 1, qtyMax: 1, weight: 15 },
      ],
    },
    failure: {
      damageMin: 3,
      damageMax: 8,
      text: 'A crawler drone is bedded under the pallet, dormant until your shadow crosses it. You keep your feet and little else.',
    },
  },
];

export const ENCOUNTERS_BY_ID: Record<string, EncounterDef> = Object.fromEntries(
  ENCOUNTERS.map((e) => [e.id, e]),
);

export const RARITY_STYLES: Record<string, { label: string; color: string }> = {
  common: { label: 'Common', color: 'text-ash-400' },
  uncommon: { label: 'Uncommon', color: 'text-emerald-400' },
  rare: { label: 'Rare', color: 'text-amber-400' },
};
