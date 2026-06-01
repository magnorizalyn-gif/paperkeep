import { useMemo, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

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

function groupTasks(tasks, view) {
  const periods = new Map();
  [...tasks]
    .sort((a, b) => b.day.localeCompare(a.day))
    .forEach((task) => {
      const d = new Date(task.day + 'T00:00:00');
      let periodKey;
      if (view === 'week') {
        const { week, year } = getISOWeek(d);
        periodKey = `Week ${week} · ${year}`;
      } else if (view === 'month') {
        periodKey = d.toLocaleString('default', { month: 'long', year: 'numeric' });
      } else {
        periodKey = String(d.getFullYear());
      }
      if (!periods.has(periodKey)) periods.set(periodKey, new Map());
      const dayKey = task.day;
      if (!periods.get(periodKey).has(dayKey)) periods.get(periodKey).set(dayKey, []);
      periods.get(periodKey).get(dayKey).push(task);
    });
  return periods;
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

function TaskDayCard({ day, tasks }) {
  const [expanded, setExpanded] = useState(false);
  const done = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const preview = expanded ? tasks : tasks.slice(0, 4);
  const dateLabel = new Date(day + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long', month: 'short', day: 'numeric',
  });

  return (
    <div className="vault-card">
      <div className="vault-card-header">
        <span className="vault-card-title">{dateLabel}</span>
        <span className="vault-pct" style={{ color: pct === 100 ? '#006c52' : '#67558c' }}>{pct}%</span>
      </div>
      <div className="vault-progress">
        <div className="vault-progress-fill" style={{ width: `${pct}%`, background: pct === 100 ? '#006c52' : '#67558c' }} />
      </div>
      <p className="vault-card-meta">{done}/{tasks.length} quests complete</p>
      <ul className="vault-items">
        {preview.map((task) => (
          <li key={task.id} className={`vault-item${task.done ? ' done' : ''}`}>
            <span className={`vault-check${task.done ? ' checked' : ''}`} />
            {task.text}
          </li>
        ))}
      </ul>
      {tasks.length > 4 && (
        <button className="vault-show-more" onClick={() => setExpanded((e) => !e)}>
          {expanded ? 'Show less' : `+${tasks.length - 4} more`}
        </button>
      )}
    </div>
  );
}

export default function Vault({ notes, userId }) {
  const [contentTab, setContentTab] = useState('notes');
  const [view, setView] = useState('month');
  const [allTasks, setAllTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);

  useEffect(() => {
    if (contentTab !== 'checklist' || !userId) return;
    setLoadingTasks(true);
    supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('day', { ascending: false })
      .then(({ data }) => {
        if (data) setAllTasks(data);
        setLoadingTasks(false);
      });
  }, [contentTab, userId]);

  function handleContentTab(tab) {
    setContentTab(tab);
    setView('month');
  }

  const checklists = useMemo(() => notes.filter((n) => n.type === 'checklist'), [notes]);
  const noteGroups = useMemo(() => groupNotes(checklists, view), [checklists, view]);
  const taskGroups = useMemo(() => groupTasks(allTasks, view), [allTasks, view]);

  const viewOptions = contentTab === 'checklist'
    ? ['week', 'month', 'year']
    : ['week', 'month', 'quarter'];

  return (
    <div className="vault-view">
      <div className="vault-header">
        <div>
          <h2 className="vault-title">Vault 🗄️</h2>
          <p className="vault-sub">Your history, organized by time</p>
        </div>
        <div className="vault-view-tabs">
          {viewOptions.map((v) => (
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

      <div className="vault-content-tabs">
        <button
          className={`vault-content-tab${contentTab === 'notes' ? ' active' : ''}`}
          onClick={() => handleContentTab('notes')}
        >
          📋 Notes
        </button>
        <button
          className={`vault-content-tab${contentTab === 'checklist' ? ' active' : ''}`}
          onClick={() => handleContentTab('checklist')}
        >
          ✅ Checklist
        </button>
      </div>

      {contentTab === 'notes' && (
        checklists.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🗄️</span>
            <p>No checklist notes yet — create a checklist note to see it here.</p>
          </div>
        ) : (
          <div className="vault-groups">
            {[...noteGroups.entries()].map(([period, periodNotes]) => (
              <div key={period} className="vault-group">
                <h3 className="vault-period">
                  {period} <span className="vault-period-count">{periodNotes.length}</span>
                </h3>
                <div className="vault-cards">
                  {periodNotes.map((note) => <VaultCard key={note.id} note={note} />)}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {contentTab === 'checklist' && (
        loadingTasks ? (
          <div className="empty-state"><p>Loading…</p></div>
        ) : allTasks.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">✅</span>
            <p>No quests yet — add tasks from the Tasks tab to see them here.</p>
          </div>
        ) : (
          <div className="vault-groups">
            {[...taskGroups.entries()].map(([period, dayMap]) => (
              <div key={period} className="vault-group">
                <h3 className="vault-period">
                  {period}{' '}
                  <span className="vault-period-count">
                    {dayMap.size} day{dayMap.size !== 1 ? 's' : ''}
                  </span>
                </h3>
                <div className="vault-cards">
                  {[...dayMap.entries()].map(([day, dayTasks]) => (
                    <TaskDayCard key={day} day={day} tasks={dayTasks} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
