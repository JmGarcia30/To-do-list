import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export async function GET() {
  try {
    console.log('[api/tasks] GET handler invoked');
    const tasks = await prisma.task.findMany({
      include: { subtasks: { select: { id: true, title: true, completed: true, taskId: true } } },
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json({ success: true, tasks });
  } catch (error) {
    console.error('[api/tasks] GET error', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch tasks' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    console.log('[api/tasks] POST handler invoked');
    const body = await request.json();
    const task = await prisma.task.create({
      data: {
        title: body.title,
        description: body.description,
        priority: body.priority,
        color: body.color,
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
      }
    });

    if (body.subtasks && Array.isArray(body.subtasks) && body.subtasks.length > 0) {
      const subtaskData = body.subtasks
        .map((s: any) => ({ title: String(s?.title || '').trim(), taskId: task.id }))
        .filter((s: any) => s.title !== '');
      if (subtaskData.length > 0) {
        await prisma.subtask.createMany({ data: subtaskData });
      }
    }

    const taskWithSubtasks = await prisma.task.findUnique({
      where: { id: task.id },
      include: { subtasks: { select: { id: true, title: true, completed: true, taskId: true } } }
    });
    return NextResponse.json({ success: true, task: taskWithSubtasks ?? task }, { status: 201 });
  } catch (error) {
    console.error('[api/tasks] POST error', error);
    return NextResponse.json({ success: false, error: 'Failed to create task' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    console.log('[api/tasks] PUT handler invoked');
    const body = await request.json();
    const id = body.id;
    if (!id) return NextResponse.json({ success: false, error: 'Missing id' }, { status: 400 });

    await prisma.subtask.deleteMany({ where: { taskId: id } });
    await prisma.task.update({
      where: { id },
      data: {
        title: body.title,
        description: body.description,
        priority: body.priority,
        color: body.color,
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
      }
    });

    if (body.subtasks && Array.isArray(body.subtasks)) {
      const subtaskData = body.subtasks
        .map((s: any) => ({ title: String(s?.title || '').trim(), taskId: id }))
        .filter((s: any) => s.title !== '');
      if (subtaskData.length > 0) {
        await prisma.subtask.createMany({ data: subtaskData });
      }
    }

    const task = await prisma.task.findUnique({ where: { id }, include: { subtasks: { select: { id: true, title: true, completed: true, taskId: true } } } });
    return NextResponse.json({ success: true, task });
  } catch (error) {
    console.error('[api/tasks] PUT error', error);
    return NextResponse.json({ success: false, error: 'Failed to update task' }, { status: 500 });
  }
}
