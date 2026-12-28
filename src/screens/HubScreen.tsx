import { useState } from 'react';
import {
  HeartPulse,
  ScrollText,
  Store,
  Wrench,
  Warehouse,
  ArrowUpDown,
} from 'lucide-react';
import { ITEMS } from '@/game/items';
import { HUB_VENDOR_NAME, hubVendorStock, MISSIONS } from '@/game/engine';
import {
  canDismantle,
  dismantleOutputs,
  dismantleValueEstimate,
  salvageSellPrice,
} from '@/game/dismantling';
import type { ActiveMission, PlayerState } from '@/game/types';

interface Props {
  player: PlayerState;
  onHeal: () => void;
  onBuy: (itemId: string, price: number) => void;
  onSell: (itemId: string, price: number) => void;
  onDismantle: (itemId: string) => void;
  onDeposit: (itemId: string) => void;
  onWithdraw: (itemId: string) => void;
  onAcceptMission: (missionId: string) => void;
  onTurnInMission: () => void;
  busy: boolean;
}

type Sub = 'doc' | 'exchange' | 'dismantle' | 'storage' | 'missions' | 'vendor';

const SUBS: { id: Sub; label: string; icon: typeof HeartPulse }[] = [
  { id: 'doc', label: 'Doctor', icon: HeartPulse },
  { id: 'exchange', label: 'Exchange', icon: ArrowUpDown },
  { id: 'dismantle', label: 'Dismantle', icon: Wrench },
  { id: 'storage', label: 'Storage', icon: Warehouse },
  { id: 'missions', label: 'Missions', icon: ScrollText },
  { id: 'vendor', label: 'Vendor', icon: Store },
];

function Row({
  icon,
  title,
  detail,
  actionLabel,
  onAction,
  disabled,
  tone = 'default',
}: {
  icon?: React.ReactNode;
  title: React.ReactNode;
  detail: React.ReactNode;
  actionLabel: string;
  onAction: () => void;
  disabled?: boolean;
  tone?: 'default' | 'good' | 'warn';
}) {
  const toneCls =
    tone === 'good'
      ? 'border-emerald-800 bg-emerald-950/40 text-emerald-400'
      : tone === 'warn'
        ? 'border-amber-700 bg-amber-950/40 text-amber-400'
        : 'border-ash-600 bg-ash-950 text-ash-300';
  return (
    <div className="flex items-center gap-3 rounded-lg border border-ash-800 bg-ash-900 px-3 py-2.5">
      {icon}
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-ash-100">{title}</div>
        <div className="text-[10px] text-ash-500">{detail}</div>
      </div>
      <button
        onClick={onAction}
        disabled={disabled}
        className={`shrink-0 rounded border px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition active:scale-[0.97] disabled:opacity-40 ${toneCls}`}
      >
        {actionLabel}
      </button>
    </div>
  );
}

