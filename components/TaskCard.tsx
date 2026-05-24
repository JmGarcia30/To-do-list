'use client'

import { toggleTaskStatus, deleteTask, toggleSubtaskStatus } from '../actions/task.action';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { Trash2, CheckCircle, Circle, Pencil, CheckSquare, Square } from 'lucide-react';
import { useTransition, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

type TaskProps = {
  task: any;
  onEdit: (task: any) => void;
  onChange?: (task: any) => void;
  onRemove?: (id: string) => void;
}

export default function TaskCard({ task, onEdit, onChange, onRemove }: TaskProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const [isCompleted, setIsCompleted] = useState(task.completed);
  const [isDeleted, setIsDeleted] = useState(false);
  const [localSubtasks, setLocalSubtasks] = useState(task.subtasks || []);
  const taskColor = task.color || (task.priority === 'High' ? '#ef4444' : task.priority === 'Low' ? '#10b981' : '#8b5cf6');
  const cardTint = `${taskColor}12`;

  // Keep local UI state in sync when parent updates task data after save/edit.
  useEffect(() => {
    setIsCompleted(!!task.completed);
    setLocalSubtasks(task.subtasks || []);
  }, [task.completed, task.subtasks]);

  const handleToggle = () => {
    setIsCompleted(!isCompleted);
    startTransition(async () => {
      const res = await toggleTaskStatus(task.id, !isCompleted);
      if (!res.success) { setIsCompleted(isCompleted); toast.error('Failed'); }
      else {
        // notify parent of updated completed state
        const updated = { ...task, completed: !isCompleted };
        try { if (onChange) onChange(updated); } catch (e) {}
        try { router.refresh(); } catch (e) { /* ignore */ }
      }
    });
  };

  const handleSubtaskToggle = (subtaskId: string, currentStatus: boolean) => {
    // Optimistic UI for subtasks
    setLocalSubtasks(localSubtasks.map((st: any) => 
      st.id === subtaskId ? { ...st, completed: !currentStatus } : st
    ));
    startTransition(async () => {
      const res = await toggleSubtaskStatus(subtaskId, !currentStatus);
      if (!res.success) toast.error('Failed to update subtask');
      else {
        const updated = { ...task, subtasks: localSubtasks.map((st: any) => st.id === subtaskId ? { ...st, completed: !currentStatus } : st) };
        try { if (onChange) onChange(updated); } catch (e) {}
        try { router.refresh(); } catch (e) {}
      }
    });
  };

  const handleDelete = () => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    setIsDeleted(true);
    startTransition(async () => {
      const res = await deleteTask(task.id);
      if (res.success) toast.success('Task deleted');
      else { setIsDeleted(false); toast.error('Failed'); }
      if (res.success) {
        try { if (onRemove) onRemove(task.id); } catch (e) {}
        try { router.refresh(); } catch (e) { /* ignore */ }
      }
    });
  };

  if (isDeleted) return null;

  return (
    <article
      className={`card-soft h-fit self-start border p-3 sm:p-4 md:p-5 xl:p-6 flex items-start gap-3 sm:gap-4 min-h-[150px] md:min-h-[170px] xl:min-h-[190px] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl ${isPending ? 'opacity-60' : ''}`}
      style={{ borderColor: `${taskColor}55`, background: `linear-gradient(180deg, ${cardTint} 0%, #ffffff 35%)` }}
    >
      <div style={{ flex: '0 0 6px', background: taskColor }} className={"rounded-lg"} />

      <div className="flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 xl:gap-4">
            <button onClick={handleToggle} className="mt-1">
              {isCompleted ? <CheckCircle className="text-green-500" /> : <Circle className="text-gray-300" />}
            </button>
            <div>
              <h3 className={`text-sm sm:text-base md:text-lg xl:text-xl font-bold ${isCompleted ? 'line-through text-gray-400' : 'text-slate-900'}`}>{task.title}</h3>
              {task.description && <p className="text-xs xl:text-sm text-gray-500 mt-1 line-clamp-2">{task.description}</p>}
            </div>
          </div>

          <div className="flex items-start gap-2">
            <button onClick={() => onEdit(task)} className="rounded-lg p-1.5 text-gray-400 transition hover:bg-slate-100 hover:text-gray-700"><Pencil size={18} /></button>
            <button onClick={handleDelete} className="rounded-lg p-1.5 text-gray-400 transition hover:bg-rose-50 hover:text-rose-500"><Trash2 size={18} /></button>
          </div>
        </div>

        {localSubtasks.length > 0 && (
          <div className="mt-3">
            <div className="flex flex-wrap gap-2">
              {localSubtasks.map((st: any) => (
                <button key={st.id} onClick={() => handleSubtaskToggle(st.id, st.completed)} className={`badge-pill ${st.completed ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-700'} xl:px-3 xl:py-1.5`}>
                  {st.completed ? '✓' : '○'} <span className="ml-1 text-xs">{st.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between text-xs xl:text-sm text-gray-500 border-t border-slate-100 pt-3">
          <span className={`badge-pill ${task.priority === 'High' ? 'bg-red-50 text-red-600' : task.priority === 'Low' ? 'bg-green-50 text-green-600' : 'bg-purple-50 text-purple-600'}`} style={{ border: `1px solid ${taskColor}44` }}>{task.priority}</span>
          {task.dueDate && <span>{format(new Date(task.dueDate), 'MMM d')}</span>}
        </div>
      </div>
    </article>
  );
}