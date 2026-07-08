import { CheckCircle2, Moon, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

export function Sidebar({ tasks }) {
  const { theme, toggleTheme } = useTheme();

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const remainingCount = totalCount - completedCount;

  return (
    <aside className="sidebar">
      <div className="brand">
        <CheckCircle2 className="brand-icon" size={28} />
        <span>Task Tracker</span>
      </div>

      <div className="status-summary">
        <h3>Overview</h3>
        <div className="status-grid">
          <div className="status-card">
            <span className="status-value total">{totalCount}</span>
            <span className="status-label">Total</span>
          </div>
          <div className="status-card">
            <span className="status-value completed">{completedCount}</span>
            <span className="status-label">Done</span>
          </div>
          <div className="status-card">
            <span className="status-value remaining">{remainingCount}</span>
            <span className="status-label">Left</span>
          </div>
        </div>
      </div>

      <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
      </button>
    </aside>
  );
}
