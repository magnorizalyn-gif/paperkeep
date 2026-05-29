import { XP_PER_LEVEL } from '../data/constants';

export default function Board({ profile, level, xpInLevel }) {
  if (!profile) return null;
  const pct = Math.round((xpInLevel / XP_PER_LEVEL) * 100);

  return (
    <div className="board">
      <div className="board-stats">
        <div className="stat-chip">
          <span className="stat-label">Lv</span>
          <span className="stat-value">{level}</span>
        </div>
        <div className="stat-chip">
          <span className="stat-value">{profile.streak_count}🔥</span>
        </div>
        <div className="stat-chip">
          <span className="stat-label">XP</span>
          <span className="stat-value">{profile.xp}</span>
        </div>
      </div>

      <div className="xp-section">
        <span className="xp-label-text">Lv {level}</span>
        <div className="xp-track">
          <div className="xp-fill" style={{ width: `${pct}%` }} />
        </div>
        <span className="xp-pct">{pct}%</span>
      </div>
    </div>
  );
}
