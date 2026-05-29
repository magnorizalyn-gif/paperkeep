import { supabase } from './supabase';

export async function uploadNoteImage(userId, file) {
  const path = `${userId}/${crypto.randomUUID()}-${file.name}`;
  const { error } = await supabase.storage.from('note-images').upload(path, file);
  if (error) throw error;
  const { data } = await supabase.storage
    .from('note-images').createSignedUrl(path, 60 * 60 * 24 * 365);
  return data.signedUrl;
}
