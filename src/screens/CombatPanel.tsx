import { Shield, Swords, Heart, Footprints } from 'lucide-react';
import type { CombatEvent, CombatState } from '@/game/engine';

interface Props {
  combat: CombatState;
  events: CombatEvent[];
  playerHealth: number;
  playerMaxHealth: number;
  onAttack: () => void;
  onCover: () => void;
  onFlee: () => void;
  busy: boolean;
}

export default function CombatPanel({
  combat,
  events,
  playerHealth,
  playerMaxHealth,
  onAttack,
  onCover,
  onFlee,
  busy,
}: Props) {
  const enemy = combat.enemy;
  const hpPct = Math.max(0, (combat.enemyHealth / enemy.health) * 100);
  const myPct = Math.max(0, (playerHealth / playerMaxHealth) * 100);

  return (
    <div className="rounded-lg border border-red-900/60 bg-ash-900/90 shadow-[0_0_24px_rgba(0,0,0,0.6)]">
      <div className="border-b border-red-900/40 px-4 py-3">
        <div className="flex items-center gap-2">
          <Swords className="h-4 w-4 text-red-500" />
          <h3 className="font-mono text-sm font-bold uppercase tracking-widest text-red-400">Hostile Contact</h3>
          <span className="ml-auto font-mono text-[10px] text-ash-500">RND {combat.round}</span>
        </div>
        <p className="mt-2 font-mono text-sm font-bold text-ash-100">{enemy.name}</p>
        <p className="mt-1 text-xs leading-relaxed text-ash-400">{enemy.description}</p>
        <div className="mt-2 h-1.5 overflow-hidden rounded bg-ash-800">
          <div className="h-full bg-red-600 transition-all duration-300" style={{ width: `${hpPct}%` }} />
        </div>
      </div>

      <div className="max-h-44 space-y-1.5 overflow-y-auto px-4 py-3">
        {events.map((e, i) => (
          <p
            key={i}
            className={`text-xs leading-relaxed ${
              e.kind === 'you'
                ? 'text-emerald-400'
                : e.kind === 'enemy'
                  ? 'text-red-400'
                  : e.kind === 'victory'
                    ? 'text-amber-400 font-semibold'
                    : e.kind === 'defeat'
                      ? 'text-red-500 font-bold'
                      : 'text-ash-300'
            }`}
          >
            {e.text}
          </p>
        ))}
      </div>

      <div className="border-t border-ash-800 px-4 py-3">
        <div className="mb-3 flex items-center gap-2">
          <Heart className="h-3.5 w-3.5 text-red-400" />
          <div className="h-1.5 flex-1 overflow-hidden rounded bg-ash-800">
            <div className="h-full bg-emerald-600 transition-all duration-300" style={{ width: `${myPct}%` }} />
          </div>
          <span className="font-mono text-[10px] text-ash-400">
            {playerHealth}/{playerMaxHealth}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={onAttack}
            disabled={busy || combat.coverActive}
            className="flex items-center justify-center gap-1.5 rounded-md bg-red-700 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-ash-50 transition active:scale-[0.97] disabled:opacity-50"
          >
            <Swords className="h-3.5 w-3.5" /> Attack
          </button>
          <button
            onClick={onCover}
            disabled={busy || combat.coverActive}
            className={`flex items-center justify-center gap-1.5 rounded-md py-2.5 font-mono text-xs font-bold uppercase tracking-wider transition active:scale-[0.97] disabled:opacity-50 ${
              combat.coverActive
                ? 'border border-sky-500 bg-sky-500/20 text-sky-300'
                : 'border border-sky-700 bg-sky-950/50 text-sky-300'
            }`}
          >
            <Shield className="h-3.5 w-3.5" /> {combat.coverActive ? 'Covered' : 'Cover'}
          </button>
          <button
            onClick={onFlee}
            disabled={busy}
            className="flex items-center justify-center gap-1.5 rounded-md border border-ash-600 bg-ash-800 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-ash-200 transition active:scale-[0.97] disabled:opacity-50"
          >
            <Footprints className="h-3.5 w-3.5" /> Fall Back
          </button>
        </div>
        <p className="mt-2 text-center font-mono text-[10px] text-ash-600">
          {combat.coverActive
            ? 'In cover: high evasion · next attack has a high chance of 3× damage'
            : 'Cover: trade your next attack for defense, then strike ×3'}
        </p>
      </div>
    </div>
  );
}
