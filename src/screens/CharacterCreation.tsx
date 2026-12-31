import { useState } from 'react';
import { Crosshair, Hand, Heart, Brain, Users, ChevronRight } from 'lucide-react';
import { BACKGROUNDS } from '@/game/backgrounds';
import type { AttributeKey } from '@/game/types';

const ATTR_INFO: { key: AttributeKey; label: string; icon: typeof Crosshair; blurb: string }[] = [
  { key: 'strength', label: 'Strength', icon: Heart, blurb: 'Melee damage, carrying power, base health' },
  { key: 'dexterity', label: 'Dexterity', icon: Hand, blurb: 'Dodging, evasion, speed in a firefight' },
  { key: 'intelligence', label: 'Intelligence', icon: Brain, blurb: 'Critical hits, spotting ambushes early' },
  { key: 'charisma', label: 'Charisma', icon: Users, blurb: 'Better prices, better salvage deals' },
];

interface Props {
  onCreate: (name: string, backgroundId: string, attrs: Record<AttributeKey, number>) => Promise<boolean>;
  saveError?: string | null;
}

export default function CharacterCreation({ onCreate, saveError }: Props) {
  const [name, setName] = useState('');
  const [backgroundId, setBackgroundId] = useState(BACKGROUNDS[0].id);
  const [points, setPoints] = useState(6);
  const [attrs, setAttrs] = useState<Record<AttributeKey, number>>({
    strength: 4,
    dexterity: 4,
    intelligence: 4,
    charisma: 4,
  });
  const [busy, setBusy] = useState(false);

  const bg = BACKGROUNDS.find((b) => b.id === backgroundId)!;

  const change = (key: AttributeKey, delta: number) => {
    setAttrs((prev) => {
      const next = prev[key] + delta;
      if (next < 3 || next > 9) return prev;
      if (delta > 0 && points <= 0) return prev;
      setPoints((p) => p - delta);
      return { ...prev, [key]: next };
    });
  };

  const submit = async () => {
    if (!name.trim() || busy) return;
    setBusy(true);
    const ok = await onCreate(name.trim(), backgroundId, attrs);
    if (!ok) setBusy(false);
  };

  return (
    <div className="min-h-dvh bg-ash-950 text-ash-100">
      <div className="mx-auto max-w-md px-4 pt-8 pb-28">
        <div className="mb-6">
          <p className="font-mono text-xs tracking-[0.3em] text-amber-500/80 uppercase">Enlistment Terminal</p>
          <h1 className="mt-1 font-mono text-2xl font-bold tracking-tight text-ash-50">CREATE YOUR OPERATIVE</h1>
          <p className="mt-2 text-sm leading-relaxed text-ash-400">
            The companies don't ask where you served. They ask what you can still do.
          </p>
        </div>

        <label className="block mb-5">
          <span className="mb-1 block font-mono text-xs uppercase tracking-wider text-ash-400">Call Sign</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
            placeholder="e.g. Vasquez"
            className="w-full rounded-md border border-ash-700 bg-ash-900 px-3 py-2.5 font-mono text-ash-100 placeholder:text-ash-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </label>

        <div className="mb-6">
          <span className="mb-2 block font-mono text-xs uppercase tracking-wider text-ash-400">Military Background</span>
          <div className="space-y-2">
            {BACKGROUNDS.map((b) => (
              <button
                key={b.id}
                onClick={() => setBackgroundId(b.id)}
                className={`w-full rounded-md border px-3 py-3 text-left transition-colors ${
                  backgroundId === b.id
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-ash-700 bg-ash-900 hover:border-ash-500'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-semibold text-ash-100">{b.name}</span>
                  {backgroundId === b.id && <ChevronRight className="h-4 w-4 text-amber-500" />}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ash-400">{b.description}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {Object.entries(b.bonuses).map(([k, v]) => (
                    <span key={k} className="rounded bg-ash-800 px-1.5 py-0.5 font-mono text-[10px] text-emerald-400">
                      +{v} {k.slice(0, 3).toUpperCase()}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-ash-400">Attributes</span>
            <span className="font-mono text-xs text-amber-500">{points} pts left</span>
          </div>
          <div className="space-y-2">
            {ATTR_INFO.map(({ key, label, icon: Icon, blurb }) => {
              const bonus = bg.bonuses[key] ?? 0;
              return (
                <div key={key} className="flex items-center gap-3 rounded-md border border-ash-700 bg-ash-900 px-3 py-2">
                  <Icon className="h-4 w-4 shrink-0 text-amber-500" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-semibold text-ash-100">{label}</span>
                      {bonus > 0 && <span className="font-mono text-[10px] text-emerald-400">+{bonus} bg</span>}
                    </div>
                    <p className="truncate text-[10px] text-ash-500">{blurb}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => change(key, -1)}
                      className="h-7 w-7 rounded border border-ash-600 font-mono text-ash-300 active:bg-ash-800"
                    >
                      −
                    </button>
                    <span className="w-6 text-center font-mono text-sm font-bold text-ash-50">{attrs[key]}</span>
                    <button
                      onClick={() => change(key, 1)}
                      className="h-7 w-7 rounded border border-ash-600 font-mono text-ash-300 active:bg-ash-800"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-ash-800 bg-ash-950/95 p-4 backdrop-blur">
        <div className="mx-auto max-w-md">
          <button
            onClick={submit}
            disabled={!name.trim() || busy}
            className="w-full rounded-md bg-amber-600 py-3 font-mono text-sm font-bold uppercase tracking-widest text-ash-950 transition active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100"
          >
            {busy ? 'Deploying...' : 'Deploy to Meridian'}
          </button>
          {saveError && (
  <p className="mt-2 text-center text-sm text-red-500">
    {saveError}
  </p>
)}
        </div>
      </div>
    </div>
  );
}
