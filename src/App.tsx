import { useCallback, useState } from 'react';
import {
  Heart,
  Zap,
  CircleDollarSign,
  Star,
  Compass,
  Backpack,
  User,
  Crosshair,
  Skull,
} from 'lucide-react';
import { canDismantle, dismantleOutputs } from '@/game/dismantling';
import CharacterCreation from '@/screens/CharacterCreation';
import ExplorationScreen from '@/screens/ExplorationScreen';
import InventoryScreen from '@/screens/InventoryScreen';
import CharacterSheetScreen from '@/screens/CharacterSheetScreen';
import { usePlayer } from '@/hooks/usePlayer';
import { LOCATIONS, STARTING_LOCATION } from '@/game/locations';
import { ITEMS } from '@/game/items';
import { ENEMIES } from '@/game/enemies';
import {
  addItem,
  applyXp,
  combatRewards,
  enemyAttack,
  levelUpStats,
  merchantOfferFor,
  MISSIONS,
  missionReward,
  playerAttack,
  removeItem,
  rollLoot,
  rollOpportunities,
  takeCover,
  type CombatEvent,
  type CombatState,
} from '@/game/engine';
import type {
  AttributeKey,
  HostileOpportunity,
  MerchantOpportunity,
  PlayerState,
  ScavengeOpportunity,
} from '@/game/types';

type Tab = 'explore' | 'inventory' | 'sheet';

interface LogEntry {
  text: string;
  kind: string;
}

