import { useState, useRef } from 'react';
import { ImagePlus, X } from 'lucide-react';
import Modal from './ui/Modal';
import { CATEGORIES, PAPER_TINTS, STICKERS } from '../data/constants';
import { uploadNoteImage } from '../lib/storage';

function itemsToText(items) {
  return (items || []).map((i) => i.text).join('\n');
}

function textToItems(text, existing = []) {
  return text.split('\n').filter(Boolean).map((line) => {
    const trimmed = line.trim();
    const prev = existing.find((i) => i.text === trimmed);
    return { text: trimmed, done: prev?.done ?? false };
  });
}

export default function EditNoteModal({ note, userId, onSave, onClose }) {
  const [title, setTitle] = useState(note.title || '');
  const [body, setBody] = useState(note.body || '');
  const [itemsText, setItemsText] = useState(itemsToText(note.items));
  const [category, setCategory] = useState(note.category || 'misc');
  const [tint, setTint] = useState(note.tint || PAPER_TINTS[0]);
  const [sticker, setSticker] = useState(note.sticker || '');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(note.image_url || null);
  const [saving, setSaving] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileRef = useRef();

  function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setUploadError('');
  }

  function removePhoto() {
    setPhotoFile(null);
    setPhotoPreview(null);
    if (fileRef.current) fileRef.current.value = '';
  }

  async function handleSave() {
    setSaving(true);
    setUploadError('');
    const patch = { title, category, tint, sticker };

    if (note.type === 'text') patch.body = body;
    if (note.type === 'checklist') patch.items = textToItems(itemsText, note.items);

    if (photoFile) {
      try {
        patch.image_url = await uploadNoteImage(userId, photoFile);
      } catch {
        setUploadError('Photo upload failed — check your storage bucket is set up.');
        setSaving(false);
        return;
      }
    } else if (!photoPreview) {
      patch.image_url = null;
    }

    await onSave(note.id, patch);
    setSaving(false);
    onClose();
  }

  return (
    <Modal open onClose={onClose} title="Edit note" wide>
      <div className="add-note-form">
        <div className="form-row">
          <label>Title</label>
          <input className="form-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Note title…" />
        </div>

        {note.type === 'text' && (
          <div className="form-row">
            <label>Body</label>
            <textarea className="form-input" rows={6} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write your note…" />
          </div>
        )}

        {note.type === 'checklist' && (
          <div className="form-row">
            <label>Items (one per line — checked status preserved)</label>
            <textarea className="form-input" rows={8} value={itemsText} onChange={(e) => setItemsText(e.target.value)} />
          </div>
        )}

        <div className="form-row">
          <label>Category</label>
          <select className="form-input" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <label>Paper color</label>
          <div className="tint-row">
            {PAPER_TINTS.map((t) => (
              <button key={t} className={`tint-dot${tint === t ? ' selected' : ''}`} style={{ background: t }} onClick={() => setTint(t)} />
            ))}
          </div>
        </div>

        <div className="form-row">
          <label>Sticker</label>
          <div className="sticker-row">
            <button className={`sticker-btn${sticker === '' ? ' selected' : ''}`} onClick={() => setSticker('')}>none</button>
            {STICKERS.map((s) => (
              <button key={s} className={`sticker-btn${sticker === s ? ' selected' : ''}`} onClick={() => setSticker(s)}>{s}</button>
            ))}
          </div>
        </div>

        <div className="form-row">
          <label>Photo / Screenshot</label>
          {photoPreview ? (
            <div className="photo-preview">
              <img src={photoPreview} alt="Attached" />
              <button className="photo-remove" onClick={removePhoto}><X size={14} /> Remove</button>
            </div>
          ) : (
            <label className="btn-secondary photo-upload-btn">
              <ImagePlus size={16} /> Attach photo
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={handlePhotoChange} />
            </label>
          )}
          {uploadError && <p className="signin-error">{uploadError}</p>}
        </div>

        <div className="form-actions">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
