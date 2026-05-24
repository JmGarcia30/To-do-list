'use client'

import { useState, useEffect } from 'react';
import TaskCard from '@/components/TaskCard';
import TaskModal from '@/components/TaskModal';
import Link from 'next/link';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css'; 

export default function CalendarPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<any>(null); 
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks');
      const data = await res.json();
      if (data.success) setTasks(data.tasks || []);
    } catch (err) {
      console.error('Failed to load tasks', err);
    }
  };

  useEffect(() => { fetchTasks(); }, [isModalOpen]);

  // Filter tasks strictly for the selected date
  const displayedTasks = selectedDate 
    ? tasks.filter(t => t.dueDate && new Date(t.dueDate).toDateString() === selectedDate.toDateString())
    : [];
  const tasksWithDueDate = tasks.filter((t) => t.dueDate).length;
  const doneForSelectedDate = displayedTasks.filter((t) => t.completed).length;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#efe4f7]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(244,114,182,0.22),transparent_35%),radial-gradient(circle_at_80%_10%,rgba(167,139,250,0.15),transparent_35%),linear-gradient(180deg,#efe4f7_0%,#f7f3fb_35%,#faf7fd_100%)]" />

      <div className="relative z-10 flex min-h-screen w-full">
        <aside className="hidden lg:flex lg:w-64 xl:w-72 2xl:w-80 shrink-0 flex-col border-r border-white/60 bg-white/45 px-5 py-8 backdrop-blur-xl">
          <h1 className="mb-8 text-3xl font-extrabold tracking-tight text-fuchsia-600">To-Do App</h1>
          <nav className="space-y-2">
            <Link href="/" className="block rounded-2xl px-4 py-3 font-semibold text-slate-600 transition hover:bg-white/70 hover:text-fuchsia-700">
              Dashboard
            </Link>
            <Link href="/calendar" className="block rounded-2xl border border-fuchsia-100 bg-fuchsia-50 px-4 py-3 font-semibold text-fuchsia-700">
              Calendar
            </Link>
          </nav>
        </aside>

        <section className="flex-1 px-3 pb-24 pt-5 sm:px-4 md:px-8 md:pb-8 md:pt-8 lg:px-10 xl:px-12 2xl:px-16">
          <header className="mb-5 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Planner</p>
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl md:text-4xl">Calendar</h2>
            </div>
          </header>

          <div className="mb-4 grid grid-cols-2 md:grid-cols-3 gap-3">
            <div className="rounded-2xl border border-fuchsia-100 bg-gradient-to-br from-fuchsia-100 to-white p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-fuchsia-700">Selected Day</p>
              <p className="mt-1 text-2xl font-black text-slate-900">{displayedTasks.length}</p>
              <p className="text-xs text-slate-500">Tasks</p>
            </div>
            <div className="rounded-2xl border border-cyan-100 bg-gradient-to-br from-cyan-100 to-white p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-700">Done</p>
              <p className="mt-1 text-2xl font-black text-slate-900">{doneForSelectedDate}</p>
              <p className="text-xs text-slate-500">Completed</p>
            </div>
            <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-100 to-white p-3 col-span-2 md:col-span-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-violet-700">Scheduled</p>
              <p className="mt-1 text-2xl font-black text-slate-900">{tasksWithDueDate}</p>
              <p className="text-xs text-slate-500">With due date</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[360px_1fr] 2xl:grid-cols-[420px_1fr]">
            <div className="card-soft w-full max-w-[560px] mx-auto xl:mx-0 border border-white/70 p-4 sm:p-5 xl:sticky xl:top-6 h-fit bg-gradient-to-b from-white to-fuchsia-50/30">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-slate-900">Schedule</h3>
                <span className="badge-pill bg-slate-900 text-white">{tasksWithDueDate} active</span>
              </div>
              <div className="overflow-x-auto">
                <DayPicker
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  className="mx-auto min-w-[280px] text-slate-700"
                  classNames={{
                    root: 'w-full',
                    months: 'flex justify-center',
                    month: 'space-y-3',
                    month_caption: 'relative flex items-center justify-center py-1 mb-2 font-bold text-slate-900',
                    nav: 'absolute inset-x-0 flex items-center justify-between px-2',
                    button_previous: 'h-8 w-8 rounded-lg border border-slate-200 bg-white hover:bg-fuchsia-50',
                    button_next: 'h-8 w-8 rounded-lg border border-slate-200 bg-white hover:bg-fuchsia-50',
                    month_grid: 'w-full border-collapse',
                    weekdays: 'flex',
                    weekday: 'w-9 h-8 text-[11px] font-bold text-slate-500',
                    week: 'flex w-full mt-1',
                    day: 'w-9 h-9 text-center text-sm p-0 relative',
                    day_button: 'h-9 w-9 rounded-lg text-sm font-semibold hover:bg-fuchsia-100',
                    selected: 'bg-fuchsia-500 text-white hover:bg-fuchsia-500',
                    today: 'border border-fuchsia-300 text-fuchsia-700'
                  }}
                  modifiers={{
                    hasTask: tasks.filter(t => t.dueDate).map(t => new Date(t.dueDate))
                  }}
                  modifiersStyles={{
                    hasTask: { fontWeight: 'bold', boxShadow: 'inset 0 -2px 0 #d946ef' }
                  }}
                />
              </div>
            </div>

            <div>
              <div className="mb-4 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
                <h3 className="text-lg font-bold text-slate-900 md:text-xl">
                  Tasks for {selectedDate ? selectedDate.toDateString() : 'Selected Date'}
                </h3>
                <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:items-center">
                  <span className="badge-pill bg-slate-900 text-white">{displayedTasks.length} items</span>
                  <button
                    onClick={() => { setTaskToEdit(null); setIsModalOpen(true); }}
                    className="rounded-2xl border border-fuchsia-200 bg-white px-4 py-2 text-sm font-bold text-fuchsia-600 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    + Add Task
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
                {displayedTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={(t) => { setTaskToEdit(t); setIsModalOpen(true); }}
                    onChange={(t) => setTasks((prev) => prev.map(p => p.id === t.id ? t : p))}
                    onRemove={(id) => setTasks((prev) => prev.filter(p => p.id !== id))}
                  />
                ))}

                {displayedTasks.length === 0 && (
                  <div className="col-span-full rounded-3xl border border-dashed border-fuchsia-200 bg-gradient-to-b from-white to-fuchsia-50/40 p-12 text-center text-slate-500">
                    <p className="text-lg font-bold text-slate-700">No tasks scheduled for this day.</p>
                    <p className="mt-1 text-sm">Pick another day or add a new task.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      <nav className="pb-safe fixed bottom-2 left-1/2 z-20 w-[min(94vw,420px)] -translate-x-1/2 rounded-2xl border border-white/70 bg-white/90 px-3 py-2 shadow-xl backdrop-blur lg:hidden">
        <div className="grid grid-cols-2 gap-2">
          <Link href="/" className="rounded-xl px-3 py-2 text-center text-sm font-bold text-slate-600">Dashboard</Link>
          <Link href="/calendar" className="rounded-xl bg-slate-900 px-3 py-2 text-center text-sm font-bold text-white">Calendar</Link>
        </div>
      </nav>

      {isModalOpen && (
        <TaskModal
          taskToEdit={taskToEdit}
          onClose={() => setIsModalOpen(false)}
          onSaved={(t: any) => {
            setTasks((prev) => {
              if (!t) return prev;
              const exists = prev.find((p) => p.id === t.id);
              if (exists) return prev.map((p) => (p.id === t.id ? t : p));
              return [t, ...prev];
            });
          }}
        />
      )}
    </main>
  );
}