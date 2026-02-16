import React from 'react';

const SORT_OPTIONS = [
  { value: 'custom', label: 'Custom order' },
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'priority', label: 'Priority (high-low)' },
  { value: 'title', label: 'Title A-Z' },
  { value: 'dueDate', label: 'Due date' },
];

function Toolbar({ search, onSearchChange, sort, onSortChange }) {
  return (
    <div className="toolbar">
      <div className="search-box">
        <span className="search-icon" aria-hidden="true">&#128269;</span>
        <input
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {search && (
          <button className="search-clear" onClick={() => onSearchChange('')} aria-label="Clear search">
            &times;
          </button>
        )}
      </div>

      <select
        className="sort-select"
        value={sort}
        onChange={(e) => onSortChange(e.target.value)}
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

export default Toolbar;
