import { useState, useRef } from 'react';
import { Plus, RotateCcw, Trash2, ImagePlus, X } from 'lucide-react';
import {
  DndContext, closestCenter, PointerSensor,
  useSensor, useSensors, DragOverlay,
} from '@dnd-kit/core';
import {
  SortableContext, useSortable,
  rectSortingStrategy, arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import NoteCard from './NoteCard';
import EditNoteModal from './EditNoteModal';
import Modal from './ui/Modal';
import { CATEGORIES, PAPER_TINTS, STICKERS } from '../data/constants';
import { uploadNoteImage } from '../lib/storage';

export const noteHasContent = (n) =>
  n.title?.trim() || n.body?.trim() || (n.items?.length > 0) || n.table || n.chart || n.image_url;

/* ── Add Note Form ── */
function AddNoteForm({ userId, onAdd, onClose }) {
  const [type, setType] = useState('text');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('misc');
  const [tint, setTint] = useState(PAPER_TINTS[0]);
  const [sticker, setSticker] = useState('');
  const [checklistText, setChecklistText] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileRef = useRef();

  function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function handleAdd() {
    setSaving(true);
    setUploadError('');

    // Require at least a title or content
    const hasContent = title.trim() || body.trim() || checklistText.trim() || photoFile;
    if (!hasContent) {
      setUploadError('Add a title or some content before saving.');
      setSaving(false);
      return;
    }

    let image_url = null;
    if (photoFile) {
      try {
        image_url = await uploadNoteImage(userId, photoFile);
      } catch {
        setUploadError('Photo upload failed — make sure your note-images bucket is set up in Supabase.');
        setSaving(false);
        return;
      }
    }
    const base = { type, title: title.trim(), category, tint, sticker, image_url, rotate: (Math.random() * 2 - 1).toFixed(1) };
    if (type === 'text') Object.assign(base, { body: body.trim() });
    if (type === 'checklist') {
      const items = checklistText.split('\n').filter(Boolean).map((t) => ({ text: t.trim(), done: false }));
      Object.assign(base, { items });
    }
    await onAdd(base);
    setSaving(false);
    onClose();
  }

  return (
    <div className="add-note-form">
      <div className="form-row">
        <label>Type</label>
        <div className="type-tabs">
          {['text', 'checklist'].map((t) => (
            <button key={t} className={`type-tab${type === t ? ' active' : ''}`} onClick={() => setType(t)}>{t}</button>
          ))}
        </div>
      </div>
      <div className="form-row">
        <label>Title</label>
        <input className="form-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Give it a name…" />
      </div>
      {type === 'text' && (
        <div className="form-row">
          <label>Body</label>
          <textarea className="form-input" rows={5} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write your note…" />
        </div>
      )}
      {type === 'checklist' && (
        <div className="form-row">
          <label>Items (one per line)</label>
          <textarea className="form-input" rows={5} value={checklistText} onChange={(e) => setChecklistText(e.target.value)} placeholder={"Buy milk\nCall dentist\n…"} />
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
            <button className="photo-remove" onClick={() => { setPhotoFile(null); setPhotoPreview(null); if (fileRef.current) fileRef.current.value = ''; }}>
              <X size={14} /> Remove
            </button>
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
        <button className="btn-primary" onClick={handleAdd} disabled={saving}>{saving ? 'Saving…' : 'Add note'}</button>
      </div>
    </div>
  );
}

/* ── Sortable wrapper ── */
function SortableNoteCard({ note, cardIndex, ...props }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: note.id });
  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0 : 1,
        position: 'relative',
      }}
    >
      <NoteCard note={note} cardIndex={cardIndex} dragListeners={listeners} dragAttributes={attributes} {...props} />
    </div>
  );
}

