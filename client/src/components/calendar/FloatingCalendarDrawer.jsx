'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  CalendarDays, ChevronLeft, ChevronRight, X, Clock, Filter
} from 'lucide-react';
import { api } from '../../lib/api';
import { getSocket } from '../../lib/socket';
import { platformOptions, formatPlatform } from '../../lib/platforms';

const TYPE_STYLES = {
  scheduled_post: {
    dot: 'bg-[var(--accent)]',
    badge: 'border-[var(--accent-line)] bg-[var(--accent-soft)] text-[#006b5f]',
    label: 'Scheduled'
  },
  published_post: {
    dot: 'bg-[var(--text)]',
    badge: 'border-[var(--border-strong)] bg-[var(--surface2)] text-[var(--text)]',
    label: 'Published'
  },
  circular_deadline: {
    dot: 'bg-[var(--ochre)]',
    badge: 'border-[var(--olive-line)] bg-[var(--olive-soft)] text-[var(--olive-fg)]',
    label: 'Deadline'
  },
  deadline: {
    dot: 'bg-[var(--ochre)]',
    badge: 'border-[var(--olive-line)] bg-[var(--olive-soft)] text-[var(--olive-fg)]',
    label: 'Deadline'
  },
  application_deadline: {
    dot: 'bg-[var(--ochre)]',
    badge: 'border-[var(--olive-line)] bg-[var(--olive-soft)] text-[var(--olive-fg)]',
    label: 'Application'
  },
  upcoming_event: {
    dot: 'bg-[var(--text-2)]',
    badge: 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-2)]',
    label: 'Event'
  },
  workflow_milestone: {
    dot: 'bg-[var(--muted)]',
    badge: 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]',
    label: 'Milestone'
  }
};

