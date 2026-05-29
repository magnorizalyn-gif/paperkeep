import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

export default function TasksView({ tasks, onAdd, onToggle, onDelete }) {
  const [text, setText] = useState('');
  const [adding, setAdding] = useState(false);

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

  return (
    <div className="tasks-view">
      <div className="tasks-header">
        <div>
          <h2 className="tasks-date">{today}</h2>
          <p className="tasks-subtitle">
            {done}/{tasks.length} tasks complete
            {tasks.length > 0 && pct === 100 && ' 🎉'}
          </p>
        </div>
        <div className="tasks-progress-badge">{pct}%</div>
      </div>

      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>

      <form onSubmit={handleAdd} className="add-task-form">
        <input
          className="form-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a task for today…"
        />
        <button type="submit" className="btn-primary" disabled={adding || !text.trim()}>
          <Plus size={16} />
        </button>
      </form>

      <ul className="task-list">
        {tasks.length === 0 && (
          <li className="empty-state">
            <span className="empty-icon">🌱</span>
            <p>No tasks yet. What do you want to achieve today?</p>
          </li>
        )}
        {tasks.map((task) => (
          <li key={task.id} className={`task-item${task.done ? ' done' : ''}`}>
            <button className={`task-check${task.done ? ' checked' : ''}`} onClick={() => onToggle(task.id)}>
              {task.done && '✓'}
            </button>
            <span className="task-text">{task.text}</span>
            <button className="icon-btn danger task-del" onClick={() => onDelete(task.id)}>
              <Trash2 size={14} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
