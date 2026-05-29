import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export function useTasks(userId) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('day', today)
      .order('created_at', { ascending: true });
    if (!error) setTasks(data);
    setLoading(false);
  }, [userId, today]);

  useEffect(() => { refresh(); }, [refresh]);

  const addTask = async (text) => {
    const { data, error } = await supabase
      .from('tasks')
      .insert({ text, user_id: userId, day: today })
      .select()
      .single();
    if (!error) setTasks((t) => [...t, data]);
    return data;
  };

  const toggleTask = async (id) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return false;
    const done = !task.done;
    setTasks((t) => t.map((x) => x.id === id ? { ...x, done } : x));
    await supabase.from('tasks').update({ done }).eq('id', id);
    return done;
  };

  const deleteTask = async (id) => {
    setTasks((t) => t.filter((x) => x.id !== id));
    await supabase.from('tasks').delete().eq('id', id);
  };

  return { tasks, loading, addTask, toggleTask, deleteTask, refresh };
}