const getStyle = type => TYPE_STYLES[type] || TYPE_STYLES.workflow_milestone;

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const toDateKey = date => {
  const d = new Date(date);
  if (isNaN(d)) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const eventTypes = [
  '',
  'scheduled_post',
  'published_post',
  'circular_deadline',
  'application_deadline',
  'upcoming_event',
  'workflow_milestone'
];

export default function FloatingCalendarDrawer() {
  const [open, setOpen] = useState(false);
  const [feed, setFeed] = useState({ events: [], recentActivity: [] });
  const [filters, setFilters] = useState({ platform: '', status: '', eventType: '' });
  const [message, setMessage] = useState('');
  const [selected, setSelected] = useState(null);
  const [today] = useState(() => new Date());
  const [cursor, setCursor] = useState(() => ({
    year: new Date().getFullYear(),
    month: new Date().getMonth()
  }));
  const [direction, setDirection] = useState(0);

  const shouldReduceMotion = useReducedMotion();

  const query = useMemo(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    return params.toString();
  }, [filters]);

  const load = async () => {
    const payload = await api.get(`/api/calendar/feed${query ? `?${query}` : ''}`);
    const nextFeed = payload?.data?.feed || {
      events: payload?.data?.events || [],
      recentActivity: payload?.data?.recentActivity || []
    };
    setFeed(nextFeed);
  };

  useEffect(() => {
    load().catch(err => setMessage(err.message));
    const socket = getSocket();
    const handler = () => load().catch(() => {});
    socket.on('calendar:updated', handler);
    socket.on('publishing:job_updated', handler);
    socket.on('workflow:event', handler);
    return () => {
      socket.off('calendar:updated', handler);
      socket.off('publishing:job_updated', handler);
      socket.off('workflow:event', handler);
    };
  }, [query]);

  const eventsByDay = useMemo(() => {
    const map = {};
    const seen = new Set();
    const all = [...(feed.events || []), ...(feed.recentActivity || [])];
    for (const ev of all) {
      const key = toDateKey(ev.date);
      if (!key) continue;
      const uid = ev.id || ev._id;
      if (uid && seen.has(uid)) continue;
      if (uid) seen.add(uid);
      map[key] = map[key] || [];
      map[key].push(ev);
    }
    return map;
  }, [feed]);

  const dayEvents = useMemo(() => {
    if (!selected) return [];
    return eventsByDay[selected] || [];
  }, [selected, eventsByDay]);

  const calendarCells = useMemo(() => {
    const { year, month } = cursor;
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [cursor]);

  const todayKey = toDateKey(today);

  const prevMonth = () => {
    setDirection(-1);
    setCursor(c => (c.month === 0 ? { year: c.year - 1, month: 11 } : { year: c.year, month: c.month - 1 }));
  };

  const nextMonth = () => {
    setDirection(1);
    setCursor(c => (c.month === 11 ? { year: c.year + 1, month: 0 } : { year: c.year, month: c.month + 1 }));
  };

  const goToday = () => {
    setDirection(0);
    setCursor({ year: today.getFullYear(), month: today.getMonth() });
    setSelected(todayKey);
  };

  const cellKey = day =>
    day
      ? `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      : null;

  const monthVariants = {
    enter: dir => ({
      x: shouldReduceMotion ? 0 : dir > 0 ? 16 : -16,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] }
    },
    exit: dir => ({
      x: shouldReduceMotion ? 0 : dir < 0 ? 16 : -16,
      opacity: 0,
      transition: { duration: 0.14 }
    })
  };

  return (
    <>
      {/* Right-edge toggle tab — balanced with white canvas + turquoise accent */}
      <button
        type="button"
        aria-label="Open calendar"
        onClick={() => setOpen(true)}
        className={`focus-ring fixed right-0 top-1/2 z-40 flex -translate-y-1/2 flex-col items-center gap-1.5 rounded-l-xl border border-r-0 border-[var(--border-strong)] bg-[#ffffff] px-2 py-4 text-[var(--text)] shadow-[var(--shadow)] transition-all duration-300 hover:border-[var(--accent)] hover:bg-[var(--surface)] ${
          open ? 'translate-x-full' : ''
        }`}
      >
        <CalendarDays size={16} className="text-[var(--accent)]" />
        <ChevronLeft size={14} className="text-[var(--muted)]" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
        )}
      </AnimatePresence>

      <aside
        className={`fixed right-0 top-0 z-50 flex h-screen w-[400px] max-w-[96vw] flex-col border-l border-[var(--border)] bg-[#ffffff] shadow-xl transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--accent-line)] bg-[var(--accent-soft)] text-[var(--accent)]">
              <CalendarDays size={16} />
            </span>
            <h2 className="text-base font-semibold tracking-tight text-[var(--text)]">Calendar</h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close calendar"
            className="focus-ring flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[#ffffff] text-[var(--text-2)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text)]"
          >
            <X size={15} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          {/* Month navigator */}
          <div className="shrink-0 border-b border-[var(--border)] px-4 pb-4 pt-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={prevMonth}
                className="focus-ring rounded-lg p-1.5 text-[var(--text-2)] transition-colors hover:bg-[var(--surface2)] hover:text-[var(--text)]"
                aria-label="Previous month"
              >
                <ChevronLeft size={16} />
              </button>
              <div className="flex items-center gap-2.5">
                <span className="text-sm font-semibold text-[var(--text)]">
                  {MONTHS[cursor.month]}{' '}
                  <span className="font-normal text-[var(--muted)]">{cursor.year}</span>
                </span>
                <button
                  type="button"
                  onClick={goToday}
                  className="focus-ring rounded-full border border-[var(--accent-line)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[#006b5f] transition-colors hover:bg-[var(--accent)] hover:text-[#ffffff]"
                >
                  Today
                </button>
              </div>
              <button
                type="button"
                onClick={nextMonth}
                className="focus-ring rounded-lg p-1.5 text-[var(--text-2)] transition-colors hover:bg-[var(--surface2)] hover:text-[var(--text)]"
                aria-label="Next month"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Day-of-week header */}
            <div className="mt-4 grid grid-cols-7 text-center">
              {DAYS.map(d => (
                <div
                  key={d}
                  className="py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]"
                >
                  {d}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="relative mt-1 overflow-hidden">
              <AnimatePresence mode="popLayout" custom={direction} initial={false}>
                <motion.div
                  key={`${cursor.year}-${cursor.month}`}
                  custom={direction}
                  variants={monthVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="grid grid-cols-7 gap-y-1"
                >
                  {calendarCells.map((day, idx) => {
                    const key = cellKey(day);
                    const evs = key ? eventsByDay[key] || [] : [];
                    const isToday = key === todayKey;
                    const isSel = key === selected;
                    const dotTypes = [...new Set(evs.map(e => e.eventType || e.type))].slice(0, 3);

                    return (
                      <button
                        key={`cell-${idx}`}
                        type="button"
                        disabled={!day}
                        onClick={() => day && setSelected(key === selected ? null : key)}
                        className={`focus-ring relative mx-0.5 flex flex-col items-center rounded-xl py-2 transition-colors ${
                          !day ? 'pointer-events-none' : 'hover:bg-[var(--surface2)]'
                        } ${isSel ? 'bg-[var(--accent-soft)]' : ''} ${
                          isToday && !isSel ? 'ring-1 ring-inset ring-[var(--accent)]' : ''
                        }`}
                      >
                        <span
                          className={`text-xs leading-none ${
                            isToday
                              ? 'font-bold text-[var(--accent)]'
                              : isSel
                                ? 'font-bold text-[var(--text)]'
                                : 'font-medium text-[var(--text)]'
                          }`}
                        >
                          {day || ''}
                        </span>

                        {dotTypes.length > 0 && (
                          <div className="mt-1.5 flex h-1.5 items-center gap-0.5">
                            {dotTypes.map(type => (
                              <span
                                key={type}
                                className={`h-1.5 w-1.5 rounded-full ${getStyle(type).dot}`}
                              />
                            ))}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Compact legend */}
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-[var(--border)] pt-3">
              {[
                { label: 'Scheduled', dot: 'bg-[var(--accent)]' },
                { label: 'Published', dot: 'bg-[var(--text)]' },
                { label: 'Deadline', dot: 'bg-[var(--ochre)]' }
              ].map(item => (
                <div key={item.label} className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${item.dot}`} />
                  <span className="text-[11px] font-medium text-[var(--text-2)]">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Filters */}
          <div className="shrink-0 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3.5">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-2)]">
              <Filter size={12} className="text-[var(--accent)]" />
              Filter
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={filters.platform}
                onChange={e => setFilters({ ...filters, platform: e.target.value })}
                className="focus-ring w-full rounded-lg border border-[var(--border-strong)] bg-[#ffffff] px-2.5 py-1.5 text-xs font-medium text-[var(--text)]"
              >
                <option value="">All platforms</option>
                {platformOptions.map(p => (
                  <option key={p} value={p}>{formatPlatform(p)}</option>
                ))}
              </select>
              <select
                value={filters.eventType}
                onChange={e => setFilters({ ...filters, eventType: e.target.value })}
                className="focus-ring w-full rounded-lg border border-[var(--border-strong)] bg-[#ffffff] px-2.5 py-1.5 text-xs font-medium text-[var(--text)]"
              >
                {eventTypes.map(t => (
                  <option key={t || 'all'} value={t}>
                    {t ? getStyle(t).label : 'All types'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {message && (
            <div className="mx-4 mt-3 rounded-lg border border-danger/30 bg-danger/10 p-2.5 text-xs text-danger">
              {message}
            </div>
          )}

          {/* Selected day events */}
          <AnimatePresence>
            {selected && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden border-b border-[var(--border)] bg-[var(--accent-soft)]"
              >
                <div className="px-4 py-3.5">
                  <div className="mb-2.5 flex items-center gap-1.5">
                    <Clock size={13} className="text-[var(--accent)]" />
                    <span className="text-xs font-semibold text-[var(--text)]">
                      {new Date(`${selected}T00:00:00`).toLocaleDateString(undefined, {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                  {dayEvents.length === 0 ? (
                    <p className="text-xs text-[var(--muted)]">No events scheduled.</p>
                  ) : (
                    <div className="space-y-2">
                      {dayEvents.map((ev, i) => (
                        <EventRow key={`day-${ev.id || ev._id || i}`} event={ev} />
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Upcoming list */}
          <div className="flex-1 space-y-5 px-4 py-4">
            <div>
              <p className="mb-2.5 text-xs font-semibold text-[var(--text-2)]">Upcoming</p>
              {feed.events?.length === 0 ? (
                <p className="text-xs text-[var(--muted)]">No items match these filters.</p>
              ) : (
                <div className="space-y-2">
                  {feed.events?.map((ev, i) => (
                    <EventRow key={ev.id || ev._id || i} event={ev} />
                  ))}
                </div>
              )}
            </div>

            {feed.recentActivity?.length > 0 && (
              <div>
                <p className="mb-2.5 text-xs font-semibold text-[var(--text-2)]">Recent Activity</p>
                <div className="space-y-2">
                  {feed.recentActivity.slice(0, 6).map((ev, i) => (
                    <EventRow key={`recent-${ev.id || ev._id || i}`} event={ev} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

function EventRow({ event }) {
  const s = getStyle(event.eventType || event.type);

  return (
    <article className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-xs transition-colors hover:border-[var(--border-strong)]">
      <div className="flex items-start justify-between gap-2">
        <span className="font-semibold leading-snug text-[var(--text)]">{event.title}</span>
        {event.date && (
          <span className="shrink-0 text-[11px] font-medium text-[var(--muted)]">
            {new Date(event.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </span>
        )}
      </div>
      {event.description && event.description !== event.eventType && (
        <p className="mt-1 line-clamp-2 text-[var(--text-2)]">{event.description}</p>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${s.badge}`}>
          {s.label}
        </span>
        {event.platform && (
          <span className="rounded-full border border-[var(--border)] bg-[#ffffff] px-2 py-0.5 text-[10px] font-medium text-[var(--text-2)]">
            {formatPlatform(event.platform)}
          </span>
        )}
      </div>
    </article>
  );
}
