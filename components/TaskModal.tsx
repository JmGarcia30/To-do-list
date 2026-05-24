'use client'

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { X, Plus, Trash2 } from 'lucide-react';

export default function TaskModal({ taskToEdit = null, onClose, onSaved }: { taskToEdit?: any, onClose: () => void, onSaved?: (task: any) => void }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const [title, setTitle] = useState(taskToEdit?.title || '');
  const [description, setDescription] = useState(taskToEdit?.description || '');
  const [priority, setPriority] = useState(taskToEdit?.priority || 'Medium');
  const [color, setColor] = useState(taskToEdit?.color || '#ec4899'); 
  const [dueDate, setDueDate] = useState(taskToEdit?.dueDate ? new Date(taskToEdit.dueDate).toISOString().split('T')[0] : '');
  
  const [subtasks, setSubtasks] = useState<{title: string}[]>(
    taskToEdit?.subtasks?.map((st: any) => ({ title: st.title })) || []
  );

  const handleAddSubtask = () => setSubtasks([...subtasks, { title: '' }]);
  const handleSubtaskChange = (index: number, val: string) => {
    const newSubtasks = [...subtasks];
    newSubtasks[index].title = val;
    setSubtasks(newSubtasks);
  };
  const handleRemoveSubtask = (index: number) => setSubtasks(subtasks.filter((_, i) => i !== index));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    startTransition(async () => {
      const payload = {
        title,
        description,
        priority,
        color,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        subtasks: subtasks.filter(st => st.title.trim() !== '')
      };

      try {
        const method = taskToEdit ? 'PUT' : 'POST';
        const body = taskToEdit ? { ...payload, id: taskToEdit.id } : payload;
        const response = await fetch('/api/tasks', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        const data = await response.json();
        if (data.success) {
          toast.success(taskToEdit ? 'Task updated!' : 'Task created!');
          // If parent provided an onSaved callback, invoke it so the UI can update immediately
          try {
            if (onSaved) onSaved(data.task);
          } catch (e) { /* ignore */ }
          onClose();
          // fallback to router.refresh for other consumers
          try { router.refresh(); } catch (e) { /* ignore */ }
        } else {
          toast.error('Something went wrong');
        }
      } catch (err) {
        toast.error('Something went wrong');
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/30 p-2 sm:p-3 backdrop-blur-sm md:items-center md:p-4">
      <div className="relative w-full max-w-xl max-h-[94vh] overflow-y-auto rounded-[24px] sm:rounded-[28px] border border-white/70 bg-white p-4 sm:p-5 shadow-2xl md:p-8">
        <button onClick={onClose} className="absolute right-4 top-4 rounded-lg p-1 text-gray-400 transition hover:bg-slate-100 hover:text-fuchsia-600">
          <X size={20} />
        </button>
        
        <h2 className="mb-5 text-xl font-extrabold text-slate-900 sm:text-2xl md:mb-6 md:text-3xl">
          {taskToEdit ? 'Edit Task' : 'New Task'}
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task Title"
            className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-slate-800 outline-none transition-all focus:border-fuchsia-300 focus:bg-white"
            required
          />
          
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description..."
            className="min-h-[100px] rounded-2xl border border-slate-200 bg-slate-50 p-3 text-slate-800 outline-none transition-all focus:border-fuchsia-300 focus:bg-white"
          />

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <select 
              value={priority} 
              onChange={(e) => setPriority(e.target.value)}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-slate-800 outline-none transition-all focus:border-fuchsia-300 focus:bg-white"
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

            <input 
              type="date" 
              value={dueDate} 
              onChange={(e) => setDueDate(e.target.value)}
              className="cursor-pointer rounded-2xl border border-slate-200 bg-slate-50 p-3 text-slate-800 outline-none transition-all focus:border-fuchsia-300 focus:bg-white"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold text-slate-500">Subtasks</label>
              <button type="button" onClick={handleAddSubtask} className="flex items-center text-xs font-bold text-fuchsia-600 hover:text-fuchsia-700">
                <Plus size={14} /> Add Subtask
              </button>
            </div>
            {subtasks.map((st, i) => (
              <div key={i} className="flex items-center gap-2 mb-2">
                <input
                  type="text"
                  value={st.title}
                  onChange={(e) => handleSubtaskChange(i, e.target.value)}
                  placeholder="Subtask..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 p-2 text-sm text-slate-800 outline-none transition-all focus:border-fuchsia-300 focus:bg-white"
                />
                <button type="button" onClick={() => handleRemoveSubtask(i)} className="rounded-lg p-1 text-gray-400 transition-colors hover:bg-rose-50 hover:text-rose-500">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-500">Task Color</label>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-11 w-20 cursor-pointer rounded-xl border border-slate-200 bg-white p-1"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="mt-3 w-full rounded-2xl bg-fuchsia-500 px-6 py-3 font-bold text-white shadow-sm transition-all hover:bg-fuchsia-600 disabled:opacity-50 sm:w-auto"
          >
            {isPending ? 'Saving...' : 'Save Task'}
          </button>
        </form>
      </div>
    </div>
  );
}