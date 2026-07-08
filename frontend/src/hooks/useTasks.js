import { useState, useEffect, useCallback } from 'react';
import { fetchTasks, createTask, updateTask, deleteTask } from '../api';

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filter and sort state
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('');

  // Local Search state (client-side as per requirements)
  const [searchQuery, setSearchQuery] = useState('');

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await fetchTasks(priorityFilter || null, sortOrder || null);
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [priorityFilter, sortOrder]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const add = async (title, priority) => {
    try {
      setError(null);
      await createTask(title, priority);
      // Re-fetch to ensure sorting/filtering from backend is respected exactly
      await loadTasks();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const update = async (id, updates) => {
    try {
      setError(null);
      await updateTask(id, updates);
      // Re-fetch to respect backend sorting/filtering
      await loadTasks();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const remove = async (id) => {
    try {
      setError(null);
      await deleteTask(id);
      setTasks(prev => prev.filter(t => t.id !== id));
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  // Derived state for local search
  const filteredTasks = tasks.filter(task => 
    task.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return {
    tasks: filteredTasks,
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
    dismissError: () => setError(null),
    refresh: loadTasks
  };
}
