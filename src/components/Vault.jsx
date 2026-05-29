import { useMemo, useState } from 'react';

function getISOWeek(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
  const yearStart = new Date(d.getFullYear(), 0, 1);
  return { week: Math.ceil((((d - yearStart) / 86400000) + 1) / 7), year: d.getFullYear() };
}

function groupNotes(notes, view) {
  const groups = new Map();
  notes.forEach((note) => {
    const d = new Date(note.created_at);
    let key;
    if (view === 'week') {
      const { week, year } = getISOWeek(d);
      key = `Week ${week} · ${year}`;
    } else if (view === 'month') {
      key = d.toLocaleString('default', { month: 'long', year: 'numeric' });
    } else {
      const q = Math.ceil((d.getMonth() + 1) / 3);
      key = `Q${q} ${d.getFullYear()}`;
    }
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(note);
  });
  return groups;
}

function VaultCard({ note }) {
  const [expanded, setExpanded] = useState(false);
  const items = note.items || [];
  const done = items.filter((i) => i.done).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;
  const preview = expanded ? items : items.slice(0, 4);

  return (
    <div className="vault-card">
      <div className="vault-card-header">
        <span className="vault-card-title">{note.title || 'Untitled'}</span>
        <span className="vault-pct" style={{ color: pct === 100 ? '#006c52' : '#67558c' }}>{pct}%</span>
      </div>
      <div className="vault-progress">
        <div className="vault-progress-fill" style={{ width: `${pct}%`, background: pct === 100 ? '#006c52' : '#67558c' }} />
      </div>
      <p className="vault-card-meta">{done}/{items.length} items · {new Date(note.created_at).toLocaleDateString()}</p>
      <ul className="vault-items">
        {preview.map((item, i) => (
          <li key={i} className={`vault-item${item.done ? ' done' : ''}`}>
            <span className={`vault-check${item.done ? ' checked' : ''}`} />
            {item.text}
          </li>
        ))}
      </ul>
      {items.length > 4 && (
        <button className="vault-show-more" onClick={() => setExpanded((e) => !e)}>
          {expanded ? 'Show less' : `+${items.length - 4} more`}
        </button>
      )}
    </div>
  );
}

export default function Vault({ notes }) {
  const [view, setView] = useState('month');

  const checklists = useMemo(
    () => notes.filter((n) => n.type === 'checklist'),
    [notes]
  );

  const groups = useMemo(() => groupNotes(checklists, view), [checklists, view]);

  return (
    <div className="vault-view">
      <div className="vault-header">
        <div>
          <h2 className="vault-title">Vault 🗄️</h2>
          <p className="vault-sub">Your checklist history, organized by time</p>
        </div>
        <div className="vault-view-tabs">
          {['week', 'month', 'quarter'].map((v) => (
            <button
              key={v}
              className={`vault-view-tab${view === v ? ' active' : ''}`}
              onClick={() => setView(v)}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {checklists.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">🗄️</span>
          <p>No checklist notes yet — create a checklist note to see it here.</p>
        </div>
      ) : (
        <div className="vault-groups">
          {[...groups.entries()].map(([period, periodNotes]) => (
            <div key={period} className="vault-group">
              <h3 className="vault-period">{period} <span className="vault-period-count">{periodNotes.length}</span></h3>
              <div className="vault-cards">
                {periodNotes.map((note) => <VaultCard key={note.id} note={note} />)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
