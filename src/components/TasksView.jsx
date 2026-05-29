import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

const WASHI_POSITIONS = ['left-4', 'left-12', 'left-24', 'right-8', 'right-16'];
const WASHI_COLORS = [
  'var(--secondary-container)',
  'var(--tertiary-fixed)',
  'var(--primary-fixed)',
  'var(--secondary-container)',
  'var(--tertiary-fixed-dim)',
];
const STICKER_ICONS = ['⭐', '🎉', '✨', '🌟', '💫', '🏆'];

export default function TasksView({ tasks, onAdd, onToggle, onDelete }) {
  const [text, setText] = useState('');
  const [adding, setAdding] = useState(false);
  const [recentlyDone, setRecentlyDone] = useState(new Set());

  const done = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  async function handleAdd(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setAdding(true);
    await onAdd(text.trim());
    setText('');
    setAdding(false);
  }

  async function handleToggle(id) {
    const wasDone = tasks.find((t) => t.id === id)?.done;
    await onToggle(id);
    if (!wasDone) {
      setRecentlyDone((s) => new Set(s).add(id));
      setTimeout(() => setRecentlyDone((s) => { const n = new Set(s); n.delete(id); return n; }), 2000);
    }
  }

  return (
    <div className="tasks-view">
      {/* Ribbon banner */}
      <div className="tasks-ribbon">
        <div className="tasks-ribbon-content">
          <h2 className="tasks-date">{today}</h2>
          <div className="tasks-ribbon-meta">
            <p className="tasks-subtitle">
              {done}/{tasks.length} quests complete {pct === 100 && tasks.length > 0 ? '🎉' : ''}
            </p>
            <span className="tasks-progress-badge">{pct}%</span>
          </div>
        </div>
      </div>

      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>

      <form onSubmit={handleAdd} className="add-task-form">
        <input
          className="form-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a quest for today…"
        />
        <button type="submit" className="btn-primary" disabled={adding || !text.trim()}>
          <Plus size={16} />
        </button>
      </form>

      <ul className="task-list">
        {tasks.length === 0 && (
          <li className="empty-state">
            <span className="empty-icon">🌱</span>
            <p>No quests yet. What will you achieve today?</p>
          </li>
        )}
        {tasks.map((task, i) => (
          <li key={task.id} className={`task-item${task.done ? ' done' : ''}`}>
            {/* Washi tape accent */}
            <div
              className={`task-washi ${WASHI_POSITIONS[i % WASHI_POSITIONS.length]}`}
              style={{
                backgroundColor: WASHI_COLORS[i % WASHI_COLORS.length],
                transform: `rotate(${i % 2 === 0 ? '-8deg' : '8deg'})`,
              }}
            />
            <div className="task-item-inner">
              <button
                className={`task-check${task.done ? ' checked' : ''}`}
                onClick={() => handleToggle(task.id)}
              >
                {task.done && '✓'}
              </button>
              <div className="task-info">
                <span className="task-text">{task.text}</span>
              </div>
              <button className="icon-btn danger task-del" onClick={() => onDelete(task.id)}>
                <Trash2 size={14} />
              </button>
            </div>
            {/* Sticker unlock when completed */}
            {recentlyDone.has(task.id) && (
              <div className="task-sticker">
                <span style={{ fontSize: '22px' }}>
                  {STICKER_ICONS[i % STICKER_ICONS.length]}
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
