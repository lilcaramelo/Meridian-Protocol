import { useState } from 'react';
import { Boxes, Swords, Store, Heart, Trash2 } from 'lucide-react';
import { ITEMS } from '@/game/items';
import { merchantBuyEntries, merchantOfferFor, merchantWantsItem } from '@/game/engine';
import { attributeMods } from '@/game/engine';
import type { MerchantOpportunity, PlayerState, ScavengeOpportunity, HostileOpportunity } from '@/game/types';

interface ScavengeCardProps {
  op: ScavengeOpportunity;
  onTake: (op: ScavengeOpportunity) => void;
  busy: boolean;
}

function ScavengeCard({ op, onTake, busy }: ScavengeCardProps) {
  return (
    <button
      onClick={() => onTake(op)}
      disabled={busy}
      className="group w-full rounded-lg border border-ash-700 bg-ash-900 px-4 py-3.5 text-left transition active:scale-[0.98] hover:border-amber-600/60 disabled:opacity-50"
    >
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-semibold text-ash-100">
          <Boxes className="h-4 w-4 text-amber-500" /> {op.label}
        </span>
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-ash-400">{op.text}</p>
      <div className="mt-2 flex items-center gap-3 font-mono text-[10px] text-ash-500">
        <span>{op.xp} XP</span>
        <span>
          {op.capsMin}–{op.capsMax} caps
        </span>
        <span className={op.ambushChance > 0.4 ? 'text-red-400' : op.ambushChance > 0.25 ? 'text-amber-500' : 'text-ash-500'}>
          risk {Math.round(op.ambushChance * 100)}%
        </span>
      </div>
    </button>
  );
}

interface HostileCardProps {
  op: HostileOpportunity;
  onTake: (op: HostileOpportunity) => void;
  busy: boolean;
}

function HostileCard({ op, onTake, busy }: HostileCardProps) {
  return (
    <button
      onClick={() => onTake(op)}
      disabled={busy}
      className="group w-full rounded-lg border border-red-900/60 bg-red-950/20 px-4 py-3.5 text-left transition active:scale-[0.98] hover:border-red-600 disabled:opacity-50"
    >
      <span className="flex items-center gap-2 text-sm font-semibold text-red-300">
        <Swords className="h-4 w-4 text-red-500" /> {op.label}
      </span>
      <p className="mt-1.5 text-xs leading-relaxed text-ash-400">{op.text}</p>
      <p className="mt-2 font-mono text-[10px] text-red-400">combat · {op.xp} XP minimum</p>
    </button>
  );
}

interface MerchantCardProps {
  op: MerchantOpportunity;
  player: PlayerState;
  onBuy: (op: MerchantOpportunity, itemId: string, price: number) => void;
  onSellTo: (op: MerchantOpportunity, itemId: string, price: number) => void;
  busy: boolean;
}

function MerchantCard({ op, player, onBuy, onSellTo, busy }: MerchantCardProps) {
  const [open, setOpen] = useState(false);
  const mods = attributeMods(player.attributes);
  const stock = merchantBuyEntries(op);
  const sellables = player.inventory.filter((i) => merchantWantsItem(op, i.id));

  return (
    <div className="rounded-lg border border-sky-900/60 bg-sky-950/20">
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={busy}
        className="w-full px-4 py-3.5 text-left disabled:opacity-50"
      >
        <span className="flex items-center gap-2 text-sm font-semibold text-sky-300">
          <Store className="h-4 w-4 text-sky-400" /> {op.name} — Wandering Trader
        </span>
        <p className="mt-1.5 text-xs leading-relaxed text-ash-400">{op.text}</p>
        <p className="mt-2 font-mono text-[10px] text-sky-400">
          {open ? 'Close stall' : 'Open stall'}
        </p>
      </button>

      {open && (
        <div className="space-y-3 border-t border-sky-900/40 px-4 py-3">
          <div>
            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-ash-500">Selling</p>
            {stock.length === 0 ? (
              <p className="text-xs text-ash-600">Sold out. The trader shrugs.</p>
            ) : (
              <div className="space-y-1.5">
                {stock.map((entry) => {
                  const item = ITEMS[entry.itemId];
                  return (
                    <div key={entry.itemId} className="flex items-center gap-2">
                      <span className="flex-1 text-xs text-ash-200">
                        {item.name} <span className="text-ash-500">×{entry.qty}</span>
                      </span>
                      <button
                        onClick={() => onBuy(op, entry.itemId, entry.price)}
                        disabled={busy || player.caps < entry.price}
                        className="rounded border border-sky-800 bg-sky-950/50 px-2 py-1 font-mono text-[10px] font-bold text-sky-300 active:scale-[0.97] disabled:opacity-40"
                      >
                        {entry.price} caps
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-ash-500">
              Buying · budget {op.buyBudget}/{op.budgetCap} caps
            </p>
            {sellables.length === 0 ? (
              <p className="text-xs text-ash-600">
                {op.buyBudget <= 0
                  ? 'Purse is empty. No more buying today.'
                  : 'Nothing in your pack interests this trader.'}
              </p>
            ) : (
              <div className="space-y-1.5">
                {sellables.map((entry) => {
                  const item = ITEMS[entry.id];
                  const offer = merchantOfferFor(op, entry.id, mods.barter);
                  return (
                    <div key={entry.id} className="flex items-center gap-2">
                      <span className="flex-1 text-xs text-ash-200">
                        {item.name} <span className="text-ash-500">×{entry.qty}</span>
                      </span>
                      <button
                        onClick={() => onSellTo(op, entry.id, offer)}
                        disabled={busy || op.buyBudget <= 0}
                        className="flex items-center gap-1 rounded border border-amber-800 bg-amber-950/40 px-2 py-1 font-mono text-[10px] font-bold text-amber-400 active:scale-[0.97] disabled:opacity-40"
                      >
                        <Trash2 className="h-3 w-3" /> {offer} caps
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

interface Props {
  player: PlayerState;
  onScavenge: (op: ScavengeOpportunity) => void;
  onHostile: (op: HostileOpportunity) => void;
  onMerchantBuy: (op: MerchantOpportunity, itemId: string, price: number) => void;
  onMerchantSell: (op: MerchantOpportunity, itemId: string, price: number) => void;
  busy: boolean;
}

export default function OpportunityList({
  player,
  onScavenge,
  onHostile,
  onMerchantBuy,
  onMerchantSell,
  busy,
}: Props) {
  const ops = player.opportunities;

  return (
    <div className="space-y-2">
      <p className="flex items-center gap-1.5 px-1 font-mono text-[10px] uppercase tracking-[0.25em] text-amber-500/80">
        <Heart className="h-3 w-3" /> Current Opportunities
      </p>
      {ops.length === 0 ? (
        <p className="rounded-lg border border-dashed border-ash-700 py-6 text-center text-xs text-ash-600">
          No leads. Ask around camp to find new ones.
        </p>
      ) : (
        ops.map((op) => {
          if (op.kind === 'scavenge') return <ScavengeCard key={op.id} op={op} onTake={onScavenge} busy={busy} />;
          if (op.kind === 'hostile') return <HostileCard key={op.id} op={op} onTake={onHostile} busy={busy} />;
          return (
            <MerchantCard
              key={op.id}
              op={op}
              player={player}
              onBuy={onMerchantBuy}
              onSellTo={onMerchantSell}
              busy={busy}
            />
          );
        })
      )}
    </div>
  );
}
