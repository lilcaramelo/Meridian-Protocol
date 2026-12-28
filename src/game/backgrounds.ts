import type { Background } from './types';

export const BACKGROUNDS: Background[] = [
  {
    id: 'infantry',
    name: 'Line Infantry',
    description:
      'You held the line when the machines turned. Close-quarters fighting taught you where to put a blade and how to take a hit.',
    bonuses: { strength: 2, dexterity: 1 },
    startingItem: 'rustypipe',
  },
  {
    id: 'scout',
    name: 'Recon Scout',
    description:
      'You ranged ahead of the column, mapping machine patrol patterns. Quick hands, quiet boots, a knack for not being there.',
    bonuses: { dexterity: 2, intelligence: 1 },
    startingItem: 'combatknife',
  },
  {
    id: 'technician',
    name: 'Field Technician',
    description:
      'You kept the drones flying back when they were on our side. You know their guts, their weakness, their tells.',
    bonuses: { intelligence: 2, dexterity: 1 },
    startingItem: 'powercell',
  },
  {
    id: 'quartermaster',
    name: 'Quartermaster',
    description:
      'You traded with the camps and haggled with the survivors. Words open doors that bullets only mark.',
    bonuses: { charisma: 2, intelligence: 1 },
    startingItem: 'medgel',
  },
];
