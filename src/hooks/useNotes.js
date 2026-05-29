import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export function useNotes(userId) {
  const [notes, setNotes] = useState([]);
  const [trashedNotes, setTrashedNotes] = useState([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const { data } = await supabase
      .from('notes')
      .select('*')
      .is('deleted_at', null)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (data) setNotes(data);
    setLoading(false);
  }, [userId]);

  const refreshTrash = useCallback(async () => {
    if (!userId) return;
    const { data } = await supabase
      .from('notes')
      .select('*')
      .not('deleted_at', 'is', null)
      .order('deleted_at', { ascending: false });
    if (data) setTrashedNotes(data);
  }, [userId]);

  useEffect(() => {
    refresh();
    refreshTrash();
  }, [refresh, refreshTrash]);

  const addNote = async (note) => {
    const { data, error } = await supabase
      .from('notes')
      .insert({ ...note, user_id: userId, sort_order: 0 })
      .select()
      .single();
    if (!error) setNotes((n) => [data, ...n]);
    return data;
  };

  const updateNote = async (id, patch) => {
    setNotes((n) => n.map((x) => x.id === id ? { ...x, ...patch } : x));
    await supabase.from('notes').update(patch).eq('id', id);
  };

  const deleteNote = async (id) => {
    const deletedAt = new Date().toISOString();
    const note = notes.find((n) => n.id === id);
    setNotes((n) => n.filter((x) => x.id !== id));
    await supabase.from('notes').update({ deleted_at: deletedAt }).eq('id', id);
    if (note) setTrashedNotes((t) => [{ ...note, deleted_at: deletedAt }, ...t]);
  };

  const restoreNote = async (id) => {
    const note = trashedNotes.find((n) => n.id === id);
    setTrashedNotes((t) => t.filter((x) => x.id !== id));
    await supabase.from('notes').update({ deleted_at: null }).eq('id', id);
    if (note) setNotes((n) => [{ ...note, deleted_at: null }, ...n]);
  };

  const permanentlyDelete = async (id) => {
    setTrashedNotes((t) => t.filter((x) => x.id !== id));
    await supabase.from('notes').delete().eq('id', id);
  };

  const reorderNotes = async (reordered) => {
    setNotes(reordered);
    await Promise.all(
      reordered.map((note, index) =>
        supabase.from('notes').update({ sort_order: index }).eq('id', note.id)
      )
    );
  };

  return {
    notes, trashedNotes, loading,
    addNote, updateNote, deleteNote,
    restoreNote, permanentlyDelete,
    reorderNotes, refresh,
  };
}
