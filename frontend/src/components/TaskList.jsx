import { Inbox, LayoutList, SearchX } from 'lucide-react';
import { TaskItem } from './TaskItem';

export function TaskList({ 
  tasks, 
  loading, 
  searchQuery, 
  priorityFilter, 
  focusMode,
  onToggle, 
  onUpdate, 
  onDelete 
}) {
  if (loading) {
    return (
      <div className="state-container">
        <div className="state-icon">
          <LayoutList size={48} />
        </div>
        <h2 className="state-title">Loading Tasks...</h2>
      </div>
    );
  }

  if (tasks.length === 0) {
    if (searchQuery || priorityFilter) {
      return (
        <div className="state-container">
          <div className="state-icon">
            <SearchX size={48} />
          </div>
          <h2 className="state-title">No matches found</h2>
          <p className="state-message">
            Try adjusting your search or filters.
          </p>
        </div>
      );
    }

    return (
      <div className="state-container">
        <div className="state-icon">
          <Inbox size={48} />
        </div>
        <h2 className="state-title">You're all caught up!</h2>
        <p className="state-message">
          Add a new task above to get started.
        </p>
      </div>
    );
  }

  let displayTasks = tasks;

  // In Focus Mode, sort completed tasks to the bottom
  if (focusMode) {
    const incomplete = tasks.filter(t => !t.completed);
    const completed = tasks.filter(t => t.completed);
    displayTasks = [...incomplete, ...completed];
  }

  return (
    <ul className="task-list" aria-label="Task list">
      {displayTasks.map(task => (
        <TaskItem 
          key={task.id} 
          task={task} 
          isFocusDimmed={focusMode && task.completed}
          onToggle={onToggle} 
          onUpdate={onUpdate} 
          onDelete={onDelete} 
        />
      ))}
    </ul>
  );
}
