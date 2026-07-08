import { useState, useEffect } from "react";
import { fetchTasks, createTask, updateTask, deleteTask } from "./api";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Load tasks on mount
  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchTasks();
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
      const task = await createTask(title);
      setTasks((prev) => [...prev, task]);
      setNewTitle("");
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

  async function handleDelete(id) {
    try {
      setError(null);
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>📋 Task Tracker</h1>
        <p className="subtitle">Stay organized, stay productive</p>
      </header>

      {error && (
        <div className="error-banner" role="alert" id="error-banner">
          <span>⚠️ {error}</span>
          <button onClick={() => setError(null)} className="error-dismiss">
            ✕
          </button>
        </div>
      )}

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
        <button
          type="submit"
          className="btn btn-primary"
          id="add-task-btn"
          disabled={submitting || !newTitle.trim()}
        >
          {submitting ? "Adding…" : "Add Task"}
        </button>
      </form>

      <main className="task-list-container">
        {loading ? (
          <div className="loading" id="loading-indicator">
            Loading tasks…
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state" id="empty-state">
            <span className="empty-icon">🎯</span>
            <p>No tasks yet. Add one above!</p>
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
                <button
                  onClick={() => handleDelete(task.id)}
                  className="btn btn-delete"
                  id={`delete-${task.id}`}
                  title="Delete task"
                >
                  🗑️
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

export default App;
