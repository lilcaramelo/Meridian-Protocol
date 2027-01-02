import { useMemo } from 'react';
import { Package, MapPin, RefreshCw } from 'lucide-react';
import { LOCATIONS } from '@/game/locations';
import { ITEMS } from '@/game/items';
import type { HostileOpportunity, MerchantOpportunity, PlayerState, ScavengeOpportunity } from '@/game/types';
import type { CombatEvent, CombatState } from '@/game/engine';
import CombatPanel from './CombatPanel';
import OpportunityList from './OpportunityList';
import HubScreen from './HubScreen';

interface Props {
  player: PlayerState;
  log: { text: string; kind: string }[];
  onScavenge: (op: ScavengeOpportunity) => void;
  onHostile: (op: HostileOpportunity) => void;
  onMerchantBuy: (op: MerchantOpportunity, itemId: string, price: number) => void;
  onMerchantSell: (op: MerchantOpportunity, itemId: string, price: number) => void;
  onRefresh: () => void;
  onHubHeal: () => void;
  onHubBuy: (itemId: string, price: number) => void;
  onHubSell: (itemId: string, price: number) => void;
  onDismantle: (itemId: string) => void;
  onDeposit: (itemId: string) => void;
  onWithdraw: (itemId: string) => void;
  onAcceptMission: (missionId: string) => void;
  onTurnInMission: () => void;
  combat: CombatState | null;
  combatEvents: CombatEvent[];
  attack: () => void;
  cover: () => void;
  flee: () => void;
  onOpenInventory: () => void;
  busy: boolean;
}

const KIND_STYLES: Record<string, string> = {
  loot: 'text-emerald-400',
  danger: 'text-red-400',
  info: 'text-ash-300',
  system: 'text-amber-400',
};

export default function ExplorationScreen({
  player,
  log,
  onScavenge,
  onHostile,
  onMerchantBuy,
  onMerchantSell,
  onRefresh,
  onHubHeal,
  onHubBuy,
  onHubSell,
  onDismantle,
  onDeposit,
  onWithdraw,
  onAcceptMission,
  onTurnInMission,
  combat,
  combatEvents,
  attack,
  cover,
  flee,
  onOpenInventory,
  busy,
}: Props) {
  const location = LOCATIONS[player.location];
  const isHub = Boolean(location.isHub);
  const equipped = useMemo(
    () => player.inventory.map((i) => ITEMS[i.id]).filter((i) => i?.type === 'weapon'),
    [player.inventory],
  );

  return (
    <div className="space-y-4 p-4 pb-28">
      <div>
        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.25em] text-amber-500/80">
          <MapPin className="h-3 w-3" /> {isHub ? 'Home Base' : `Sector ${location.id}`}
        </div>
        <h2 className="mt-1 font-mono text-lg font-bold text-ash-50">{location.name}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ash-400">{location.description}</p>
      </div>

      {combat ? (
        <CombatPanel
          combat={combat}
          events={combatEvents}
          playerHealth={player.health}
          playerMaxHealth={player.maxHealth}
          onAttack={attack}
          onCover={cover}
          onFlee={flee}
          busy={busy}
        />
      ) : (
        <>
          {isHub ? (
            <HubScreen
  player={player}
  onHeal={onHubHeal}
  onBuy={onHubBuy}
  onSell={onHubSell}
  onDismantle={onDismantle}
  onDeposit={onDeposit}
  onWithdraw={onWithdraw}
  onAcceptMission={onAcceptMission}
  onTurnInMission={onTurnInMission}
  busy={busy}
/>
          ) : (
            <OpportunityList
              player={player}
              onScavenge={onScavenge}
              onHostile={onHostile}
              onMerchantBuy={onMerchantBuy}
              onMerchantSell={onMerchantSell}
              busy={busy}
            />
          )}

          {!isHub && (
            <button
              onClick={onRefresh}
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-ash-600 py-2.5 font-mono text-[10px] uppercase tracking-widest text-ash-400 transition active:scale-[0.98] disabled:opacity-40"
            >
              <RefreshCw className="h-3 w-3" /> Ask Around for New Leads
            </button>
          )}
        </>
      )}

      <div>
        <div className="mb-1.5 flex items-center justify-between px-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-ash-500">Field Log</span>
          <button onClick={onOpenInventory} className="flex items-center gap-1 font-mono text-[10px] text-amber-500">
            <Package className="h-3 w-3" /> Inventory
          </button>
        </div>
        <div className="max-h-52 space-y-1 overflow-y-auto rounded-lg border border-ash-800 bg-ash-950/70 px-3 py-2">
          {log.length === 0 ? (
            <p className="py-2 text-center text-xs text-ash-600">No activity yet. Move out.</p>
          ) : (
            log.map((entry, i) => (
              <p key={i} className={`text-xs leading-relaxed ${KIND_STYLES[entry.kind] ?? 'text-ash-400'}`}>
                {entry.text}
              </p>
            ))
          )}
        </div>
        <p className="mt-2 px-1 font-mono text-[10px] text-ash-600">
          {equipped.length > 0
            ? `Armed: ${equipped[0].name}`
            : 'No weapon equipped — fighting bare-handed.'}
        </p>
      </div>
    </div>
  );
}