export default function App() {
  const { status, player, saveError, createCharacter, updatePlayer, resetCharacter } = usePlayer();
  const [tab, setTab] = useState<Tab>('explore');
  const [log, setLog] = useState<LogEntry[]>([]);
  const [combat, setCombat] = useState<CombatState | null>(null);
  const [combatEvents, setCombatEvents] = useState<CombatEvent[]>([]);
  const [busy, setBusy] = useState(false);

  const pushLog = useCallback((entries: { text: string; kind: string }[]) => {
    setLog((prev) => [...prev, ...entries].slice(-40));
  }, []);

  const handleCreate = useCallback(
    async (name: string, backgroundId: string, attrs: Record<AttributeKey, number>) =>
      createCharacter(name, backgroundId, attrs),
    [createCharacter],
  );

  const consumeOpportunity = useCallback(
    (opportunityId: string) => {
      updatePlayer((prev) => ({
        ...prev,
        opportunities: prev.opportunities.filter((o) => o.id !== opportunityId),
      }));
    },
    [updatePlayer],
  );

  const grantRewards = useCallback(
    (xp: number, caps: number, loot: { itemId: string; qty: number }[] | []) => {
      updatePlayer((prev) => {
        const leveled = applyXp(prev, xp);
        const next: PlayerState = {
          ...prev,
          caps: prev.caps + caps,
          xp: leveled.xp,
          level: leveled.level,
          inventory: loot.reduce((inv, l) => addItem(inv, l.itemId, l.qty), prev.inventory),
        };
        if (leveled.levelsGained > 0) {
          const hp = levelUpStats(next);
          next.maxHealth = hp.maxHealth;
          next.health = hp.health;
          pushLog([
            { text: `LEVEL UP — you reached level ${next.level}. Max health increased.`, kind: 'system' },
          ]);
        }
        return next;
      });
    },
    [updatePlayer, pushLog],
  );

  const startCombat = useCallback(
    (enemyId: string, opportunityId?: string) => {
      const enemy = ENEMIES[enemyId];
      if (!enemy) return;
      setCombat({ enemy, enemyHealth: enemy.health, round: 1, coverActive: false, opportunityId });
      setCombatEvents([{ text: `A ${enemy.name} engages you!`, kind: 'enemy' }]);
      pushLog([{ text: `HOSTILE — ${enemy.name} attacks!`, kind: 'danger' }]);
    },
    [pushLog],
  );

  const takeScavenge = useCallback(
    (op: ScavengeOpportunity) => {
      if (!player || combat) return;
      setBusy(true);

      const ambush = Math.random() < op.ambushChance;
      if (ambush) {
        pushLog([
          { text: `${op.label}: ${op.text}`, kind: 'info' },
          {
            text: `AMBUSH mid-scavenge! You lose the loot and fight for your life.`,
            kind: 'danger',
          },
        ]);
        startCombat(
          op.enemyPool[Math.floor(Math.random() * op.enemyPool.length)] ?? op.enemyPool[0],
          op.id,
        );
        setBusy(false);
        return;
      }

      const loot = rollLoot(op.lootTable);
      const caps = op.capsMin + Math.floor(Math.random() * (op.capsMax - op.capsMin + 1));
      const bonusCaps = Math.max(0, Math.floor((player.attributes.intelligence - 4) / 2)) * 2;
      const totalCaps = caps + bonusCaps;

      pushLog([
        { text: `${op.label}: ${op.text}`, kind: 'info' },
        ...(loot
          ? [
              {
                text: `Salvaged: ${ITEMS[loot.itemId].name}${loot.qty > 1 ? ` ×${loot.qty}` : ''}`,
                kind: 'loot',
              },
            ]
          : []),
        { text: `Found ${totalCaps} caps.`, kind: 'loot' },
      ]);
      grantRewards(op.xp, totalCaps, loot ? [loot] : []);
      consumeOpportunity(op.id);
      setTimeout(() => setBusy(false), 350);
    },
    [player, combat, pushLog, grantRewards, consumeOpportunity, startCombat],
  );

  const takeHostile = useCallback(
    (op: HostileOpportunity) => {
      if (!player || combat) return;
      pushLog([{ text: `${op.label}: ${op.text}`, kind: 'info' }]);
      startCombat(op.enemyId, op.id);
    },
    [player, combat, pushLog, startCombat],
  );

  const merchantBuy = useCallback(
    (op: MerchantOpportunity, itemId: string, price: number) => {
      if (!player || player.caps < price) return;
      updatePlayer((prev) => ({
        ...prev,
        caps: prev.caps - price,
        inventory: addItem(prev.inventory, itemId, 1),
        opportunities: prev.opportunities.map((o) =>
          o.id === op.id && o.kind === 'merchant'
            ? {
                ...o,
                stock: o.stock.map((s) =>
                  s.itemId === itemId ? { ...s, qty: s.qty - 1 } : s,
                ),
              }
            : o,
        ),
      }));
      pushLog([{ text: `Bought ${ITEMS[itemId].name} from ${op.name} for ${price} caps.`, kind: 'loot' }]);
    },
    [player, updatePlayer, pushLog],
  );

  const merchantSell = useCallback(
    (op: MerchantOpportunity, itemId: string, price: number) => {
      if (!player) return;
      updatePlayer((prev) => ({
        ...prev,
        caps: prev.caps + price,
        inventory: removeItem(prev.inventory, itemId, 1),
        opportunities: prev.opportunities.map((o) =>
          o.id === op.id && o.kind === 'merchant'
            ? { ...o, buyBudget: Math.max(0, o.buyBudget - price) }
            : o,
        ),
      }));
      pushLog([
        { text: `Sold ${ITEMS[itemId].name} to ${op.name} for ${price} caps.`, kind: 'loot' },
      ]);
    },
    [player, updatePlayer, pushLog],
  );

  const refreshOpportunities = useCallback(() => {
    if (!player || combat) return;
    setBusy(true);
    updatePlayer((prev) => ({ ...prev, opportunities: rollOpportunities(prev) }));
    pushLog([{ text: 'You ask around and work your contacts. New leads come in.', kind: 'info' }]);
    setTimeout(() => setBusy(false), 350);
  }, [player, combat, updatePlayer, pushLog]);

  const attack = useCallback(() => {
    if (!player || !combat || busy) return;
    setBusy(true);
    const strike = playerAttack(combat, player);
    let events = strike.events;

    if (strike.enemyDefeated) {
      const rewards = combatRewards(combat.enemy, player);
      events = [
        ...events,
        { text: `Salvaged ${rewards.caps} caps and ${rewards.xp} XP from the wreck.`, kind: 'victory' },
        ...rewards.loot.map((l) => ({
          text: `Recovered: ${ITEMS[l.itemId].name}${l.qty > 1 ? ` ×${l.qty}` : ''}`,
          kind: 'loot' as const,
        })),
      ];
      pushLog(events.map((e) => ({ text: e.text, kind: e.kind })));
      grantRewards(rewards.xp, rewards.caps, rewards.loot);
      if (combat.opportunityId) consumeOpportunity(combat.opportunityId);
      setCombat(null);
      setCombatEvents([]);
      setBusy(false);
      return;
    }

    const hit = enemyAttack(strike.combat, player);
    events = [...events, ...hit.events];
    setCombatEvents(events);
    pushLog(events.map((e) => ({ text: e.text, kind: e.kind })));

    updatePlayer((prev) => ({ ...prev, health: Math.max(0, hit.health) }));

    if (hit.playerDefeated) {
      setTimeout(() => {
        updatePlayer((prev) => ({
          ...prev,
          health: Math.max(1, Math.floor(prev.maxHealth / 2)),
          caps: Math.floor(prev.caps / 2),
          location: STARTING_LOCATION,
        }));
        setCombat(null);
        setCombatEvents([]);
        pushLog([
          {
            text: 'You wake in the outpost aid tent. Someone dragged you home — and half your caps paid for it.',
            kind: 'system',
          },
        ]);
        setBusy(false);
      }, 900);
      return;
    }

    setCombat({
      ...strike.combat,
      enemyHealth: strike.combat.enemyHealth,
      round: strike.combat.round + 1,
      coverActive: false,
      opportunityId: combat.opportunityId,
    });
    setBusy(false);
  }, [player, combat, busy, pushLog, updatePlayer, grantRewards, consumeOpportunity]);

  const cover = useCallback(() => {
    if (!combat || busy) return;
    setBusy(true);
    const result = takeCover(combat);
    const hit = enemyAttack(result.combat, player!);
    const events: CombatEvent[] = [...result.events, ...hit.events];
    setCombatEvents(events);
    pushLog(events.map((e) => ({ text: e.text, kind: e.kind })));
    updatePlayer((prev) => ({ ...prev, health: Math.max(0, hit.health) }));

    if (hit.playerDefeated) {
      setTimeout(() => {
        updatePlayer((prev) => ({
          ...prev,
          health: Math.max(1, Math.floor(prev.maxHealth / 2)),
          caps: Math.floor(prev.caps / 2),
          location: STARTING_LOCATION,
        }));
        setCombat(null);
        setCombatEvents([]);
        pushLog([{ text: 'You wake in the outpost aid tent, lighter on caps.', kind: 'system' }]);
        setBusy(false);
      }, 900);
      return;
    }

    setCombat({ ...result.combat, round: result.combat.round + 1 });
    setBusy(false);
  }, [combat, busy, pushLog, updatePlayer]);

  const flee = useCallback(() => {
    if (!player || !combat || busy) return;
    setBusy(true);
    const evadeMod = Math.floor((player.attributes.dexterity - 4) / 2);
    const success = Math.random() < 0.45 + evadeMod * 0.07;
    if (success) {
      const hit = enemyAttack(combat, player);
      const events: CombatEvent[] = [
        { text: 'You break contact and fall back through the rubble.', kind: 'info' },
        ...hit.events,
      ];
      setCombatEvents(events);
      pushLog(events.map((e) => ({ text: e.text, kind: e.kind })));
      updatePlayer((prev) => ({ ...prev, health: Math.max(0, hit.health) }));
      if (hit.playerDefeated) {
        setTimeout(() => {
          updatePlayer((prev) => ({
            ...prev,
            health: Math.max(1, Math.floor(prev.maxHealth / 2)),
            caps: Math.floor(prev.caps / 2),
            location: STARTING_LOCATION,
          }));
          setCombat(null);
          setCombatEvents([]);
          pushLog([{ text: 'You wake in the outpost aid tent, lighter on caps.', kind: 'system' }]);
          setBusy(false);
        }, 900);
        return;
      }
      setCombat(null);
      setBusy(false);
    } else {
      const hit = enemyAttack(combat, player);
      const events: CombatEvent[] = [
        { text: 'You try to fall back — the machine cuts you off!', kind: 'danger' },
        ...hit.events,
      ];
      setCombatEvents(events);
      pushLog(events.map((e) => ({ text: e.text, kind: e.kind })));
      if (hit.playerDefeated) {
        updatePlayer((prev) => ({ ...prev, health: Math.max(0, hit.health) }));
        setTimeout(() => {
          updatePlayer((prev) => ({
            ...prev,
            health: Math.max(1, Math.floor(prev.maxHealth / 2)),
            caps: Math.floor(prev.caps / 2),
            location: STARTING_LOCATION,
          }));
          setCombat(null);
          setCombatEvents([]);
          pushLog([{ text: 'You wake in the outpost aid tent, lighter on caps.', kind: 'system' }]);
          setBusy(false);
        }, 900);
        return;
      }
      setCombat((c) => (c ? { ...c, round: c.round + 1 } : c));
      setBusy(false);
    }
  }, [player, combat, busy, pushLog, updatePlayer]);

  const useItem = useCallback(
    (itemId: string) => {
      if (!player) return;
      const item = ITEMS[itemId];
      if (!item || item.type !== 'consumable') return;
      updatePlayer((prev) => ({
        ...prev,
        health: Math.min(prev.maxHealth, prev.health + (item.power ?? 0)),
        inventory: removeItem(prev.inventory, itemId, 1),
      }));
      pushLog([{ text: `Used ${item.name}. +${item.power} health.`, kind: 'loot' }]);
    },
    [player, updatePlayer, pushLog],
  );

  const travel = useCallback(
    (locationId: string) => {
      if (!player || combat) return;
      updatePlayer((prev) => ({
        ...prev,
        location: locationId,
        opportunities: rollOpportunities({ ...prev, location: locationId }),
      }));
      pushLog([
        { text: `Traveled to ${LOCATIONS[locationId].name}. New opportunities present themselves.`, kind: 'info' },
      ]);
    },
    [player, combat, updatePlayer, pushLog],
  );

  const hubHeal = useCallback(() => {
    if (!player) return;
    if (player.health >= player.maxHealth) return;
    updatePlayer((prev) => ({ ...prev, health: prev.maxHealth }));
    pushLog([{ text: 'Doc Marlow patches you up. Free of charge — the company covers it.', kind: 'system' }]);
  }, [player, updatePlayer, pushLog]);

const handleRest = useCallback(() => {
  if (!player || combat || busy) return;
  if (player.caps < 15 || player.health >= player.maxHealth) return;

  updatePlayer((prev) => ({
    ...prev,
    caps: prev.caps - 15,
    health: prev.maxHealth,
  }));
  pushLog([{ text: 'You rest and recover your health for 15 caps.', kind: 'system' }]);
}, [player, combat, busy, updatePlayer, pushLog]);

  const hubBuy = useCallback(
    (itemId: string, price: number) => {
      if (!player || player.caps < price) return;
      updatePlayer((prev) => ({
        ...prev,
        caps: prev.caps - price,
        inventory: addItem(prev.inventory, itemId, 1),
      }));
      pushLog([{ text: `Bought ${ITEMS[itemId].name} from the quartermaster for ${price} caps.`, kind: 'loot' }]);
    },
    [player, updatePlayer, pushLog],
  );

  const hubSell = useCallback(
    (itemId: string, price: number) => {
      if (!player) return;
      updatePlayer((prev) => ({
        ...prev,
        caps: prev.caps + price,
        inventory: removeItem(prev.inventory, itemId, 1),
      }));
      pushLog([{ text: `Sold ${ITEMS[itemId].name} to the quartermaster for ${price} caps.`, kind: 'loot' }]);
    },
    [player, updatePlayer, pushLog],
  );

const hubDismantle = useCallback(
  (itemId: string) => {
    if (!player || busy || combat) return;
    if (!LOCATIONS[player.location]?.isHub) return;
    if (!canDismantle(itemId)) return;



    const owned = player.inventory.find((i) => i.id === itemId);
    if (!owned || owned.qty < 1) return;

    const outputs = dismantleOutputs(itemId);
    if (outputs.length === 0) return;

    updatePlayer((prev) => {
      const item = prev.inventory.find((i) => i.id === itemId);
      if (!item || item.qty < 1) return prev;
      if (!LOCATIONS[prev.location]?.isHub) return prev;

      let inventory = removeItem(prev.inventory, itemId, 1);

      for (const output of outputs) {
        inventory = addItem(inventory, output.itemId, output.qty);
      }

      return { ...prev, inventory };
    });

    pushLog([{
      text: `Dismantled ${ITEMS[itemId].name} into ${outputs.map((o) => `${o.qty}x ${ITEMS[o.itemId].name}`).join(', ')}.`,
      kind: 'loot',
    }]);
  },
  [player, busy, combat, updatePlayer, pushLog],
);

 const hubAcceptMission = useCallback(
  (missionId: string) => {
    if (!player || busy || combat) return;

    const mission = MISSIONS.find((m) => m.id === missionId);
    if (!mission) return;

    updatePlayer((prev) => {
      if (!LOCATIONS[prev.location]?.isHub) return prev;
      if (prev.activeMission) return prev;

      const progress = prev.inventory.reduce((total, item) => {
        const eligible =
          mission.id === 'scrap_run'
            ? ITEMS[item.id]?.raw
            : mission.id === 'parts_detail' && item.id === 'circuitry';

        return total + (eligible ? item.qty : 0);
      }, 0);

      return {
        ...prev,
        activeMission: {
          id: mission.id,
          progress: Math.min(progress, mission.goal),
          goal: mission.goal,
        },
      };
    });
  },
  [player, busy, combat, updatePlayer],
);

const hubTurnInMission = useCallback(() => {
  if (!player || busy || combat) return;

  updatePlayer((prev) => {
    if (!LOCATIONS[prev.location]?.isHub) return prev;

    const mission = prev.activeMission;
    if (!mission) return prev;

    const def = MISSIONS.find((m) => m.id === mission.id);
    const reward = missionReward(mission);
    if (!def || !reward) return prev;

    const eligible = prev.inventory.filter((item) =>
      mission.id === 'scrap_run'
        ? ITEMS[item.id]?.raw
        : mission.id === 'parts_detail' && item.id === 'circuitry'
    );

    const available = eligible.reduce(
      (total, item) => total + item.qty, 0
    );

    if (available < def.goal) return prev;

    let remaining = def.goal;
    let inventory = prev.inventory;

    for (const item of eligible) {
      if (remaining <= 0) break;

      const amount = Math.min(item.qty, remaining);
      inventory = removeItem(inventory, item.id, amount);
      remaining -= amount;
    }

    const leveled = applyXp(prev, reward.rewardXp);

    const next: PlayerState = {
      ...prev,
      inventory,
      caps: prev.caps + reward.rewardCaps,
      xp: leveled.xp,
      level: leveled.level,
      activeMission: null,
    };

    if (leveled.levelsGained > 0) {
      const hp = levelUpStats(next);
      next.maxHealth = hp.maxHealth;
      next.health = hp.health;
    }

    return next;
  });
}, [player, busy, combat, updatePlayer]);

const hubDeposit = useCallback(
  (itemId: string) => {
    if (!player || busy || combat) return;

    updatePlayer((prev) => {
      if (!LOCATIONS[prev.location]?.isHub) return prev;

      const item = prev.inventory.find((i) => i.id === itemId);
      if (!item || item.qty < 1) return prev;

      return {
        ...prev,
        inventory: removeItem(prev.inventory, itemId, 1),
        storage: addItem(prev.storage, itemId, 1),
      };
    });
  },
  [player, busy, combat, updatePlayer],
);

const hubWithdraw = useCallback(
  (itemId: string) => {
    if (!player || busy || combat) return;

    updatePlayer((prev) => {
      if (!LOCATIONS[prev.location]?.isHub) return prev;

      const item = prev.storage.find((i) => i.id === itemId);
      if (!item || item.qty < 1) return prev;

      return {
        ...prev,
        storage: removeItem(prev.storage, itemId, 1),
        inventory: addItem(prev.inventory, itemId, 1),
      };
    });
  },
  [player, busy, combat, updatePlayer],
);

  const handleReset = useCallback(() => {
    if (window.confirm('Abandon this operative and create a new one? This cannot be undone.')) {
      setLog([]);
      setCombat(null);
      setCombatEvents([]);
      resetCharacter();
    }
  }, [resetCharacter]);

  if (status === 'loading') {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-ash-950">
        <div className="text-center">
          <Crosshair className="mx-auto h-8 w-8 animate-spin text-amber-500" />
          <p className="mt-3 font-mono text-xs uppercase tracking-[0.3em] text-ash-500">Linking to grid...</p>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-ash-950 px-4">
        <div className="max-w-sm text-center">
          <Skull className="mx-auto h-8 w-8 text-red-500" />
          <p className="mt-3 font-mono text-sm text-red-400">Connection to the grid failed.</p>
          <p className="mt-2 text-xs text-ash-500">{saveError}</p>
        </div>
      </div>
    );
  }

  if (status === 'new' || !player) {
    return <CharacterCreation onCreate={handleCreate} saveError={saveError} />;
  }

  const hpPct = (player.health / player.maxHealth) * 100;
  const xpPct = Math.min(100, (player.xp / (100 * player.level)) * 100);

  const tabs: { id: Tab; label: string; icon: typeof Compass }[] = [
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'inventory', label: 'Gear', icon: Backpack },
    { id: 'sheet', label: 'Dossier', icon: User },
  ];

  return (
    <div className="min-h-dvh bg-ash-950 text-ash-100">
      <div className="mx-auto max-w-md">
        <header className="sticky top-0 z-20 border-b border-ash-800 bg-ash-950/95 px-4 py-3 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-500/80">Meridian Protocol</p>
              <p className="font-mono text-sm font-bold text-ash-50">
                {player.name} <span className="text-ash-500">· Lv {player.level}</span>
              </p>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="flex items-center gap-1 text-amber-400">
                <CircleDollarSign className="h-3.5 w-3.5" /> {player.caps}
              </span>
            </div>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            <div className="rounded border border-ash-800 bg-ash-900 px-2 py-1.5">
              <div className="flex items-center gap-1 font-mono text-[9px] uppercase text-ash-500">
                <Heart className="h-2.5 w-2.5 text-red-500" /> HP
              </div>
              <div className="mt-1 h-1 overflow-hidden rounded bg-ash-800">
                <div className="h-full bg-red-600 transition-all duration-300" style={{ width: `${hpPct}%` }} />
              </div>
              <p className="mt-0.5 font-mono text-[9px] text-ash-400">
                {player.health}/{player.maxHealth}
              </p>
            </div>
            <div className="rounded border border-ash-800 bg-ash-900 px-2 py-1.5">
              <div className="flex items-center gap-1 font-mono text-[9px] uppercase text-ash-500">
                <Zap className="h-2.5 w-2.5 text-amber-500" /> XP
              </div>
              <div className="mt-1 h-1 overflow-hidden rounded bg-ash-800">
                <div className="h-full bg-amber-500 transition-all duration-300" style={{ width: `${xpPct}%` }} />
              </div>
              <p className="mt-0.5 font-mono text-[9px] text-ash-400">{player.xp} pts</p>
            </div>
            <div className="rounded border border-ash-800 bg-ash-900 px-2 py-1.5">
              <div className="flex items-center gap-1 font-mono text-[9px] uppercase text-ash-500">
                <Star className="h-2.5 w-2.5 text-emerald-500" /> LVL
              </div>
              <p className="mt-1.5 font-mono text-sm font-bold leading-none text-ash-50">{player.level}</p>
            </div>
          </div>
        </header>

        <main>
          {tab === 'explore' && (
            <ExplorationScreen
              player={player}
              log={log}
              onScavenge={takeScavenge}
              onHostile={takeHostile}
              onMerchantBuy={merchantBuy}
              onMerchantSell={merchantSell}
              onRefresh={refreshOpportunities}
              onHubHeal={hubHeal}
              onHubBuy={hubBuy}
              onHubSell={hubSell}
              onDismantle={hubDismantle}
              onDeposit={hubDeposit}
              onWithdraw={hubWithdraw}
              onAcceptMission={hubAcceptMission}
              onTurnInMission={hubTurnInMission}
              combat={combat}
              combatEvents={combatEvents}
              attack={attack}
              cover={cover}
              flee={flee}
              onOpenInventory={() => setTab('inventory')}
              busy={busy}
            />
          )}
          {tab === 'inventory' && (
            <InventoryScreen player={player} onUse={useItem} busy={busy} />
          )}
          {tab === 'sheet' && (
            <CharacterSheetScreen
              player={player}
              onRest={handleRest}
              onReset={handleReset}
              onTravel={travel}
              busy={busy}
            />
          )}
        </main>

        <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-ash-800 bg-ash-950/95 backdrop-blur">
          <div className="mx-auto grid max-w-md grid-cols-3">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex flex-col items-center gap-0.5 py-2.5 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                  tab === id ? 'text-amber-500' : 'text-ash-500'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
