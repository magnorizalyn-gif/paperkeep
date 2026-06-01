import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { useNotes } from './hooks/useNotes';
import { useTasks } from './hooks/useTasks';
import { useProfile } from './hooks/useProfile';
import { TABS } from './data/constants';
import SignIn from './components/SignIn';
import Board from './components/Board';
import SidebarProfile from './components/SidebarProfile';
import NotesView from './components/NotesView';
import TasksView from './components/TasksView';
import Studio from './components/Studio';
import Vault from './components/Vault';
import QuoteModal from './components/QuoteModal';

// Slight rotation per nav item for the scrapbook feel
const NAV_ROTATIONS = ['-2deg', '1deg', '-1deg', '1.5deg'];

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
  const { profile, level, xpInLevel, awardNoteXP, awardTaskXP, updateProfile } = useProfile(userId);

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

      {/* ── Fixed left sidebar ── */}
      <aside className="sidebar">
        <SidebarProfile
          profile={profile}
          userId={userId}
          onUpdate={updateProfile}
        />

        <nav className="sidebar-nav">
          {TABS.map((t, i) => (
            <button
              key={t.id}
              className={`sidebar-item${tab === t.id ? ' active' : ''}`}
              style={{ transform: tab === t.id ? 'rotate(-2deg)' : `rotate(${NAV_ROTATIONS[i]})` }}
              onClick={() => setTab(t.id)}
            >
              <span className="material-symbols-outlined">{t.icon}</span>
              <span className="sidebar-item-label">{t.label}</span>
            </button>
          ))}
        </nav>

        <div className="quote-btn-wrap">
          <QuoteModal />
        </div>

        <div className="sidebar-footer">
          <button className="sidebar-signout" onClick={() => supabase.auth.signOut()}>
            <span className="material-symbols-outlined">logout</span> Sign out
          </button>
        </div>
      </aside>

      {/* ── Right panel ── */}
      <div className="main-area">

        {/* Top bar */}
        <header className="top-bar">
          <h1 className="top-logo">PaperKeep</h1>
          <Board profile={profile} level={level} xpInLevel={xpInLevel} />
        </header>

        {/* Content */}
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
            <Vault notes={notes} userId={userId} />
          )}
        </main>
      </div>

      {/* FAB — AI Studio shortcut */}
      {tab !== 'studio' && (
        <button className="fab" onClick={() => setTab('studio')} title="Open AI Studio">
          <span className="material-symbols-outlined">auto_awesome</span>
        </button>
      )}

      {/* ── Mobile bottom nav ── */}
      <nav className="mobile-bottom-nav">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`mobile-nav-item${tab === t.id ? ' active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            <span className="material-symbols-outlined">{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
