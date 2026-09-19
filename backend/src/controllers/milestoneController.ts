import { Request, Response } from 'express';
import prisma from '../prisma.js';
import { recalculateProjectHealthAndProgress } from '../utils/healthCalculator.js';
import { logActivity } from '../services/activityService.js';
import { notifyProjectMembers } from '../services/notificationService.js';
import { config } from '../config/env.js';

export async function getMilestones(req: Request, res: Response): Promise<void> {
  try {
    const { projectId } = req.params;
    const milestones = await prisma.milestone.findMany({
      where: { projectId },
      orderBy: { deadline: 'asc' },
    });
    res.json({ milestones });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch milestones' });
  }
}

export async function createMilestone(req: Request, res: Response): Promise<void> {
  try {
    const { projectId } = req.params;
    const userId = req.user!.id;
    const { name, description, deadline, status, progress } = req.body;

    if (!name || !deadline) {
      res.status(400).json({ message: 'Milestone name and deadline are required.' });
      return;
    }

    const milestone = await prisma.milestone.create({
      data: {
        projectId,
        name,
        description: description || null,
        deadline: new Date(deadline),
        status: status || 'UPCOMING',
        progress: progress ? parseInt(progress, 10) : 0,
      },
    });

    await recalculateProjectHealthAndProgress(projectId);

    await logActivity({
      projectId,
      userId,
      action: 'MILESTONE_CREATED',
      details: `${req.user!.fullName} added milestone: ${milestone.name}`,
    });

    res.status(201).json({ message: 'Milestone created successfully', milestone });
  } catch (error: any) {
    console.error('Error creating milestone:', error);
    res.status(500).json({ message: 'Failed to create milestone' });
  }
}

export async function updateMilestone(req: Request, res: Response): Promise<void> {
  try {
    const { milestoneId } = req.params;
    const userId = req.user!.id;
    const { name, description, deadline, status, progress } = req.body;

    const existing = await prisma.milestone.findUnique({
      where: { id: milestoneId },
      include: {
        project: {
          include: {
            memberships: { where: { userId } },
          },
        },
      },
    });

    if (!existing) {
      res.status(404).json({ message: 'Milestone not found' });
      return;
    }

    const isMember = existing.project.creatorId === userId || existing.project.memberships.length > 0;
    const isAdmin = req.user!.role === 'ADMIN' && config.adminEmails.includes(req.user!.email.toLowerCase());

    if (!isMember && !isAdmin) {
      res.status(403).json({ message: 'You do not have permission to update milestones for this project.' });
      return;
    }

    const dataToUpdate: any = {};
    if (name !== undefined) dataToUpdate.name = name;
    if (description !== undefined) dataToUpdate.description = description;
    if (deadline !== undefined) dataToUpdate.deadline = new Date(deadline);
    if (progress !== undefined) dataToUpdate.progress = parseInt(progress, 10);

    const isCompleted = status === 'COMPLETED';
    if (status !== undefined) {
      dataToUpdate.status = status;
      if (isCompleted) {
        dataToUpdate.progress = 100;
        dataToUpdate.completionDate = new Date();
      } else {
        dataToUpdate.completionDate = null;
      }
    }

    const updated = await prisma.milestone.update({
      where: { id: milestoneId },
      data: dataToUpdate,
    });

    await recalculateProjectHealthAndProgress(existing.projectId);

    if (isCompleted && existing.status !== 'COMPLETED') {
      await logActivity({
        projectId: existing.projectId,
        userId,
        action: 'MILESTONE_COMPLETED',
        details: `Milestone "${updated.name}" completed by ${req.user!.fullName}`,
      });

      await notifyProjectMembers(
        existing.projectId,
        userId,
        'MILESTONE_COMPLETED',
        'Milestone Achieved! 🎯',
        `Milestone "${updated.name}" in project ${existing.project.title} has been completed!`,
        `/projects/${existing.projectId}?tab=milestones`
      );
    } else {
      await logActivity({
        projectId: existing.projectId,
        userId,
        action: 'MILESTONE_UPDATED',
        details: `${req.user!.fullName} updated milestone "${updated.name}"`,
      });
    }

    res.json({ message: 'Milestone updated successfully', milestone: updated });
  } catch (error: any) {
    console.error('Error updating milestone:', error);
    res.status(500).json({ message: 'Failed to update milestone' });
  }
}

export async function deleteMilestone(req: Request, res: Response): Promise<void> {
  try {
    const { milestoneId } = req.params;
    const userId = req.user!.id;
    const milestone = await prisma.milestone.findUnique({
      where: { id: milestoneId },
      include: {
        project: {
          include: {
            memberships: { where: { userId } },
          },
        },
      },
    });

    if (!milestone) {
      res.status(404).json({ message: 'Milestone not found' });
      return;
    }

    const isLeader = milestone.project.creatorId === userId || milestone.project.memberships.some(m => m.role === 'LEADER');
    const isAdmin = req.user!.role === 'ADMIN' && config.adminEmails.includes(req.user!.email.toLowerCase());

    if (!isLeader && !isAdmin) {
      res.status(403).json({ message: 'Only project leaders can delete milestones.' });
      return;
    }

    await prisma.milestone.delete({
      where: { id: milestoneId },
    });

    await recalculateProjectHealthAndProgress(milestone.projectId);

    res.json({ message: 'Milestone deleted' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to delete milestone' });
  }
}

