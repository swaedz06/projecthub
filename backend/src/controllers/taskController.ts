import { Request, Response } from 'express';
import prisma from '../prisma.js';
import { generateTaskCode } from '../utils/codeGenerator.js';
import { recalculateProjectHealthAndProgress } from '../utils/healthCalculator.js';
import { logActivity } from '../services/activityService.js';
import { createNotification } from '../services/notificationService.js';
import { config } from '../config/env.js';


export async function getTasks(req: Request, res: Response): Promise<void> {
  try {
    const { projectId } = req.params;
    const tasks = await prisma.task.findMany({
      where: { projectId },
      include: {
        assignee: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
        creator: { select: { id: true, fullName: true, avatarUrl: true } },
        comments: {
          include: { user: { select: { id: true, fullName: true, avatarUrl: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ tasks });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch tasks' });
  }
}

export async function createTask(req: Request, res: Response): Promise<void> {
  try {
    const { projectId } = req.params;
    const userId = req.user!.id;
    const { title, description, assigneeId, priority, dueDate, labels } = req.body;

    if (!title) {
      res.status(400).json({ message: 'Task title is required.' });
      return;
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true, projectCode: true, title: true },
    });

    if (!project) {
      res.status(404).json({ message: 'Project not found.' });
      return;
    }

    const taskCode = await generateTaskCode(projectId, project.projectCode);

    const task = await prisma.task.create({
      data: {
        taskCode,
        title,
        description: description || null,
        status: 'TODO',
        priority: priority || 'MEDIUM',
        dueDate: dueDate ? new Date(dueDate) : null,
        labels: Array.isArray(labels) ? labels.join(', ') : labels || null,
        projectId,
        creatorId: userId,
        assigneeId: assigneeId || null,
      },
      include: {
        assignee: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
        creator: { select: { id: true, fullName: true, avatarUrl: true } },
        comments: true,
      },
    });

    await recalculateProjectHealthAndProgress(projectId);

    await logActivity({
      projectId,
      userId,
      action: 'TASK_CREATED',
      details: `${req.user!.fullName} created task ${task.taskCode}: ${task.title}`,
    });

    if (assigneeId && assigneeId !== userId) {
      await createNotification({
        userId: assigneeId,
        type: 'TASK_ASSIGNED',
        title: 'New Task Assigned',
        message: `${req.user!.fullName} assigned you to task "${task.title}" in ${project.title}`,
        link: `/projects/${projectId}?tab=tasks`,
      });
    }

    res.status(201).json({ message: 'Task created successfully', task });
  } catch (error: any) {
    console.error('Error creating task:', error);
    res.status(500).json({ message: 'Failed to create task' });
  }
}

export async function updateTask(req: Request, res: Response): Promise<void> {
  try {
    const { taskId } = req.params;
    const userId = req.user!.id;
    const { title, description, status, priority, dueDate, labels, assigneeId } = req.body;

    const existing = await prisma.task.findUnique({
      where: { id: taskId },
      include: { project: true },
    });

    if (!existing) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }

    // Verify user is project member, creator, or admin
    const isMember = await prisma.projectMembership.findUnique({
      where: {
        projectId_userId: {
          projectId: existing.projectId,
          userId,
        },
      },
    });
    const isAdmin = req.user!.role === 'ADMIN' && config.adminEmails.includes(req.user!.email.toLowerCase());
    const isProjectCreator = existing.project.creatorId === userId;

    if (!isMember && !isAdmin && !isProjectCreator) {
      res.status(403).json({ message: 'You do not have permission to modify tasks in this project.' });
      return;
    }

    const dataToUpdate: any = {};
    if (title !== undefined) dataToUpdate.title = title;
    if (description !== undefined) dataToUpdate.description = description;
    if (priority !== undefined) dataToUpdate.priority = priority;
    if (dueDate !== undefined) dataToUpdate.dueDate = dueDate ? new Date(dueDate) : null;
    if (labels !== undefined) dataToUpdate.labels = Array.isArray(labels) ? labels.join(', ') : labels;
    if (assigneeId !== undefined) dataToUpdate.assigneeId = assigneeId || null;

    const isStatusChanged = status !== undefined && status !== existing.status;
    if (isStatusChanged) {
      dataToUpdate.status = status;
      if (status === 'COMPLETED') {
        dataToUpdate.completedAt = new Date();
      } else {
        dataToUpdate.completedAt = null;
      }
    }

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: dataToUpdate,
      include: {
        assignee: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
        creator: { select: { id: true, fullName: true, avatarUrl: true } },
        comments: {
          include: { user: { select: { id: true, fullName: true, avatarUrl: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    await recalculateProjectHealthAndProgress(existing.projectId);

    if (isStatusChanged) {
      await logActivity({
        projectId: existing.projectId,
        userId,
        action: status === 'COMPLETED' ? 'TASK_COMPLETED' : 'TASK_UPDATED',
        details: `${req.user!.fullName} moved task ${existing.taskCode || ''} to ${status}`,
      });

      if (status === 'COMPLETED' && existing.creatorId !== userId) {
        await createNotification({
          userId: existing.creatorId,
          type: 'TASK_COMPLETED',
          title: 'Task Completed',
          message: `${req.user!.fullName} completed task "${existing.title}"`,
          link: `/projects/${existing.projectId}?tab=tasks`,
        });
      }
    } else {
      await logActivity({
        projectId: existing.projectId,
        userId,
        action: 'TASK_UPDATED',
        details: `${req.user!.fullName} updated task ${existing.taskCode || ''}`,
      });
    }

    // If newly assigned to someone else
    if (assigneeId && assigneeId !== existing.assigneeId && assigneeId !== userId) {
      await createNotification({
        userId: assigneeId,
        type: 'TASK_ASSIGNED',
        title: 'Task Assigned',
        message: `${req.user!.fullName} assigned you to task "${existing.title}"`,
        link: `/projects/${existing.projectId}?tab=tasks`,
      });
    }

    res.json({ message: 'Task updated successfully', task: updatedTask });
  } catch (error: any) {
    console.error('Error updating task:', error);
    res.status(500).json({ message: 'Failed to update task' });
  }
}

export async function deleteTask(req: Request, res: Response): Promise<void> {
  try {
    const { taskId } = req.params;
    const userId = req.user!.id;
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        project: {
          include: {
            memberships: { where: { userId } },
          },
        },
      },
    });

    if (!task) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }

    const isCreator = task.creatorId === userId || task.project.creatorId === userId;
    const isLeader = task.project.memberships.some(m => m.role === 'LEADER');
    const isAdmin = req.user!.role === 'ADMIN' && config.adminEmails.includes(req.user!.email.toLowerCase());

    if (!isCreator && !isLeader && !isAdmin) {
      res.status(403).json({ message: 'Only project leaders or task creators can delete tasks.' });
      return;
    }

    await prisma.task.delete({
      where: { id: taskId },
    });

    await recalculateProjectHealthAndProgress(task.projectId);

    await logActivity({
      projectId: task.projectId,
      userId: req.user!.id,
      action: 'TASK_DELETED',
      details: `${req.user!.fullName} deleted task ${task.taskCode || ''}: ${task.title}`,
    });

    res.json({ message: 'Task deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to delete task' });
  }
}

export async function addTaskComment(req: Request, res: Response): Promise<void> {
  try {
    const { taskId } = req.params;
    const userId = req.user!.id;
    const { content } = req.body;

    if (!content || !content.trim()) {
      res.status(400).json({ message: 'Comment text cannot be empty.' });
      return;
    }

    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        project: {
          include: {
            memberships: { where: { userId } },
          },
        },
      },
    });

    if (!task) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }

    const isMember = task.project.creatorId === userId || task.project.memberships.length > 0;
    const isAdmin = req.user!.role === 'ADMIN' && config.adminEmails.includes(req.user!.email.toLowerCase());

    if (!isMember && !isAdmin) {
      res.status(403).json({ message: 'You must be a member of this project to comment on tasks.' });
      return;
    }

    const comment = await prisma.taskComment.create({
      data: {
        taskId,
        userId,
        content: content.trim(),
      },
      include: {
        user: { select: { id: true, fullName: true, avatarUrl: true } },
      },
    });

    await logActivity({
      projectId: task.projectId,
      userId,
      action: 'TASK_COMMENTED',
      details: `${req.user!.fullName} commented on task ${task.taskCode || task.title}`,
    });

    res.status(201).json({ message: 'Comment added', comment });
  } catch (error: any) {
    console.error('Error adding comment:', error);
    res.status(500).json({ message: 'Failed to add comment' });
  }
}

