# Task Manager App

A full-stack task management application built with React and Express.js.
Users can create, view, edit, delete and filter tasks. Tasks are displayed
in an endless animated carousel with smooth infinite looping.

## Backend Setup

```bash
cd backend
npm install
npm start        # runs on http://localhost:4000
```

## Frontend Setup

```bash
cd frontend
npm install
npm start        # runs on http://localhost:3000
```

Start the backend first so the frontend can reach the API.

## API Endpoints

| Method | Path                    | Description              |
|--------|-------------------------|--------------------------|
| GET    | /api/tasks              | Get all tasks            |
| POST   | /api/tasks              | Create a new task        |
| PUT    | /api/tasks/:id          | Update a task            |
| DELETE | /api/tasks/:id          | Delete a task            |
| PATCH  | /api/tasks/:id/toggle   | Toggle completion status |

## Features

**Core:**
- CRUD operations on tasks (create, read, update, delete)
- Toggle task completion status
- Endless animated carousel with auto-play (6 s interval, pauses on hover)
- Filter tasks by status: All / Pending / Completed
- Priority levels with color-coded badges and card borders

**Bonus:**
- Search: filter tasks by title or description in real time
- Sort: by newest, oldest, priority, title (A-Z), or due date
- Due dates: optional date picker, overdue/due-soon indicators on cards
- Dark/light theme toggle: respects system preference, saved to localStorage
- LocalStorage persistence: tasks are cached so the UI isn't blank if the backend is temporarily down

## Assumptions & Design Decisions

- Data is stored in-memory on the server (restarting clears tasks).
- The carousel uses a clone-and-snap technique: the first and last slides
  are duplicated so the strip can loop seamlessly. After the CSS transition
  finishes the position is silently corrected to the real item, making
  the loop feel infinite.
- No external carousel or CSS libraries are used — everything is plain
  React hooks + vanilla CSS with CSS custom properties for theming.
- Input validation happens both client-side (empty title, max length) and
  server-side (middleware).
- Delete requires a two-click confirmation to prevent accidents.
- The form visually changes between "Create" mode (green dot) and
  "Edit" mode (pulsing purple dot + highlighted border) so the user
  always knows which action they're about to perform.

## Time Breakdown

| Part                        | Time |
|-----------------------------|------------------|
| Backend API + validation    | 1 Hour          |
| Frontend components         | 1 Hour        |
| Carousel implementation     | 0.5 Hour          |
| Styling, theming & polish   | 1 Hour          |
