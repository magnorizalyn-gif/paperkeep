import { XP_PER_LEVEL } from '../data/constants';

export default function Board({ profile, level, xpInLevel }) {
  if (!profile) return null;

  const pct = Math.round((xpInLevel / XP_PER_LEVEL) * 100);
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="board">
      <div className="board-greeting">
        <div>
          <h2 className="board-hello">Good day! ✨</h2>
          <p className="board-date">{today}</p>
        </div>
        <div className="board-stats">
          <div className="stat-chip">
            <span className="stat-label">Level</span>
            <span className="stat-value">{level}</span>
          </div>
          <div className="stat-chip">
            <span className="stat-label">Streak</span>
            <span className="stat-value">{profile.streak_count}🔥</span>
          </div>
          <div className="stat-chip">
            <span className="stat-label">XP</span>
            <span className="stat-value">{profile.xp}</span>
          </div>
        </div>
      </div>

      <div className="xp-section">
        <div className="xp-label">
          <span className="handwritten">Level {level} progress</span>
          <span className="xp-nums">{xpInLevel} / {XP_PER_LEVEL} XP</span>
        </div>
        <div className="xp-track">
          <div className="xp-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}
