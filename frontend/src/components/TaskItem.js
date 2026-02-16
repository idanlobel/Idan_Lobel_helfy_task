import React, { useState } from 'react';

const PRIORITY_CONFIG = {
  high: { label: 'High', icon: '!!!' },
  medium: { label: 'Medium', icon: '!!' },
  low: { label: 'Low', icon: '!' },
};

function formatDate(dateStr) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function isDueSoon(dateStr) {
  if (!dateStr) return false;
  const diff = new Date(dateStr) - new Date();
  return diff > 0 && diff < 3 * 24 * 60 * 60 * 1000;
}

function isOverdue(dateStr) {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date();
}

function TaskItem({ task, onToggle, onDelete, onEdit }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  function handleDelete() {
    if (confirmDelete) {
      onDelete(task.id);
    } else {
      setConfirmDelete(true);
    }
  }

  const created = formatDate(task.createdAt);
  const due = formatDate(task.dueDate);
  const p = PRIORITY_CONFIG[task.priority];
  const overdue = !task.completed && isOverdue(task.dueDate);
  const dueSoon = !task.completed && !overdue && isDueSoon(task.dueDate);

  return (
    <div className={`task-card priority-${task.priority} ${task.completed ? 'done' : ''}`}>
      <div className="card-top">
        <span className={`badge ${task.priority}`}>
          <span className="badge-icon">{p.icon}</span> {p.label}
        </span>
        <span className="card-created">{created}</span>
      </div>

      <h3 className="card-title">{task.title}</h3>
      {task.description && <p className="card-desc">{task.description}</p>}

      {due && (
        <p className={`card-due ${overdue ? 'overdue' : ''} ${dueSoon ? 'soon' : ''}`}>
          {overdue ? 'Overdue: ' : 'Due: '}{due}
        </p>
      )}

      <div className="card-actions">
        <button
          className={`act-btn toggle ${task.completed ? 'is-done' : ''}`}
          onClick={() => onToggle(task.id)}
        >
          {task.completed ? '✓ Done' : '○ Todo'}
        </button>

        <button className="act-btn edit" onClick={() => onEdit(task)}>
          Edit
        </button>

        <button
          className={`act-btn delete ${confirmDelete ? 'confirming' : ''}`}
          onClick={handleDelete}
          onBlur={() => setConfirmDelete(false)}
        >
          {confirmDelete ? 'Confirm?' : 'Delete'}
        </button>
      </div>
    </div>
  );
}

export default TaskItem;
