import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { rowToState, stateToPatch } from '@/game/persistence';
import { newPlayerState } from '@/game/engine';
import type { PlayerState } from '@/game/types';
import { ITEMS } from '@/game/items';

const KEY_STORAGE = 'meridian-player-key';

function getOrCreatePlayerKey(): string {
  let key = localStorage.getItem(KEY_STORAGE);
  if (!key) {
    key = crypto.randomUUID();
    localStorage.setItem(KEY_STORAGE, key);
  }
  return key;
}

export type SaveStatus = 'loading' | 'new' | 'ready' | 'error';

export function usePlayer() {
  const [status, setStatus] = useState<SaveStatus>('loading');
  const [player, setPlayer] = useState<PlayerState | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    const playerKey = getOrCreatePlayerKey();
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from('players')
        .select('*')
        .eq('player_key', playerKey)
        .maybeSingle();
      if (cancelled) return;
      if (error) {
        setSaveError(error.message);
        setStatus('error');
        return;
      }
      if (data) {
        setPlayer(rowToState(data));
        setStatus('ready');
      } else {
        setStatus('new');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const createCharacter = useCallback(
    async (name: string, backgroundId: string, attrs: PlayerState['attributes']) => {
      const playerKey = getOrCreatePlayerKey();
      const fresh = newPlayerState(playerKey, name, backgroundId, attrs);
      const { data, error } = await supabase
        .from('players')
        .insert({
          player_key: playerKey,
          name: fresh.name,
          background: fresh.background,
          strength: fresh.attributes.strength,
          dexterity: fresh.attributes.dexterity,
          intelligence: fresh.attributes.intelligence,
          charisma: fresh.attributes.charisma,
          health: fresh.health,
          max_health: fresh.maxHealth,
          xp: fresh.xp,
          level: fresh.level,
          caps: fresh.caps,
          inventory: fresh.inventory,
          storage: fresh.storage,
          location: fresh.location,
          opportunities: fresh.opportunities,
          recent_encounters: fresh.recentEncounters,
          active_mission: fresh.activeMission,
        })
        .select()
        .single();
      if (error) {
        console.error('Character creation failed:', error);
  setSaveError(error.message);
  return false;
      }
      setPlayer(rowToState(data));
      setStatus('ready');
      return true;
    },
    [],
  );

  const updatePlayer = useCallback(
    async (updater: (prev: PlayerState) => PlayerState) => {
      setPlayer((prev) => {
        if (!prev) return prev;
        const next = { ...updater(prev) };
        if (next.activeMission) {
  const mission = next.activeMission;

  const progress = next.inventory.reduce((total, item) => {
    const eligible =
      mission.id === 'scrap_run'
        ? ITEMS[item.id]?.raw
        : mission.id === 'parts_detail' && item.id === 'circuitry';

    return total + (eligible ? item.qty : 0);
  }, 0);

  next.activeMission = {
    ...mission,
    progress: Math.min(progress, mission.goal),
  };
}
        (async () => {
          const { error } = await supabase
            .from('players')
            .update(stateToPatch(next))
            .eq('player_key', next.playerKey);
          if (error) setSaveError(error.message);
        })();
        return next;
      });
    },
    [],
  );

  const resetCharacter = useCallback(async () => {
    const playerKey = getOrCreatePlayerKey();
    await supabase.from('players').delete().eq('player_key', playerKey);
    localStorage.removeItem(KEY_STORAGE);
    setPlayer(null);
    setStatus('new');
  }, []);

  return { status, player, saveError, createCharacter, updatePlayer, resetCharacter };
}
