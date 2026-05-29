import { useState, useRef } from 'react';
import { supabase } from '../lib/supabase';

async function uploadAvatar(userId, file) {
  const ext = file.name.split('.').pop();
  const path = `${userId}/avatar-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from('note-images').upload(path, file, { upsert: true });
  if (error) throw error;
  const { data } = await supabase.storage.from('note-images').createSignedUrl(path, 60 * 60 * 24 * 365 * 5);
  return data.signedUrl;
}

export default function SidebarProfile({ profile, userId, onUpdate }) {
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(profile?.display_name || '');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  const displayName = profile?.display_name || 'Your Name';
  const initial = (profile?.display_name || 'Y')[0].toUpperCase();

  async function handleAvatarChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadAvatar(userId, file);
      await onUpdate({ avatar_url: url });
    } catch {
      // silently ignore — bucket may not be set up yet
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = '';
  }

  async function saveName() {
    const name = nameInput.trim();
    if (name && name !== profile?.display_name) {
      await onUpdate({ display_name: name });
    }
    setEditingName(false);
  }

  function handleNameKey(e) {
    if (e.key === 'Enter') saveName();
    if (e.key === 'Escape') { setNameInput(profile?.display_name || ''); setEditingName(false); }
  }

  return (
    <div className="sidebar-profile">
      {/* Avatar */}
      <label className="avatar-wrap" title={uploading ? 'Uploading…' : 'Click to change photo'}>
        {profile?.avatar_url ? (
          <img src={profile.avatar_url} alt="Profile" className="avatar-img" />
        ) : (
          <div className="avatar-placeholder">{initial}</div>
        )}
        {uploading && <div className="avatar-uploading">…</div>}
        <div className="avatar-overlay">📷</div>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleAvatarChange} />
      </label>

      {/* Name */}
      {editingName ? (
        <input
          className="name-edit-input"
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          onBlur={saveName}
          onKeyDown={handleNameKey}
          autoFocus
          placeholder="Your name"
          maxLength={40}
        />
      ) : (
        <p
          className="sidebar-display-name"
          onClick={() => { setNameInput(profile?.display_name || ''); setEditingName(true); }}
          title="Click to edit name"
        >
          {displayName}
        </p>
      )}

      <p className="sidebar-brand-vol">Vol. 2025</p>
    </div>
  );
}
