import { Hammer, Hand, Heart, Brain, Users, Map as MapIcon, RotateCcw } from 'lucide-react';
import { BACKGROUNDS } from '@/game/backgrounds';
import { LOCATIONS } from '@/game/locations';
import { ITEMS } from '@/game/items';
import { attributeMods, xpForNextLevel } from '@/game/engine';
import type { PlayerState } from '@/game/types';

interface Props {
  player: PlayerState;
  onRest: () => void;
  onReset: () => void;
  onTravel: (locationId: string) => void;
  busy: boolean;
}

const ATTR_ROWS = [
  { key: 'strength' as const, label: 'Strength', icon: Hammer, detail: 'Melee damage, base health' },
  { key: 'dexterity' as const, label: 'Dexterity', icon: Hand, detail: 'Evasion, falling back' },
  { key: 'intelligence' as const, label: 'Intelligence', icon: Brain, detail: 'Crit chance, ambush awareness' },
  { key: 'charisma' as const, label: 'Charisma', icon: Users, detail: 'Barter returns on kills' },
];

export default function CharacterSheetScreen({ player, onRest, onReset, onTravel, busy }: Props) {
  const bg = BACKGROUNDS.find((b) => b.id === player.background);
  const mods = attributeMods(player.attributes);
  const xpNeed = xpForNextLevel(player.level);
  const restPrice = 15;
  const canRest = player.caps >= restPrice && player.health < player.maxHealth;

  return (
    <div className="space-y-4 p-4 pb-28">
      <div className="rounded-lg border border-ash-700 bg-ash-900 p-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-amber-500/80">Service Record</p>
        <h2 className="mt-1 font-mono text-xl font-bold text-ash-50">{player.name}</h2>
        <p className="text-sm text-ash-400">{bg?.name ?? 'Drifter'}</p>
        <p className="mt-2 text-xs leading-relaxed text-ash-500">{bg?.description}</p>
        <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs">
          <div className="rounded bg-ash-950 px-3 py-2">
            <span className="text-ash-500">Level</span>
            <span className="float-right font-bold text-ash-100">{player.level}</span>
          </div>
          <div className="rounded bg-ash-950 px-3 py-2">
            <span className="text-ash-500">Next level</span>
            <span className="float-right font-bold text-ash-100">
              {player.xp}/{xpNeed}
            </span>
          </div>
          <div className="rounded bg-ash-950 px-3 py-2">
            <span className="text-ash-500">Melee mod</span>
            <span className="float-right font-bold text-emerald-400">
              {mods.melee >= 0 ? `+${mods.melee}` : mods.melee}
            </span>
          </div>
          <div className="rounded bg-ash-950 px-3 py-2">
            <span className="text-ash-500">Evade mod</span>
            <span className="float-right font-bold text-emerald-400">
              {mods.evade >= 0 ? `+${mods.evade}` : mods.evade}
            </span>
          </div>
        </div>
      </div>

      <div>
        <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-ash-500">Attributes</p>
        <div className="space-y-2">
          {ATTR_ROWS.map(({ key, label, icon: Icon, detail }) => (
            <div key={key} className="flex items-center gap-3 rounded-lg border border-ash-800 bg-ash-900 px-3 py-2.5">
              <Icon className="h-4 w-4 text-amber-500" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-ash-100">{label}</p>
                <p className="text-[10px] text-ash-500">{detail}</p>
              </div>
              <span className="font-mono text-lg font-bold text-ash-50">{player.attributes[key]}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-ash-500">Travel</p>
        <div className="space-y-2">
          {Object.values(LOCATIONS).map((loc) => (
            <button
              key={loc.id}
              onClick={() => onTravel(loc.id)}
              disabled={busy || loc.id === player.location}
              className="flex w-full items-center gap-3 rounded-lg border border-ash-800 bg-ash-900 px-3 py-3 text-left transition active:scale-[0.98] hover:border-amber-600/60 disabled:opacity-40"
            >
              <MapIcon className="h-4 w-4 text-amber-500" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-ash-100">{loc.name}</p>
                <p className="text-[10px] text-ash-500">
                  {loc.id === player.location ? 'Current position' : 'Travel here'}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={onRest}
          disabled={!canRest || busy}
          className="rounded-lg border border-emerald-800 bg-emerald-950/50 py-3 font-mono text-xs font-bold uppercase tracking-wider text-emerald-400 transition active:scale-[0.98] disabled:opacity-40"
        >
          Rest — {restPrice} caps
        </button>
        <button
          onClick={onReset}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-red-900/60 bg-red-950/40 py-3 font-mono text-xs font-bold uppercase tracking-wider text-red-400 transition active:scale-[0.98]"
        >
          <RotateCcw className="h-3.5 w-3.5" /> New Operative
        </button>
      </div>
    </div>
  );
}
