import type { EnemyDef } from './types';

export const ENEMIES: Record<string, EnemyDef> = {
  skitterdrone: {
    id: 'skitterdrone',
    name: 'Skitter Drone MK-II',
    description:
      'A spider-legged reconnaissance drone, its optical cluster twitching. Its targeting suite was never shut down — everything still registers as hostile.',
    health: 14,
    attackMin: 2,
    attackMax: 5,
    xp: 18,
    caps: 8,
    loot: [
      { itemId: 'scrap', qtyMin: 1, qtyMax: 2, weight: 60 },
      { itemId: 'powercell', qtyMin: 1, qtyMax: 1, weight: 30 },
      { itemId: 'actuator', qtyMin: 1, qtyMax: 1, weight: 10 },
    ],
  },
  sentryunit: {
    id: 'sentryunit',
    name: 'Sentry Unit V-7',
    description:
      'A humanoid war frame fused into a rusted guard post. When you step into the floodlight cone, the head snaps toward you with a hydraulic shriek.',
    health: 24,
    attackMin: 3,
    attackMax: 7,
    xp: 32,
    caps: 15,
    loot: [
      { itemId: 'scrap', qtyMin: 1, qtyMax: 3, weight: 50 },
      { itemId: 'powercell', qtyMin: 1, qtyMax: 2, weight: 30 },
      { itemId: 'servo', qtyMin: 1, qtyMax: 1, weight: 20 },
    ],
  },
  crawler: {
    id: 'crawler',
    name: 'Crawler Drone',
    description:
      'A half-track delivery chassis converted for mine-laying. It scuttles in circles dropping nothing — the warheads it carried are long dead, but the chassis still rams.',
    health: 18,
    attackMin: 2,
    attackMax: 6,
    xp: 24,
    caps: 10,
    loot: [
      { itemId: 'scrap', qtyMin: 2, qtyMax: 3, weight: 55 },
      { itemId: 'powercell', qtyMin: 1, qtyMax: 1, weight: 25 },
      { itemId: 'actuator', qtyMin: 1, qtyMax: 2, weight: 20 },
    ],
  },
  watchertank: {
    id: 'watchertank',
    name: 'Watcher Tank T-9',
    description:
      'An autonomous light tank with dead treads, its turret still tracking you through a cracked lens. The main gun is empty, but the coaxial autogun is not.',
    health: 34,
    attackMin: 4,
    attackMax: 9,
    xp: 48,
    caps: 26,
    loot: [
      { itemId: 'scrap', qtyMin: 2, qtyMax: 4, weight: 45 },
      { itemId: 'powercell', qtyMin: 1, qtyMax: 2, weight: 30 },
      { itemId: 'servo', qtyMin: 1, qtyMax: 2, weight: 25 },
    ],
  },
  hulkwalker: {
    id: 'hulkwalker',
    name: 'Hulk-Walker W-1',
    description:
      'A quadruped artillery walker, one leg crushed, dragging itself forward on actuators that scream like dying men. It was left here when the war ended. It never got the order.',
    health: 44,
    attackMin: 5,
    attackMax: 11,
    xp: 70,
    caps: 40,
    loot: [
      { itemId: 'scrap', qtyMin: 3, qtyMax: 5, weight: 40 },
      { itemId: 'powercell', qtyMin: 2, qtyMax: 3, weight: 30 },
      { itemId: 'servo', qtyMin: 1, qtyMax: 2, weight: 20 },
      { itemId: 'actuator', qtyMin: 2, qtyMax: 3, weight: 10 },
    ],
  },
};
