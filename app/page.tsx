'use client'

import { useState, useEffect } from 'react';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import Link from 'next/link'; // Added for page navigation

export default function Dashboard() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<any>(null); 

  useEffect(() => {
    const loadTasks = async () => {
      try {
        const res = await fetch('/api/tasks');
        const data = await res.json();
        if (data.success) setTasks(data.tasks || []);
      } catch (err) {
        console.error('Failed to load tasks', err);
      }
    };
    loadTasks();
  }, [isModalOpen]);

  // Statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
  const dueToday = tasks.filter((t) => t.dueDate && new Date(t.dueDate).toDateString() === new Date().toDateString()).length;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#efe4f7]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(244,114,182,0.25),transparent_35%),radial-gradient(circle_at_80%_10%,rgba(167,139,250,0.18),transparent_35%),linear-gradient(180deg,#efe4f7_0%,#f7f3fb_35%,#faf7fd_100%)]" />

      <div className="relative z-10 flex min-h-screen w-full">
        {/* iPad/Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 xl:w-72 2xl:w-80 shrink-0 flex-col border-r border-white/60 bg-white/45 px-5 py-8 backdrop-blur-xl">
          <h1 className="mb-8 text-3xl font-extrabold tracking-tight text-fuchsia-600">To-Do App</h1>
          <nav className="space-y-2">
            <Link href="/" className="block rounded-2xl border border-fuchsia-100 bg-fuchsia-50 px-4 py-3 font-semibold text-fuchsia-700">
              Dashboard
            </Link>
            <Link href="/calendar" className="block rounded-2xl px-4 py-3 font-semibold text-slate-600 transition hover:bg-white/70 hover:text-fuchsia-700">
              Calendar
            </Link>
          </nav>
        </aside>

        <section className="flex-1 px-3 pb-24 pt-5 sm:px-4 md:px-8 md:pb-8 md:pt-8 lg:px-10 xl:px-12 2xl:px-16">
          <header className="mb-5 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Task Workspace</p>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl md:text-4xl">Dashboard</h2>
            </div>
          </header>

          {/* Bold summary tiles (phone 2x2 cube style) */}
          <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 xl:gap-5">
            <div className="rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-300 to-indigo-400 p-4 sm:p-5 text-slate-900 shadow-lg shadow-indigo-200/50 min-h-[128px] md:min-h-[140px]">
              <p className="text-xs font-bold uppercase tracking-wider opacity-80">Total</p>
              <p className="mt-2 text-2xl sm:text-3xl font-black leading-none">{totalTasks}</p>
              <p className="mt-1 text-xs font-semibold opacity-80">All tasks</p>
            </div>
            <div className="rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-300 to-violet-400 p-4 sm:p-5 text-slate-900 shadow-lg shadow-violet-200/50 min-h-[128px] md:min-h-[140px]">
              <p className="text-xs font-bold uppercase tracking-wider opacity-80">Pending</p>
              <p className="mt-2 text-2xl sm:text-3xl font-black leading-none">{pendingTasks}</p>
              <p className="mt-1 text-xs font-semibold opacity-80">In queue</p>
            </div>
            <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-300 to-emerald-400 p-4 sm:p-5 text-slate-900 shadow-lg shadow-emerald-200/50 min-h-[128px] md:min-h-[140px]">
              <p className="text-xs font-bold uppercase tracking-wider opacity-80">Completed</p>
              <p className="mt-2 text-2xl sm:text-3xl font-black leading-none">{completedTasks}</p>
              <p className="mt-1 text-xs font-semibold opacity-80">Done</p>
            </div>
            <div className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-300 to-orange-300 p-4 sm:p-5 text-slate-900 shadow-lg shadow-amber-200/50 min-h-[128px] md:min-h-[140px]">
              <p className="text-xs font-bold uppercase tracking-wider opacity-80">Progress</p>
              <p className="mt-2 text-2xl sm:text-3xl font-black leading-none">{completionRate}%</p>
              <p className="mt-1 text-xs font-semibold opacity-80">Completion rate</p>
            </div>
          </div>

          <div className="mb-4 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
            <h3 className="text-lg font-bold text-slate-900 md:text-xl">Task List</h3>
            <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:items-center text-xs font-semibold text-slate-500">
              <span className="badge-pill bg-slate-900 text-white">Complete {completedTasks}</span>
              <span className="badge-pill bg-white text-slate-700 border border-slate-200">To Do {pendingTasks}</span>
              <button
                onClick={() => { setTaskToEdit(null); setIsModalOpen(true); }}
                className="rounded-2xl border border-fuchsia-200 bg-white px-4 py-2 text-sm font-bold text-fuchsia-600 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                + Add Task
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-4">
            <div className="grid auto-rows-min content-start self-start grid-cols-1 gap-4 xl:grid-cols-2 2xl:grid-cols-3">
              {tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={(t) => { setTaskToEdit(t); setIsModalOpen(true); }}
                  onChange={(t) => {
                    setTasks((prev) => prev.map(p => p.id === t.id ? t : p));
                  }}
                  onRemove={(id) => {
                    setTasks((prev) => prev.filter(p => p.id !== id));
                  }}
                />
              ))}

              {tasks.length === 0 && (
                <div className="col-span-full rounded-3xl border border-dashed border-fuchsia-200 bg-white/70 p-12 text-center text-slate-500">
                  No tasks yet. Create your first one.
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Mobile bottom nav */}
      <nav className="pb-safe fixed bottom-2 left-1/2 z-20 w-[min(94vw,420px)] -translate-x-1/2 rounded-2xl border border-white/70 bg-white/90 px-3 py-2 shadow-xl backdrop-blur lg:hidden">
        <div className="grid grid-cols-2 gap-2">
          <Link href="/" className="rounded-xl bg-slate-900 px-3 py-2 text-center text-sm font-bold text-white">Dashboard</Link>
          <Link href="/calendar" className="rounded-xl px-3 py-2 text-center text-sm font-bold text-slate-600">Calendar</Link>
        </div>
      </nav>

      {isModalOpen && (
        <TaskModal
          taskToEdit={taskToEdit}
          onClose={() => setIsModalOpen(false)}
          onSaved={(t: any) => {
            // If task updated, replace; if new, prepend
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