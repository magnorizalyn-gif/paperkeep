import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { XP_PER_NOTE, XP_PER_TASK, XP_PER_LEVEL } from '../data/constants';

export function useProfile(userId) {
  const [profile, setProfile] = useState(null);

  const refresh = useCallback(async () => {
    if (!userId) return;
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (data) setProfile(data);
  }, [userId]);

  useEffect(() => { refresh(); }, [refresh]);

  async function awardXP(amount) {
    if (!profile) return;
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    let streak_count = profile.streak_count;
    let streak_last = profile.streak_last;
    if (streak_last !== today) {
      streak_count = streak_last === yesterday ? streak_count + 1 : 1;
      streak_last = today;
    }
    const xp = profile.xp + amount;
    const patch = { xp, streak_count, streak_last };
    setProfile((p) => ({ ...p, ...patch }));
    await supabase.from('profiles').update(patch).eq('id', userId);
  }

  const updateProfile = async (patch) => {
    const prev = profile;
    setProfile((p) => ({ ...p, ...patch }));
    const { error } = await supabase.from('profiles').update(patch).eq('id', userId);
    if (error) {
      console.error('Profile update failed:', error.message);
      setProfile(prev);
      throw error;
    }
  };

  const awardNoteXP = () => awardXP(XP_PER_NOTE);
  const awardTaskXP = () => awardXP(XP_PER_TASK);
  const level = profile ? Math.floor(profile.xp / XP_PER_LEVEL) + 1 : 1;
  const xpInLevel = profile ? profile.xp % XP_PER_LEVEL : 0;

  return { profile, level, xpInLevel, awardNoteXP, awardTaskXP, updateProfile, refresh };
}
