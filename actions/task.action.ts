'use server'

import { prisma } from '../lib/prisma';
import { revalidatePath } from 'next/cache';

// 1. Create Task (with subtasks)
export async function createTask(data: { 
  title: string; 
  description?: string; 
  priority: string; 
  color: string; 
  dueDate?: Date | null;
  subtasks: { title: string }[];
}) {
  try {
    const task = await prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        priority: data.priority,
        color: data.color,
        dueDate: data.dueDate,
        subtasks: {
          create: data.subtasks,
        }
      }
    });
    revalidatePath('/');
    return { success: true, task };
  } catch (error) {
    return { success: false, error: 'Failed to create task' };
  }
}

// 2. Update Task (with subtasks)
export async function updateTask(id: string, data: any) {
  try {
    await prisma.subtask.deleteMany({ where: { taskId: id } });
    const task = await prisma.task.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        priority: data.priority,
        color: data.color,
        dueDate: data.dueDate,
        subtasks: {
          create: data.subtasks,
        }
      }
    });
    revalidatePath('/');
    return { success: true, task };
  } catch (error) {
    return { success: false, error: 'Failed to update task' };
  }
}

// 3. Get All Tasks
export async function getTasks() {
  try {
    const tasks = await prisma.task.findMany({
      include: { subtasks: true },
      orderBy: { createdAt: 'desc' }
    });
    return { success: true, tasks };
  } catch (error) {
    return { success: false, error: 'Failed to fetch tasks' };
  }
}

// 4. Toggle Completion Status
export async function toggleTaskStatus(id: string, completed: boolean) {
  try {
    await prisma.task.update({
      where: { id },
      data: { completed }
    });
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to update task' };
  }
}

// 5. Delete Task
export async function deleteTask(id: string) {
  try {
    await prisma.task.delete({ where: { id } });
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to delete task' };
  }
}

// NEW: Subtask Toggle Logic
export async function toggleSubtaskStatus(id: string, completed: boolean) {
  try {
    await prisma.subtask.update({ where: { id }, data: { completed } });
    revalidatePath('/');
    return { success: true };
  } catch (error) { return { success: false, error: 'Failed to update subtask' }; }
}