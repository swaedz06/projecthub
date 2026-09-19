import { Request, Response } from 'express';
import prisma from '../prisma.js';
import bcrypt from 'bcryptjs';

export async function getUserProfile(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.params.id || req.user!.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        studentId: true,
        department: true,
        year: true,
        avatarUrl: true,
        role: true,
        createdAt: true,
        memberships: {
          include: {
            project: {
              select: {
                id: true,
                projectCode: true,
                title: true,
                status: true,
                progress: true,
                department: true,
              },
            },
          },
        },
        _count: {
          select: {
            assignedTasks: true,
          },
        },
      },
    });

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const totalProjects = user.memberships.length;
    const activeProjects = user.memberships.filter(m => m.project.status === 'ACTIVE').length;
    const completedProjects = user.memberships.filter(m => m.project.status === 'COMPLETED').length;

    const completedTasks = await prisma.task.count({
      where: {
        assigneeId: userId,
        status: 'COMPLETED',
      },
    });

    res.json({
      user: {
        ...user,
        stats: {
          totalProjects,
          activeProjects,
          completedProjects,
          totalAssignedTasks: user._count.assignedTasks,
          completedTasks,
        },
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch user profile' });
  }
}

export async function updateUserProfile(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id;
    const { fullName, studentId, department, year, avatarUrl } = req.body;

    const dataToUpdate: any = {};
    if (fullName) dataToUpdate.fullName = fullName.trim();
    if (studentId !== undefined) dataToUpdate.studentId = studentId ? studentId.trim() : null;
    if (department) dataToUpdate.department = department;
    if (year) dataToUpdate.year = year;
    if (avatarUrl !== undefined) dataToUpdate.avatarUrl = avatarUrl;

    const updated = await prisma.user.update({
      where: { id: userId },
      data: dataToUpdate,
      select: {
        id: true,
        fullName: true,
        email: true,
        studentId: true,
        department: true,
        year: true,
        avatarUrl: true,
        role: true,
      },
    });

    res.json({ message: 'Profile updated successfully', user: updated });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to update profile' });
  }
}

export async function updateUserSettings(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id;
    const {
      emailNotifications,
      taskAssignedNotify,
      invitationNotify,
      deadlineReminderNotify,
      projectUpdateNotify,
      compactMode,
    } = req.body;

    const settings = await prisma.userSettings.upsert({
      where: { userId },
      update: {
        ...(emailNotifications !== undefined && { emailNotifications }),
        ...(taskAssignedNotify !== undefined && { taskAssignedNotify }),
        ...(invitationNotify !== undefined && { invitationNotify }),
        ...(deadlineReminderNotify !== undefined && { deadlineReminderNotify }),
        ...(projectUpdateNotify !== undefined && { projectUpdateNotify }),
        ...(compactMode !== undefined && { compactMode }),
      },
      create: {
        userId,
        emailNotifications: emailNotifications ?? true,
        taskAssignedNotify: taskAssignedNotify ?? true,
        invitationNotify: invitationNotify ?? true,
        deadlineReminderNotify: deadlineReminderNotify ?? true,
        projectUpdateNotify: projectUpdateNotify ?? true,
        compactMode: compactMode ?? false,
      },
    });

    res.json({ message: 'Settings saved', settings });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to save settings' });
  }
}

export async function changePassword(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id;
    const { currentPassword, newPassword } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.passwordHash) {
      res.status(400).json({ message: 'Cannot change password for OAuth account without a password.' });
      return;
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      res.status(400).json({ message: 'Incorrect current password.' });
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      res.status(400).json({ message: 'New password must be at least 6 characters.' });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    res.json({ message: 'Password changed successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to change password' });
  }
}

export async function globalSearch(req: Request, res: Response): Promise<void> {
  try {
    const { q } = req.query;
    const query = String(q || '').trim();

    if (!query) {
      res.json({ results: { projects: [], tasks: [], teams: [], students: [] } });
      return;
    }

    const userId = req.user!.id;
    const isAdmin = req.user!.role === 'ADMIN';

    // 1. Projects
    const projectConditions: any[] = [
      {
        OR: [
          { title: { contains: query } },
          { projectCode: { contains: query } },
          { description: { contains: query } },
          { technologies: { contains: query } },
        ],
      },
    ];

    if (!isAdmin) {
      projectConditions.push({
        OR: [
          { creatorId: userId },
          { memberships: { some: { userId } } },
          { status: 'COMPLETED' },
        ],
      });
    }

    const projects = await prisma.project.findMany({
      where: {
        AND: projectConditions,
      },
      take: 6,
      select: {
        id: true,
        projectCode: true,
        title: true,
        department: true,
        status: true,
      },
    });

    // 2. Tasks
    const tasks = await prisma.task.findMany({
      where: {
        OR: [
          { title: { contains: query } },
          { taskCode: { contains: query } },
        ],
        ...(isAdmin ? {} : {
          project: {
            OR: [
              { creatorId: userId },
              { memberships: { some: { userId } } },
            ],
          },
        }),
      },
      take: 6,
      select: {
        id: true,
        taskCode: true,
        title: true,
        status: true,
        priority: true,
        projectId: true,
      },
    });

    // 3. Teams
    const teams = await prisma.team.findMany({
      where: {
        name: { contains: query },
      },
      take: 4,
      select: {
        id: true,
        name: true,
        projectId: true,
        project: { select: { projectCode: true, title: true } },
      },
    });

    // 4. Students (if admin or searching classmates)
    const students = await prisma.user.findMany({
      where: {
        role: 'STUDENT',
        OR: [
          { fullName: { contains: query } },
          { email: { contains: query } },
          { studentId: { contains: query } },
        ],
      },
      take: 5,
      select: {
        id: true,
        fullName: true,
        email: true,
        department: true,
        avatarUrl: true,
      },
    });

    res.json({
      results: {
        projects,
        tasks,
        teams,
        students,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Search failed' });
  }
}

export async function getUserActivity(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id;

    // Retrieve user memberships
    const memberships = await prisma.projectMembership.findMany({
      where: { userId },
      select: { projectId: true },
    });
    const projectIds = memberships.map(m => m.projectId);

    const activities = await prisma.activity.findMany({
      where: {
        OR: [
          { userId },
          { projectId: { in: projectIds } },
        ],
      },
      take: 20,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, fullName: true, avatarUrl: true, role: true } },
        project: { select: { id: true, projectCode: true, title: true } },
      },
    });

    res.json({ activities });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch user activity feed' });
  }
}

