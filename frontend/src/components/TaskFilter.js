import React from 'react';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'completed', label: 'Completed' },
];

function TaskFilter({ current, onChange }) {
  return (
    <div className="task-filter">
      {FILTERS.map((f) => (
        <button
          key={f.key}
          className={`filter-btn ${current === f.key ? 'active' : ''}`}
          onClick={() => onChange(f.key)}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}

export default TaskFilter;
