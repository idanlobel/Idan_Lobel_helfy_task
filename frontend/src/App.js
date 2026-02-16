import React, { useState, useEffect, useCallback } from 'react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import TaskFilter from './components/TaskFilter';
import Toolbar from './components/Toolbar';
import ThemeToggle from './components/ThemeToggle';
import { fetchTasks, createTask, updateTask, deleteTask, toggleTask } from './services/api';

const STORAGE_KEY = 'taskmanager_cache';

function loadCache() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveCache(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.warn('Failed to save cache:', err);
  }
}

function getInitialTheme() {
  const saved = localStorage.getItem('theme');
  if (saved) return saved === 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

const PRIORITY_WEIGHT = { high: 0, medium: 1, low: 2 };

function sortTasks(list, sortKey) {
  const copy = [...list];
  switch (sortKey) {
    case 'oldest':
      return copy.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    case 'newest':
      return copy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    case 'priority':
      return copy.sort((a, b) => PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority]);
    case 'title':
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case 'dueDate':
      return copy.sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      });
    default:
      return copy;
  }
}

function App() {
  const [tasks, setTasks] = useState(() => loadCache() || []);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('custom');
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dark, setDark] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    saveCache(tasks);
  }, [tasks]);

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchTasks();
      setTasks(data);
      setError('');
    } catch {
      if (tasks.length === 0) {
        setError('Could not reach backend on port 4000. Showing cached data.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function handleCreate(data) {
    try {
      const created = await createTask(data);
      setTasks((prev) => [...prev, created]);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpdate(data) {
    try {
      const updated = await updateTask(editingTask.id, data);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setEditingTask(null);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggle(id) {
    try {
      const toggled = await toggleTask(id);
      setTasks((prev) => prev.map((t) => (t.id === toggled.id ? toggled : t)));
    } catch (err) {
      setError(err.message);
    }
  }

  function handleSubmit(data) {
    if (editingTask) {
      handleUpdate(data);
    } else {
      handleCreate(data);
    }
  }

  function handleReorder(fromIdx, toIdx) {
    const fromTask = visible[fromIdx];
    const toTask = visible[toIdx];
    if (!fromTask || !toTask) return;
    if (sort !== 'custom') setSort('custom');

    setTasks((prev) => {
      const copy = [...prev];
      const realFrom = copy.findIndex((t) => t.id === fromTask.id);
      const realTo = copy.findIndex((t) => t.id === toTask.id);
      if (realFrom === -1 || realTo === -1) return prev;
      const temp = copy[realFrom];
      copy[realFrom] = copy[realTo];
      copy[realTo] = temp;
      return copy;
    });
  }
  let visible = tasks;

  if (filter === 'completed') visible = visible.filter((t) => t.completed);
  else if (filter === 'pending') visible = visible.filter((t) => !t.completed);

  if (search.trim()) {
    const q = search.toLowerCase();
    visible = visible.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q),
    );
  }

  visible = sortTasks(visible, sort);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-row">
          <div>
            <h1>Task Manager</h1>
            <p className="subtitle">Stay organized, get things done</p>
          </div>
          <ThemeToggle dark={dark} onToggle={() => setDark((d) => !d)} />
        </div>
      </header>

      <main className="app-main">
        <section className="form-section">
          <TaskForm
            onSubmit={handleSubmit}
            editingTask={editingTask}
            onCancelEdit={() => setEditingTask(null)}
          />
        </section>

        <section className="list-section">
          <Toolbar
            search={search}
            onSearchChange={setSearch}
            sort={sort}
            onSortChange={setSort}
          />

          <TaskFilter current={filter} onChange={setFilter} />

          {error && <p className="error-banner">{error}</p>}
          {loading && <p className="loading-msg">Loading tasks...</p>}

          {!loading && (
            <TaskList
              tasks={visible}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onEdit={setEditingTask}
              onReorder={handleReorder}
            />
          )}
        </section>
      </main>
    </div>
  );
}

export default App;