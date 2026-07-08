import { useState, useEffect, useRef } from 'react';
import { Plus } from 'lucide-react';

const PRIORITIES = [
  { value: 'low', label: 'Low Priority' },
  { value: 'medium', label: 'Medium Priority' },
  { value: 'high', label: 'High Priority' }
];

export function TaskComposer({ onAdd }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef(null);

  // Keyboard shortcut for new task
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger if user is typing in another input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      
      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || submitting) return;

    setSubmitting(true);
    const success = await onAdd(title.trim(), priority);
    if (success) {
      setTitle('');
      setPriority('medium');
    }
    setSubmitting(false);
  };

  return (
    <div className="task-composer">
      <form onSubmit={handleSubmit} className="composer-form">
        <div className="composer-row" style={{ position: 'relative', flex: 1 }}>
          <input
            ref={inputRef}
            type="text"
            className="input-field"
            placeholder="What needs to be done?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={submitting}
            aria-label="Task title"
            style={{ width: '100%' }}
          />
          {!title && <div className="keyboard-hint" style={{ right: '0.8rem' }}>N</div>}
        </div>
        <select
          className="input-field priority-select"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          disabled={submitting}
          aria-label="Task priority"
        >
          {PRIORITIES.map(p => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting || !title.trim()}
          aria-label="Add task"
        >
          <Plus size={18} />
          {submitting ? 'Adding...' : 'Add Task'}
        </button>
      </form>
    </div>
  );
}
