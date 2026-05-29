import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { useNotes } from './hooks/useNotes';
import { useTasks } from './hooks/useTasks';
import { useProfile } from './hooks/useProfile';
import { TABS } from './data/constants';
import SignIn from './components/SignIn';
import Board from './components/Board';
import NotesView from './components/NotesView';
import TasksView from './components/TasksView';
import Studio from './components/Studio';
import Vault from './components/Vault';

function useSession() {
  const [session, setSession] = useState(undefined);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);
  return session;
}

export default function App() {
  const session = useSession();
  const userId = session?.user?.id;
  const [tab, setTab] = useState('notes');

  const { notes, trashedNotes, addNote, updateNote, deleteNote, restoreNote, permanentlyDelete, reorderNotes } = useNotes(userId);
  const { tasks, addTask, toggleTask, deleteTask } = useTasks(userId);
  const { profile, level, xpInLevel, awardNoteXP, awardTaskXP } = useProfile(userId);

  if (session === undefined) return <div className="splash">Loading…</div>;
  if (!session) return <SignIn />;

  async function handleAddNote(note) {
    await addNote(note);
    awardNoteXP();
  }

  async function handleToggleTask(id) {
    const completed = await toggleTask(id);
    if (completed) awardTaskXP();
  }

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="nav-logo">PaperKeep</div>
        <nav className="nav-tabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`nav-tab${tab === t.id ? ' active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <span className="material-symbols-outlined nav-icon">{t.icon}</span>
              <span className="nav-label">{t.label}</span>
            </button>
          ))}
        </nav>
        <button className="btn-ghost sign-out" onClick={() => supabase.auth.signOut()}>
          Sign out
        </button>
      </header>

      <Board profile={profile} level={level} xpInLevel={xpInLevel} />

      <main className="main-content">
        {tab === 'notes' && (
          <NotesView
            userId={userId}
            notes={notes}
            trashedNotes={trashedNotes}
            onAdd={handleAddNote}
            onUpdate={updateNote}
            onDelete={deleteNote}
            onRestore={restoreNote}
            onPermanentDelete={permanentlyDelete}
            onReorder={reorderNotes}
          />
        )}
        {tab === 'tasks' && (
          <TasksView
            tasks={tasks}
            onAdd={addTask}
            onToggle={handleToggleTask}
            onDelete={deleteTask}
          />
        )}
        {tab === 'studio' && (
          <Studio userId={userId} onAddNote={handleAddNote} />
        )}
        {tab === 'vault' && (
          <Vault notes={notes} />
        )}
      </main>

      <button className="fab" onClick={() => setTab('studio')} title="Open AI Studio">
        <span className="material-symbols-outlined">auto_awesome</span>
      </button>
    </div>
  );
}
