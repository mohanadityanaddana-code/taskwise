import { Search, XCircle, Focus } from 'lucide-react';
import { useEffect, useRef } from 'react';

export function TaskToolbar({ 
  priorityFilter, 
  setPriorityFilter, 
  sortOrder, 
  setSortOrder,
  searchQuery,
  setSearchQuery,
  focusMode,
  setFocusMode
}) {
  const hasActiveFilters = priorityFilter || sortOrder || searchQuery;
  const searchInputRef = useRef(null);

  const clearFilters = () => {
    setPriorityFilter('');
    setSortOrder('');
    setSearchQuery('');
  };

  // Keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger if user is typing in another input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      
      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="task-toolbar">
      <div className="toolbar-search">
        <Search className="search-icon" size={18} />
        <input 
          ref={searchInputRef}
          type="text" 
          className="input-field" 
          placeholder="Search tasks..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search tasks"
        />
        <div className="keyboard-hint">/</div>
      </div>

      <div className="toolbar-group">
        <label htmlFor="priority-filter">Filter:</label>
        <select 
          id="priority-filter" 
          className="input-field"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option value="">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      <div className="toolbar-group">
        <label htmlFor="sort-order">Sort:</label>
        <select 
          id="sort-order" 
          className="input-field"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        >
          <option value="">Default (Created)</option>
          <option value="priority">By Priority</option>
        </select>
      </div>

      <div className="toolbar-group">
        <button 
          className={`focus-toggle ${focusMode ? 'active' : ''}`}
          onClick={() => setFocusMode(!focusMode)}
          aria-pressed={focusMode}
          aria-label="Toggle Focus Mode"
        >
          <Focus size={14} />
          {focusMode ? 'Focus: ON' : 'Focus: OFF'}
        </button>
      </div>

      {hasActiveFilters && (
        <button 
          className="btn btn-ghost" 
          onClick={clearFilters}
          aria-label="Clear all filters"
        >
          <XCircle size={16} />
          Clear
        </button>
      )}
    </div>
  );
}
