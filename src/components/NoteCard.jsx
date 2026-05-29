import { useState } from 'react';
import { Trash2, Pin, PinOff, ChevronDown, ChevronUp, Copy, GripVertical, Pencil } from 'lucide-react';
import { CATEGORIES, PAPER_TINTS } from '../data/constants';

// Washi tape colors cycling across cards
const WASHI_COLORS = [
  '#b19cd9', // lavender
  '#8ff6d0', // mint
  '#edbca6', // peach
  '#d2bcfb', // light purple
  '#73d9b5', // teal
  '#ffdbcc', // cream peach
];

function CategoryChip({ category }) {
  const cat = CATEGORIES.find((c) => c.id === category) || CATEGORIES[CATEGORIES.length - 1];
  return (
    <span className="note-chip" style={{ background: cat.bg, color: cat.color }}>
      {cat.label}
    </span>
  );
}

function ChecklistBody({ items, onToggle }) {
  return (
    <ul className="checklist">
      {(items || []).map((item, i) => (
        <li key={i} className="checklist-item" onClick={() => onToggle(i)}>
          <span className={`check-circle${item.done ? ' checked' : ''}`} />
          <span style={{ textDecoration: item.done ? 'line-through' : 'none', opacity: item.done ? 0.5 : 1 }}>
            {item.text}
          </span>
        </li>
      ))}
    </ul>
  );
}

function TableBody({ table }) {
  if (!table) return null;
  return (
    <div className="note-table-wrap">
      <table className="note-table">
        <thead>
          <tr>{(table.headers || []).map((h, i) => <th key={i}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {(table.rows || []).map((row, i) => (
            <tr key={i}>{(row || []).map((cell, j) => <td key={j}>{cell}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ChartBody({ chart }) {
  if (!chart) return null;
  const max = Math.max(...(chart.data || []).map((d) => d.value), 1);
  return (
    <div>
      <p className="chart-title">{chart.title}</p>
      <div className="chart-bars">
        {(chart.data || []).map((d, i) => (
          <div key={i} className="chart-bar-row">
            <span className="chart-label">{d.label}</span>
            <div className="chart-track">
              <div className="chart-fill" style={{ width: `${(d.value / max) * 100}%` }} />
            </div>
            <span className="chart-value">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function NoteCard({ note, onUpdate, onDelete, onDuplicate, onEdit, dragListeners, dragAttributes, cardIndex = 0 }) {
  const [collapsed, setCollapsed] = useState(false);
  const tint = note.tint || PAPER_TINTS[0];
  const rotate = note.rotate || 0;
  const washiColor = WASHI_COLORS[cardIndex % WASHI_COLORS.length];

  const hasContent = note.title?.trim() || note.body?.trim() || (note.items?.length > 0) || note.table || note.chart || note.image_url;

  function toggleCheckItem(idx) {
    const items = (note.items || []).map((it, i) =>
      i === idx ? { ...it, done: !it.done } : it
    );
    onUpdate(note.id, { items });
  }

  // Empty note — render a tiny dismissible card so it doesn't leave a big blank space
  if (!hasContent) {
    return (
      <div className="note-card note-card-empty">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="note-card-empty-label">Empty note</span>
          <button className="icon-btn danger" onClick={() => onDelete(note.id)} title="Delete">
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="note-card"
      style={{ background: tint, transform: `rotate(${rotate}deg)` }}
    >
      {note.sticker && (
        <div className="note-sticker-overlay">{note.sticker}</div>
      )}
      <div className="note-card-header">
        <CategoryChip category={note.category} />
        <div className="note-actions">
          {dragListeners && (
            <button className="icon-btn drag-handle" {...dragListeners} {...dragAttributes} title="Drag to reorder">
              <GripVertical size={14} />
            </button>
          )}
          <button className="icon-btn" onClick={() => onEdit?.(note)} title="Edit">
            <Pencil size={14} />
          </button>
          <button
            className="icon-btn"
            onClick={() => onUpdate(note.id, { pinned: !note.pinned })}
            title={note.pinned ? 'Unpin' : 'Pin'}
          >
            {note.pinned ? <PinOff size={14} /> : <Pin size={14} />}
          </button>
          <button className="icon-btn" onClick={() => onDuplicate(note)} title="Duplicate">
            <Copy size={14} />
          </button>
          <button className="icon-btn" onClick={() => setCollapsed((c) => !c)}>
            {collapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </button>
          <button className="icon-btn danger" onClick={() => onDelete(note.id)} title="Delete">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {note.title && <h3 className="note-title">{note.title}</h3>}

      {!collapsed && (
        <div className="note-body">
          {note.type === 'text' && note.body && <p className="note-text">{note.body}</p>}
          {note.type === 'checklist' && (
            <ChecklistBody items={note.items} onToggle={toggleCheckItem} />
          )}
          {note.type === 'table' && <TableBody table={note.table} />}
          {note.type === 'chart' && <ChartBody chart={note.chart} />}
          {note.image_url && (
            <img src={note.image_url} alt="Note" className="note-image" />
          )}
        </div>
      )}

      <div className="note-washi" style={{ backgroundColor: washiColor }} />
    </div>
  );
}
