import { Shield, Crosshair, FlaskConical, PackageOpen, CircleDollarSign } from 'lucide-react';
import { ITEMS } from '@/game/items';
import { inventoryValue } from '@/game/engine';
import type { PlayerState } from '@/game/types';

interface Props {
  player: PlayerState;
  onUse: (itemId: string) => void;
  busy: boolean;
}

const TYPE_ICON = {
  weapon: Crosshair,
  armor: Shield,
  consumable: FlaskConical,
  misc: PackageOpen,
} as const;

export default function InventoryScreen({ player, onUse, busy }: Props) {
  const value = inventoryValue(player.inventory);

  return (
    <div className="space-y-4 p-4 pb-28">
      <div className="flex items-center justify-between rounded-lg border border-amber-800/50 bg-amber-950/30 px-4 py-3">
        <div className="flex items-center gap-2">
          <CircleDollarSign className="h-4 w-4 text-amber-500" />
          <span className="font-mono text-sm font-bold text-amber-400">{player.caps} caps</span>
        </div>
        <span className="font-mono text-[10px] text-ash-500">pack value ≈ {value} caps</span>
      </div>

      <p className="rounded-lg border border-dashed border-ash-700 px-3 py-2.5 text-center font-mono text-[10px] leading-relaxed text-ash-500">
        Gear can be sold to traders you meet in the field, or raw salvage at the outpost quartermaster.
      </p>

      {player.inventory.length === 0 ? (
        <div className="rounded-lg border border-dashed border-ash-700 py-10 text-center">
          <PackageOpen className="mx-auto h-8 w-8 text-ash-600" />
          <p className="mt-3 text-sm text-ash-500">Your pack is empty.</p>
          <p className="text-xs text-ash-600">Scavenge the ruins to fill it.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {player.inventory.map((entry) => {
            const item = ITEMS[entry.id];
            if (!item) return null;
            const Icon = TYPE_ICON[item.type];
            const usable = item.type === 'consumable';
            return (
              <div key={entry.id} className="rounded-lg border border-ash-800 bg-ash-900 px-3 py-3">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded bg-ash-950 p-1.5">
                    <Icon className="h-4 w-4 text-amber-500" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-semibold text-ash-100">{item.name}</span>
                      {entry.qty > 1 && <span className="font-mono text-[10px] text-ash-500">×{entry.qty}</span>}
                      {item.type === 'weapon' && (
                        <span className="font-mono text-[10px] text-red-400">ATK +{item.power}</span>
                      )}
                      {item.type === 'consumable' && (
                        <span className="font-mono text-[10px] text-emerald-400">HP +{item.power}</span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-ash-500">{item.description}</p>
                    <p className="mt-1 font-mono text-[10px] text-ash-600">worth ~{item.value} caps</p>
                  </div>
                </div>
                {usable && (
                  <button
                    onClick={() => onUse(entry.id)}
                    disabled={busy || player.health >= player.maxHealth}
                    className="mt-2.5 w-full rounded border border-emerald-800 bg-emerald-950/50 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-400 active:scale-[0.97] disabled:opacity-40"
                  >
                    Use (+{item.power} HP)
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
