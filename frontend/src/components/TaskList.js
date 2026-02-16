import React, { useState, useEffect, useRef, useCallback } from 'react';
import TaskItem from './TaskItem';

const AUTO_PLAY_MS = 5000;
const TRANSITION_MS = 600;
const DRAG_THRESHOLD = 80;
function TaskList({ tasks, onToggle, onDelete, onEdit, onReorder }) {
  const [idx, setIdx] = useState(0);
  const [animate, setAnimate] = useState(false);
  const timerRef = useRef(null);
  const count = tasks.length;

  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef(null);

  useEffect(() => {
    setIdx(0);
    setAnimate(false);
  }, [count]);

  const slideTo = useCallback(
    (next) => {
      if (animate || count === 0) return;
      setAnimate(true);
      setIdx(next);
    },
    [animate, count],
  );

  const next = useCallback(() => slideTo(idx + 1), [slideTo, idx]);
  const prev = useCallback(() => slideTo(idx - 1), [slideTo, idx]);

  function startTimer() {
    clearInterval(timerRef.current);
    if (count > 1) timerRef.current = setInterval(next, AUTO_PLAY_MS);
  }
  function stopTimer() {
    clearInterval(timerRef.current);
  }

  useEffect(() => {
    startTimer();
    return stopTimer;
  }, [next, count]);

  function handleTransitionEnd() {
    setAnimate(false);
    setIdx((prev) => ((prev % count) + count) % count);
  }

  function getClientX(e) {
    if (e.touches) return e.touches[0].clientX;
    return e.clientX;
  }

  function onPointerDown(e) {
    if (e.target.closest('button, input, textarea, select, a')) return;
    stopTimer();
    dragStart.current = getClientX(e);
    setIsDragging(true);
    setDragOffset(0);
  }

  function onPointerMove(e) {
    if (!isDragging || dragStart.current === null) return;
    const dx = getClientX(e) - dragStart.current;
    setDragOffset(dx);
  }

  function onPointerUp() {
    if (!isDragging) return;
    const realIdx = ((idx % count) + count) % count;

    if (Math.abs(dragOffset) > DRAG_THRESHOLD && onReorder && count > 1) {
      if (dragOffset > 0) {
        // dragged right → move forward, wrap last→first
        const target = (realIdx + 1) % count;
        onReorder(realIdx, target);
        setIdx(target);
      } else {
        // dragged left → move back, wrap first→last
        const target = (realIdx - 1 + count) % count;
        onReorder(realIdx, target);
        setIdx(target);
      }
    }

    dragStart.current = null;
    setIsDragging(false);
    setDragOffset(0);
    startTimer();
  }

  if (count === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon">+</span>
        <p>No tasks yet — create one above!</p>
      </div>
    );
  }

  const slides = [tasks[count - 1], ...tasks, tasks[0]];
  const offset = idx + 1;
  const dragPx = isDragging ? dragOffset : 0;
  const pastThreshold = Math.abs(dragOffset) > DRAG_THRESHOLD;

  const trackStyle = {
    transform: `translateX(calc(-${offset * 100}% + ${dragPx}px))`,
    transition: isDragging ? 'none' : (animate ? `transform ${TRANSITION_MS}ms cubic-bezier(.4,.0,.2,1)` : 'none'),
  };

  const realIdx = ((idx % count) + count) % count;

  return (
    <div
      className="carousel"
      onMouseEnter={stopTimer}
      onMouseLeave={() => { onPointerUp(); startTimer(); }}
    >
      <button className="carousel-arrow left" onClick={prev} aria-label="Previous">
        &#8249;
      </button>

      <div
        className="carousel-window"
        onMouseDown={onPointerDown}
        onMouseMove={onPointerMove}
        onMouseUp={onPointerUp}
        onTouchStart={onPointerDown}
        onTouchMove={onPointerMove}
        onTouchEnd={onPointerUp}
      >
        <div
          className={`carousel-strip ${isDragging ? 'grabbing' : ''}`}
          style={trackStyle}
          onTransitionEnd={handleTransitionEnd}
        >
          {slides.map((task, i) => (
            <div className="carousel-cell" key={`${task.id}-${i}`}>
              <div className={`drag-card-wrapper ${isDragging && pastThreshold ? 'will-swap' : ''}`}>
                <TaskItem
                  task={task}
                  onToggle={onToggle}
                  onDelete={onDelete}
                  onEdit={onEdit}
                />
              </div>
            </div>
          ))}
        </div>

        {isDragging && (
          <div className="drag-hint">
            {pastThreshold
              ? (dragOffset > 0 ? 'Release to move forward' : 'Release to move back')
              : 'Drag to reorder'}
          </div>
        )}
      </div>

      <button className="carousel-arrow right" onClick={next} aria-label="Next">
        &#8250;
      </button>

      <div className="carousel-pips">
        {tasks.map((_, i) => (
          <button
            key={i}
            className={`pip ${realIdx === i ? 'on' : ''}`}
            onClick={() => slideTo(i)}
            aria-label={`Go to task ${i + 1}`}
          />
        ))}
      </div>

      <p className="carousel-counter">{realIdx + 1} / {count}</p>
    </div>
  );
}

export default TaskList;
