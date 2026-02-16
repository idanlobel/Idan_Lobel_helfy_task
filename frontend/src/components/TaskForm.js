import React, { useState, useEffect, useRef } from 'react';

const EMPTY_FORM = { title: '', description: '', priority: 'medium', dueDate: '' };

function TaskForm({ onSubmit, editingTask, onCancelEdit }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const titleRef = useRef(null);

  useEffect(() => {
    if (editingTask) {
      setForm({
        title: editingTask.title,
        description: editingTask.description,
        priority: editingTask.priority,
        dueDate: editingTask.dueDate
          ? new Date(editingTask.dueDate).toISOString().split('T')[0]
          : '',
      });
      setError('');
      titleRef.current?.focus();
    } else {
      setForm(EMPTY_FORM);
    }
  }, [editingTask]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const title = form.title.trim();
    if (!title) {
      setError('Title cannot be empty');
      return;
    }
    if (title.length > 120) {
      setError('Title is too long (max 120 characters)');
      return;
    }
    setError('');
    onSubmit({
      title,
      description: form.description,
      priority: form.priority,
      dueDate: form.dueDate || null,
    });
    if (!editingTask) setForm(EMPTY_FORM);
  }

  const isEditing = !!editingTask;

  return (
    <form className={`task-form ${isEditing ? 'editing' : ''}`} onSubmit={handleSubmit}>
      <div className="form-heading">
        <span className={`form-indicator ${isEditing ? 'edit' : 'create'}`} />
        <h2>{isEditing ? 'Edit Task' : 'Create a Task'}</h2>
      </div>

      {error && <p className="form-error">{error}</p>}

      <input
        ref={titleRef}
        type="text"
        name="title"
        placeholder="What needs to be done?"
        value={form.title}
        onChange={handleChange}
        autoComplete="off"
      />

      <textarea
        name="description"
        placeholder="Add some details..."
        value={form.description}
        onChange={handleChange}
        rows={2}
      />

      <div className="form-row">
        <div className="priority-picker">
          {['low', 'medium', 'high'].map((p) => (
            <label key={p} className={`priority-option ${p} ${form.priority === p ? 'selected' : ''}`}>
              <input
                type="radio"
                name="priority"
                value={p}
                checked={form.priority === p}
                onChange={handleChange}
              />
              {p}
            </label>
          ))}
        </div>

        <input
          type="date"
          name="dueDate"
          value={form.dueDate}
          onChange={handleChange}
          className="date-input"
        />
      </div>

      <div className="form-buttons">
        {isEditing && (
          <button type="button" className="btn-cancel" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
        <button type="submit" className={`btn-submit ${isEditing ? 'save' : ''}`}>
          {isEditing ? 'Save Changes' : 'Add Task'}
        </button>
      </div>
    </form>
  );
}

export default TaskForm;