/* ── Trash View ── */
function TrashView({ trashedNotes, onRestore, onPermanentDelete }) {
  const [confirmId, setConfirmId] = useState(null);

  if (trashedNotes.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon">🗑️</span>
        <p>Trash is empty</p>
      </div>
    );
  }

  return (
    <div className="trash-view">
      <p className="trash-hint">Notes here are not permanently deleted — restore or remove them forever.</p>
      <div className="notes-grid">
        {trashedNotes.map((note) => (
          <div key={note.id} className="trash-card">
            <div className="trash-card-meta">
              <span className="note-chip" style={{ background: '#e4e3db', color: '#49454f' }}>
                {CATEGORIES.find((c) => c.id === note.category)?.label ?? 'Misc'}
              </span>
              <span className="trash-date">Deleted {new Date(note.deleted_at).toLocaleDateString()}</span>
            </div>
            {note.title && <p className="trash-title">{note.title}</p>}
            {note.body && <p className="trash-body">{note.body.slice(0, 80)}{note.body.length > 80 ? '…' : ''}</p>}
            {note.items && <p className="trash-body">{note.items.length} checklist item{note.items.length !== 1 ? 's' : ''}</p>}
            <div className="trash-actions">
              <button className="btn-secondary trash-btn" onClick={() => onRestore(note.id)}>
                <RotateCcw size={14} /> Restore
              </button>
              {confirmId === note.id ? (
                <div className="trash-confirm">
                  <span>Delete forever?</span>
                  <button className="btn-danger-sm" onClick={() => { onPermanentDelete(note.id); setConfirmId(null); }}>Yes</button>
                  <button className="btn-ghost" onClick={() => setConfirmId(null)}>No</button>
                </div>
              ) : (
                <button className="btn-danger trash-btn" onClick={() => setConfirmId(note.id)}>
                  <Trash2 size={14} /> Delete forever
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Main NotesView ── */
export default function NotesView({ userId, notes, trashedNotes, onAdd, onUpdate, onDelete, onRestore, onPermanentDelete, onReorder }) {
  const [filter, setFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const filtered = (filter === 'all' ? notes : notes.filter((n) => n.category === filter)).filter(noteHasContent);
  const activeNote = notes.find((n) => n.id === activeId);

  function handleDuplicate(note) {
    const { id, created_at, user_id, deleted_at, ...rest } = note;
    onAdd({ ...rest, title: rest.title ? `${rest.title} (copy)` : undefined, pinned: false });
  }

  function handleDragEnd(event) {
    const { active, over } = event;
    setActiveId(null);
    if (!over || active.id === over.id) return;
    const oldIndex = filtered.findIndex((n) => n.id === active.id);
    const newIndex = filtered.findIndex((n) => n.id === over.id);
    const reordered = arrayMove(filtered, oldIndex, newIndex);
    if (filter === 'all') {
      onReorder(reordered);
    } else {
      const others = notes.filter((n) => n.category !== filter);
      onReorder([...reordered, ...others]);
    }
  }

  return (
    <div className="notes-view">
      <div className="notes-toolbar">
        <div className="filter-tabs">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              className={`filter-tab${filter === c.id ? ' active' : ''}`}
              style={filter === c.id ? { background: c.bg, color: c.color } : {}}
              onClick={() => setFilter(c.id)}
            >
              {c.label}
            </button>
          ))}
          <button
            className={`filter-tab trash-tab${filter === 'trash' ? ' active' : ''}`}
            onClick={() => setFilter('trash')}
          >
            🗑️ Trash {trashedNotes.length > 0 && <span className="trash-count">{trashedNotes.length}</span>}
          </button>
        </div>
        {filter !== 'trash' && (
          <button className="btn-primary fab-inline" onClick={() => setShowAdd(true)}>
            <Plus size={16} /> New note
          </button>
        )}
      </div>

      {filter === 'trash' ? (
        <TrashView trashedNotes={trashedNotes} onRestore={onRestore} onPermanentDelete={onPermanentDelete} />
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={({ active }) => setActiveId(active.id)}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveId(null)}
        >
          <SortableContext items={filtered.map((n) => n.id)} strategy={rectSortingStrategy}>
            <div className="notes-grid">
              {filtered.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-icon">📋</span>
                  <p>No notes yet. Add your first one!</p>
                </div>
              ) : (
                filtered.map((note, i) => (
                  <SortableNoteCard
                    key={note.id}
                    note={note}
                    cardIndex={i}
                    onUpdate={onUpdate}
                    onDelete={onDelete}
                    onDuplicate={handleDuplicate}
                    onEdit={setEditingNote}
                  />
                ))
              )}
            </div>
          </SortableContext>
          <DragOverlay dropAnimation={{ duration: 200 }}>
            {activeNote && (
              <div style={{ opacity: 0.9, transform: 'rotate(2deg)', cursor: 'grabbing' }}>
                <NoteCard note={activeNote} onUpdate={() => {}} onDelete={() => {}} onDuplicate={() => {}} onEdit={() => {}} />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      )}

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="New note">
        <AddNoteForm userId={userId} onAdd={onAdd} onClose={() => setShowAdd(false)} />
      </Modal>

      {editingNote && (
        <EditNoteModal
          note={editingNote}
          userId={userId}
          onSave={onUpdate}
          onClose={() => setEditingNote(null)}
        />
      )}
    </div>
  );
}
