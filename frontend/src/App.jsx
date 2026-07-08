import { useState } from 'react';
import { XCircle } from 'lucide-react';
import { useTasks } from './hooks/useTasks';
import { AppShell } from './components/AppShell';
import { Sidebar } from './components/Sidebar';
import { TaskComposer } from './components/TaskComposer';
import { TaskToolbar } from './components/TaskToolbar';
import { TaskList } from './components/TaskList';
import './App.css';

function App() {
  const {
    tasks,
    loading,
    error,
    priorityFilter,
    setPriorityFilter,
    sortOrder,
    setSortOrder,
    searchQuery,
    setSearchQuery,
    add,
    update,
    remove,
    dismissError
  } = useTasks();

  const [focusMode, setFocusMode] = useState(false);

  const handleToggle = (task) => {
    update(task.id, { completed: !task.completed });
  };

  return (
    <AppShell sidebar={<Sidebar tasks={tasks} />}>
      <header className="page-header">
        <h1>Workspace</h1>
        <p>Manage your tasks efficiently</p>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button onClick={dismissError} className="btn-ghost btn-icon" aria-label="Dismiss error">
            <XCircle size={18} />
          </button>
        </div>
      )}

      <TaskComposer onAdd={add} />

      <TaskToolbar 
        priorityFilter={priorityFilter}
        setPriorityFilter={setPriorityFilter}
        sortOrder={sortOrder}
        setSortOrder={setSortOrder}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        focusMode={focusMode}
        setFocusMode={setFocusMode}
      />

      <TaskList 
        tasks={tasks}
        loading={loading}
        searchQuery={searchQuery}
        priorityFilter={priorityFilter}
        focusMode={focusMode}
        onToggle={handleToggle}
        onUpdate={update}
        onDelete={remove}
      />
    </AppShell>
  );
}

export default App;