export default function HubScreen({
  player,
  onHeal,
  onBuy,
  onSell,
  onDismantle,
  onDeposit,
  onWithdraw,
  onAcceptMission,
  onTurnInMission,
  busy,
}: Props) {
  const [subTab, setSubTab] = useState<Sub>('doc');
  const stock = hubVendorStock(player);
  const canHeal = player.health < player.maxHealth;
  const dismantlables = player.inventory.filter((i) => canDismantle(i.id));
  const sellables = player.inventory.filter((i) => ITEMS[i.id]?.raw);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {SUBS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setSubTab(id)}
            className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-3 transition-colors ${
              subTab === id
                ? 'border-amber-500 bg-amber-500/10 text-amber-400'
                : 'border-ash-700 bg-ash-900 text-ash-400'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span className="font-mono text-[10px] uppercase tracking-wider">{label}</span>
          </button>
        ))}
      </div>

      {subTab === 'doc' && (
        <div className="rounded-lg border border-ash-700 bg-ash-900 p-4">
          <p className="font-mono text-sm font-bold text-ash-100">Medical Station — Doc Marlow</p>
          <p className="mt-2 text-sm leading-relaxed text-ash-400">
            "Sit down before you fall down. Company pays me to keep contractors breathing."
          </p>
          <button
            onClick={onHeal}
            disabled={!canHeal || busy}
            className="mt-4 w-full rounded-md bg-emerald-700 py-2.5 font-mono text-xs font-bold uppercase tracking-widest text-ash-50 transition active:scale-[0.98] disabled:opacity-40"
          >
            {canHeal ? 'Get Patched Up — Free' : 'Already in one piece'}
          </button>
        </div>
      )}

      {subTab === 'exchange' && (
        <div className="space-y-3">
          <div className="rounded-lg border border-ash-700 bg-ash-900 p-4">
            <p className="font-mono text-sm font-bold text-ash-100">Salvage Exchange</p>
            <p className="mt-2 text-sm leading-relaxed text-ash-400">
              "Raw materials only. Processed salvage, circuitry, fabric, mech parts — that's the trade.
              Gear goes through the dismantling station first."
            </p>
          </div>
          {sellables.length === 0 ? (
            <p className="rounded-lg border border-dashed border-ash-700 py-4 text-center text-xs text-ash-600">
              No raw materials in your pack. Dismantle gear into materials, or scavenge for salvage.
            </p>
          ) : (
            <div className="space-y-2">
              {sellables.map((entry) => {
                const item = ITEMS[entry.id];
                const price = salvageSellPrice(entry.id);
                return (
                  <Row
                    key={entry.id}
                    icon={<ArrowUpDown className="h-4 w-4 shrink-0 text-amber-500" />}
                    title={
                      <>
                        {item.name} <span className="font-mono text-[10px] text-ash-500">×{entry.qty}</span>
                      </>
                    }
                    detail={`${price} caps each · ${item.raw ? 'raw material' : 'equipment'}`}
                    actionLabel={`Sell 1 — ${price}`}
                    onAction={() => onSell(entry.id, price)}
                    disabled={busy}
                    tone="good"
                  />
                );
              })}
            </div>
          )}
        </div>
      )}

      {subTab === 'dismantle' && (
        <div className="space-y-3">
          <div className="rounded-lg border border-ash-700 bg-ash-900 p-4">
            <p className="font-mono text-sm font-bold text-ash-100">Dismantling Station</p>
            <p className="mt-2 text-sm leading-relaxed text-ash-400">
              Break down weapons, armor, and recovered components into raw materials. What comes out
              depends on what goes in.
            </p>
          </div>
          {dismantlables.length === 0 ? (
            <p className="rounded-lg border border-dashed border-ash-700 py-4 text-center text-xs text-ash-600">
              Nothing in your pack that can be broken down.
            </p>
          ) : (
            <div className="space-y-2">
              {dismantlables.map((entry) => {
                const item = ITEMS[entry.id];
                const outputs = dismantleOutputs(entry.id);
                return (
                  <Row
                    key={entry.id}
                    icon={<Wrench className="h-4 w-4 shrink-0 text-sky-400" />}
                    title={
                      <>
                        {item.name} <span className="font-mono text-[10px] text-ash-500">×{entry.qty}</span>
                      </>
                    }
                    detail={
                      <>
                        yields{' '}
                        {outputs.map((o, i) => (
                          <span key={o.itemId}>
                            {i > 0 && ', '}
                            {o.qty}× {ITEMS[o.itemId]?.name}
                          </span>
                        ))}{' '}
                        · ≈{dismantleValueEstimate(entry.id)} caps in materials
                      </>
                    }
                    actionLabel="Dismantle 1"
                    onAction={() => onDismantle(entry.id)}
                    disabled={busy}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}

      {subTab === 'storage' && (
        <div className="space-y-3">
          <div className="rounded-lg border border-ash-700 bg-ash-900 p-4">
            <p className="font-mono text-sm font-bold text-ash-100">Storage Locker</p>
            <p className="mt-2 text-sm leading-relaxed text-ash-400">
              Park gear here between runs. Stored items are safe and weigh nothing on the road.
            </p>
          </div>
          <div>
            <p className="mb-2 px-1 font-mono text-[10px] uppercase tracking-[0.25em] text-ash-500">Your Pack</p>
            {player.inventory.length === 0 ? (
              <p className="rounded-lg border border-dashed border-ash-700 py-3 text-center text-xs text-ash-600">Pack is empty.</p>
            ) : (
              <div className="space-y-2">
                {player.inventory.map((entry) => (
                  <Row
                    key={entry.id}
                    icon={<Warehouse className="h-4 w-4 shrink-0 text-ash-500" />}
                    title={
                      <>
                        {ITEMS[entry.id]?.name ?? entry.id}{' '}
                        <span className="font-mono text-[10px] text-ash-500">×{entry.qty}</span>
                      </>
                    }
                    detail="deposit to locker"
                    actionLabel="Store 1"
                    onAction={() => onDeposit(entry.id)}
                    disabled={busy}
                  />
                ))}
              </div>
            )}
          </div>
          {player.storage.length > 0 && (
            <div>
              <p className="mb-2 px-1 font-mono text-[10px] uppercase tracking-[0.25em] text-ash-500">In Locker</p>
              <div className="space-y-2">
                {player.storage.map((entry) => (
                  <Row
                    key={entry.id}
                    icon={<Warehouse className="h-4 w-4 shrink-0 text-amber-500" />}
                    title={
                      <>
                        {ITEMS[entry.id]?.name ?? entry.id}{' '}
                        <span className="font-mono text-[10px] text-ash-500">×{entry.qty}</span>
                      </>
                    }
                    detail="withdraw to pack"
                    actionLabel="Take 1"
                    onAction={() => onWithdraw(entry.id)}
                    disabled={busy}
                    tone="warn"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === 'missions' && (
        <div className="space-y-3">
          <div className="rounded-lg border border-ash-700 bg-ash-900 p-4">
            <p className="font-mono text-sm font-bold text-ash-100">Mission Board</p>
            <p className="mt-2 text-sm leading-relaxed text-ash-400">
              Contracts posted by company staff. One at a time — finish a job before taking another.
            </p>
          </div>
          {player.activeMission ? (
            <ActiveMissionCard mission={player.activeMission} onTurnIn={onTurnInMission} busy={busy} />
          ) : (
            MISSIONS.map((m) => (
              <div key={m.id} className="rounded-lg border border-ash-800 bg-ash-900 px-3 py-3">
                <p className="text-sm font-semibold text-ash-100">{m.name}</p>
                <p className="mt-0.5 font-mono text-[10px] text-ash-500">posted by {m.giver}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-ash-400">{m.description}</p>
                <p className="mt-2 font-mono text-[10px] text-amber-400">
                  reward: {m.rewardCaps} caps · {m.rewardXp} XP
                </p>
                <button
                  onClick={() => onAcceptMission(m.id)}
                  disabled={busy}
                  className="mt-2.5 w-full rounded border border-amber-700 bg-amber-950/50 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-400 active:scale-[0.97] disabled:opacity-40"
                >
                  Accept Contract
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {subTab === 'vendor' && (
        <div className="space-y-3">
          <div className="rounded-lg border border-ash-700 bg-ash-900 p-4">
            <p className="font-mono text-sm font-bold text-ash-100">{HUB_VENDOR_NAME}</p>
            <p className="mt-2 text-sm leading-relaxed text-ash-400">
              "Gear's inventoried, prices are fixed. Charisma gets you a better rate — loyalty doesn't."
            </p>
          </div>
          <div className="space-y-2">
            {stock.map((entry) => {
              const item = ITEMS[entry.itemId];
              const afford = player.caps >= entry.price;
              return (
                <Row
                  key={entry.itemId}
                  icon={<Store className="h-4 w-4 shrink-0 text-amber-500" />}
                  title={item.name}
                  detail={`${item.type === 'weapon' ? `ATK +${item.power}` : item.type === 'consumable' ? `HP +${item.power}` : item.type} · ×${entry.qty} available`}
                  actionLabel={`${entry.price} caps`}
                  onAction={() => onBuy(entry.itemId, entry.price)}
                  disabled={!afford || busy}
                  tone="good"
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function ActiveMissionCard({
  mission,
  onTurnIn,
  busy,
}: {
  mission: ActiveMission;
  onTurnIn: () => void;
  busy: boolean;
}) {
  const def = MISSIONS.find((m) => m.id === mission.id);
  if (!def) return null;
  const done = mission.progress >= mission.goal;
  return (
    <div className="rounded-lg border border-amber-700/50 bg-amber-950/20 px-3 py-3">
      <p className="text-sm font-semibold text-ash-100">{def.name}</p>
      <p className="mt-0.5 font-mono text-[10px] text-ash-500">active contract · {def.giver}</p>
      <p className="mt-1.5 text-xs leading-relaxed text-ash-400">{def.description}</p>
      <div className="mt-2 h-1.5 overflow-hidden rounded bg-ash-800">
        <div
          className="h-full bg-amber-500 transition-all duration-300"
          style={{ width: `${Math.min(100, (mission.progress / mission.goal) * 100)}%` }}
        />
      </div>
      <p className="mt-1 font-mono text-[10px] text-ash-400">
        progress {mission.progress}/{mission.goal}
      </p>
      <button
        onClick={onTurnIn}
        disabled={busy || !done}
        className="mt-2.5 w-full rounded bg-emerald-700 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ash-50 active:scale-[0.97] disabled:opacity-40"
      >
        {done ? `Turn In — ${def.rewardCaps} caps` : 'Objectives incomplete'}
      </button>
    </div>
  );
}
