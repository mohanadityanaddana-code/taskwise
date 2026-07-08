import { useState } from 'react';
import { Edit2, Trash2, X, Save } from 'lucide-react';

const PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' }
];

export function TaskItem({ task, isFocusDimmed, onToggle, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editPriority, setEditPriority] = useState(task.priority);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleSave = async () => {
    if (!editTitle.trim()) return;
    setIsUpdating(true);
    const success = await onUpdate(task.id, { title: editTitle.trim(), priority: editPriority });
    if (success) {
      setIsEditing(false);
    }
    setIsUpdating(false);
  };

  const handleCancel = () => {
    setEditTitle(task.title);
    setEditPriority(task.priority);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <li className="task-item">
        <div className="edit-form">
          <input 
            type="text" 
            className="input-field" 
            value={editTitle} 
            onChange={e => setEditTitle(e.target.value)}
            disabled={isUpdating}
            autoFocus
          />
          <select 
            className="input-field"
            value={editPriority}
            onChange={e => setEditPriority(e.target.value)}
            disabled={isUpdating}
          >
            {PRIORITIES.map(p => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
          <div className="edit-actions">
            <button className="btn btn-ghost" onClick={handleCancel} disabled={isUpdating}>
              <X size={16} /> Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSave} disabled={isUpdating || !editTitle.trim()}>
              <Save size={16} /> Save
            </button>
          </div>
        </div>
      </li>
    );
  }

  const classes = [
    'task-item',
    task.completed ? 'is-completed' : '',
    isFocusDimmed ? 'is-focus-dimmed' : ''
  ].filter(Boolean).join(' ');

  return (
    <li className={classes}>
      <div className="task-checkbox-container">
        <input 
          type="checkbox" 
          className="task-checkbox"
          checked={task.completed}
          onChange={() => onToggle(task)}
          aria-label={`Mark task "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
        />
      </div>
      
      <div className="task-content">
        <h3 className="task-title">{task.title}</h3>
        <div className="task-meta">
          <span className={`badge badge-${task.priority}`}>
            {task.priority}
          </span>
        </div>
      </div>

      <div className="task-actions">
        <button 
          className="btn btn-ghost btn-icon" 
          onClick={() => setIsEditing(true)}
          aria-label={`Edit task "${task.title}"`}
        >
          <Edit2 size={16} />
        </button>
        <button 
          className="btn btn-ghost btn-icon btn-danger" 
          onClick={() => onDelete(task.id)}
          aria-label={`Delete task "${task.title}"`}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </li>
  );
}
