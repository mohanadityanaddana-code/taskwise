import { useState, useEffect } from "react";
import { fetchTasks, createTask, updateTask, deleteTask } from "./api";
import "./App.css";

const PRIORITIES = ["low", "medium", "high"];
const PRIORITY_LABELS = { high: "🔴 High", medium: "🟡 Medium", low: "🟢 Low" };

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState("medium");
  const [filterPriority, setFilterPriority] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadTasks();
  }, [filterPriority]);

  async function loadTasks() {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchTasks(filterPriority || null);
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddTask(e) {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;

    try {
      setSubmitting(true);
      setError(null);
      const task = await createTask(title, newPriority);
      // If filtered, only add to list if it matches the filter
      if (!filterPriority || task.priority === filterPriority) {
        setTasks((prev) => [...prev, task]);
      }
      setNewTitle("");
      setNewPriority("medium");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(task) {
    try {
      setError(null);
      const updated = await updateTask(task.id, {
        completed: !task.completed,
      });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handlePriorityChange(task, priority) {
    try {
      setError(null);
      const updated = await updateTask(task.id, { priority });
      if (filterPriority && updated.priority !== filterPriority) {
        // Remove from filtered list if it no longer matches
        setTasks((prev) => prev.filter((t) => t.id !== updated.id));
      } else {
        setTasks((prev) =>
          prev.map((t) => (t.id === updated.id ? updated : t))
        );
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      setError(null);
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  // Status bar stats
  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const remainingCount = totalCount - completedCount;

  return (
    <div className="app">
      <header className="app-header">
        <h1>📋 Task Tracker</h1>
        <p className="subtitle">Stay organized, stay productive</p>
      </header>

      {/* Status Bar */}
      <div className="status-bar" id="status-bar">
        <div className="stat">
          <span className="stat-value" id="stat-total">{totalCount}</span>
          <span className="stat-label">Total</span>
        </div>
        <div className="stat">
          <span className="stat-value stat-completed" id="stat-completed">{completedCount}</span>
          <span className="stat-label">Done</span>
        </div>
        <div className="stat">
          <span className="stat-value stat-remaining" id="stat-remaining">{remainingCount}</span>
          <span className="stat-label">Remaining</span>
        </div>
      </div>

      {error && (
        <div className="error-banner" role="alert" id="error-banner">
          <span>⚠️ {error}</span>
          <button onClick={() => setError(null)} className="error-dismiss">
            ✕
          </button>
        </div>
      )}

      {/* Priority Filter */}
      <div className="filter-bar" id="priority-filter">
        <label className="filter-label">Filter:</label>
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="priority-select filter-select"
          id="priority-filter-select"
        >
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABELS[p]}
            </option>
          ))}
        </select>
      </div>

      {/* Add Task Form */}
      <form onSubmit={handleAddTask} className="add-form" id="add-task-form">
        <input
          id="task-title-input"
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="What needs to be done?"
          className="task-input"
          disabled={submitting}
        />
        <select
          id="task-priority-select"
          value={newPriority}
          onChange={(e) => setNewPriority(e.target.value)}
          className="priority-select"
          disabled={submitting}
        >
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABELS[p]}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="btn btn-primary"
          id="add-task-btn"
          disabled={submitting || !newTitle.trim()}
        >
          {submitting ? "Adding…" : "Add"}
        </button>
      </form>

      {/* Task List */}
      <main className="task-list-container">
        {loading ? (
          <div className="loading" id="loading-indicator">
            Loading tasks…
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state" id="empty-state">
            <span className="empty-icon">🎯</span>
            <p>
              {filterPriority
                ? `No ${filterPriority}-priority tasks found.`
                : "No tasks yet. Add one above!"}
            </p>
          </div>
        ) : (
          <ul className="task-list" id="task-list">
            {tasks.map((task) => (
              <li
                key={task.id}
                className={`task-item ${task.completed ? "completed" : ""}`}
                id={`task-${task.id}`}
              >
                <label className="task-label">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => handleToggle(task)}
                    className="task-checkbox"
                    id={`toggle-${task.id}`}
                  />
                  <span className="task-title">{task.title}</span>
                </label>
                <div className="task-actions">
                  <select
                    value={task.priority}
                    onChange={(e) =>
                      handlePriorityChange(task, e.target.value)
                    }
                    className="priority-select priority-inline"
                    id={`priority-${task.id}`}
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {PRIORITY_LABELS[p]}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleDelete(task.id)}
                    className="btn btn-delete"
                    id={`delete-${task.id}`}
                    title="Delete task"
                  >
                    🗑️
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

export default App;
