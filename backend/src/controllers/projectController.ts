import { Request, Response } from 'express';
import prisma from '../prisma.js';
import { generateProjectCode } from '../utils/codeGenerator.js';
import { recalculateProjectHealthAndProgress } from '../utils/healthCalculator.js';
import { logActivity } from '../services/activityService.js';
import { notifyProjectMembers } from '../services/notificationService.js';

export async function getProjects(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const { search, department, category, status, sortBy } = req.query;

    const whereClause: any = {};

    // For non-admin, return projects where user is creator or member
    if (userRole !== 'ADMIN') {
      whereClause.OR = [
        { creatorId: userId },
        { memberships: { some: { userId } } },
      ];
    }

    if (department && department !== 'ALL') {
      whereClause.department = String(department);
    }

    if (category && category !== 'ALL') {
      whereClause.category = String(category);
    }

    if (status && status !== 'ALL') {
      whereClause.status = String(status);
    }

    if (search) {
      const q = String(search).toLowerCase();
      whereClause.AND = [
        ...(whereClause.AND || []),
        {
          OR: [
            { title: { contains: q } },
            { projectCode: { contains: q } },
            { description: { contains: q } },
            { technologies: { contains: q } },
          ],
        },
      ];
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sortBy === 'deadline') {
      orderBy = { endDate: 'asc' };
    } else if (sortBy === 'progress') {
      orderBy = { progress: 'desc' };
    } else if (sortBy === 'name') {
      orderBy = { title: 'asc' };
    }

    const projects = await prisma.project.findMany({
      where: whereClause,
      orderBy,
      include: {
        creator: {
          select: { id: true, fullName: true, email: true, avatarUrl: true },
        },
        memberships: {
          include: {
            user: {
              select: { id: true, fullName: true, email: true, avatarUrl: true, department: true },
            },
          },
        },
        _count: {
          select: {
            tasks: true,
            milestones: true,
            documents: true,
          },
        },
      },
    });

    // Format response to include user's role on each project
    const formatted = projects.map(p => {
      const userMembership = p.memberships.find(m => m.userId === userId);
      const userRoleInProject = p.creatorId === userId ? 'LEADER' : userMembership ? userMembership.role : 'VIEWER';
      return {
        ...p,
        userRole: userRoleInProject,
        memberCount: p.memberships.length,
      };
    });

    res.json({ projects: formatted });
  } catch (error: any) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ message: 'Failed to fetch projects' });
  }
}

export async function createProject(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id;
    const {
      title,
      description,
      department,
      category,
      startDate,
      endDate,
      technologies,
      objectives,
      repoUrl,
      demoUrl,
    } = req.body;

    if (!title || !description || !department || !category || !startDate || !endDate) {
      res.status(400).json({ message: 'Title, description, department, category, start date, and end date are required.' });
      return;
    }

    const projectCode = await generateProjectCode();

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      res.status(400).json({ message: 'End date cannot be before start date.' });
      return;
    }

    const project = await prisma.project.create({
      data: {
        projectCode,
        title,
        description,
        department,
        category,
        startDate: start,
        endDate: end,
        technologies: Array.isArray(technologies) ? technologies.join(', ') : technologies || '',
        objectives: objectives || null,
        repoUrl: repoUrl || null,
        demoUrl: demoUrl || null,
        status: 'PENDING_APPROVAL',
        health: 'HEALTHY',
        progress: 0,
        creatorId: userId,
        team: {
          create: {
            name: `${title} Team`,
          },
        },
        memberships: {
          create: {
            userId,
            role: 'LEADER',
          },
        },
      },
      include: {
        creator: {
          select: { id: true, fullName: true, email: true, avatarUrl: true },
        },
        team: true,
        memberships: {
          include: {
            user: {
              select: { id: true, fullName: true, email: true, avatarUrl: true },
            },
          },
        },
      },
    });

    await logActivity({
      projectId: project.id,
      userId,
      action: 'PROJECT_CREATED',
      details: `${req.user!.fullName} proposed new project ${project.projectCode}: ${project.title}`,
    });

    res.status(201).json({
      message: 'Project proposed successfully. Awaiting faculty/admin approval.',
      project,
    });
  } catch (error: any) {
    console.error('Error creating project:', error);
    res.status(500).json({ message: 'Failed to create project.' });
  }
}

export async function getProjectById(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    // Recalculate health and progress on fetch to ensure live freshness
    await recalculateProjectHealthAndProgress(id);

    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        creator: {
          select: { id: true, fullName: true, email: true, avatarUrl: true, department: true },
        },
        team: true,
        memberships: {
          include: {
            user: {
              select: { id: true, fullName: true, email: true, avatarUrl: true, department: true, studentId: true },
            },
          },
        },
        tasks: {
          include: {
            assignee: {
              select: { id: true, fullName: true, email: true, avatarUrl: true },
            },
            creator: {
              select: { id: true, fullName: true, email: true, avatarUrl: true },
            },
            comments: {
              include: {
                user: {
                  select: { id: true, fullName: true, avatarUrl: true },
                },
              },
              orderBy: { createdAt: 'asc' },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        milestones: {
          orderBy: { deadline: 'asc' },
        },
        documents: {
          include: {
            uploader: {
              select: { id: true, fullName: true, avatarUrl: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        invitations: {
          where: { status: 'PENDING' },
          include: {
            inviter: { select: { fullName: true } },
          },
        },
        activities: {
          include: {
            user: { select: { id: true, fullName: true, avatarUrl: true } },
          },
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
        showcase: true,
      },
    });

    if (!project) {
      res.status(404).json({ message: 'Project not found.' });
      return;
    }

    const userMembership = project.memberships.find(m => m.userId === userId);
    const userRole = project.creatorId === userId ? 'LEADER' : userMembership ? userMembership.role : req.user!.role === 'ADMIN' ? 'ADMIN' : 'VIEWER';

    res.json({
      project: {
        ...project,
        currentUserRole: userRole,
      },
    });
  } catch (error: any) {
    console.error('Error fetching project details:', error);
    res.status(500).json({ message: 'Failed to fetch project workspace data' });
  }
}

export async function updateProject(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      department,
      category,
      startDate,
      endDate,
      technologies,
      objectives,
      repoUrl,
      demoUrl,
      status,
    } = req.body;

    const dataToUpdate: any = {};
    if (title !== undefined) dataToUpdate.title = title;
    if (description !== undefined) dataToUpdate.description = description;
    if (department !== undefined) dataToUpdate.department = department;
    if (category !== undefined) dataToUpdate.category = category;
    if (startDate !== undefined) dataToUpdate.startDate = new Date(startDate);
    if (endDate !== undefined) dataToUpdate.endDate = new Date(endDate);
    if (technologies !== undefined) dataToUpdate.technologies = Array.isArray(technologies) ? technologies.join(', ') : technologies;
    if (objectives !== undefined) dataToUpdate.objectives = objectives;
    if (repoUrl !== undefined) dataToUpdate.repoUrl = repoUrl;
    if (demoUrl !== undefined) dataToUpdate.demoUrl = demoUrl;
    if (status !== undefined && (status === 'ACTIVE' || status === 'ON_HOLD')) {
      dataToUpdate.status = status;
    }

    const updated = await prisma.project.update({
      where: { id },
      data: dataToUpdate,
    });

    await recalculateProjectHealthAndProgress(id);

    await logActivity({
      projectId: id,
      userId: req.user!.id,
      action: 'PROJECT_UPDATED',
      details: `${req.user!.fullName} updated project details`,
    });

    res.json({ message: 'Project updated successfully', project: updated });
  } catch (error: any) {
    console.error('Error updating project:', error);
    res.status(500).json({ message: 'Failed to update project' });
  }
}

export async function completeProject(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const project = await prisma.project.findUnique({
      where: { id },
      include: { tasks: true },
    });

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    const updated = await prisma.project.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        health: 'HEALTHY',
        progress: 100,
        completedAt: new Date(),
      },
    });

    await logActivity({
      projectId: id,
      userId,
      action: 'PROJECT_COMPLETED',
      details: `Project ${project.projectCode} was marked as COMPLETED by ${req.user!.fullName}`,
    });

    await notifyProjectMembers(
      id,
      userId,
      'PROJECT_COMPLETED',
      'Project Completed 🎉',
      `Congratulations! Project ${project.title} has been successfully completed!`,
      `/projects/${id}`
    );

    res.json({ message: 'Project marked as completed', project: updated });
  } catch (error: any) {
    console.error('Error completing project:', error);
    res.status(500).json({ message: 'Failed to mark project as completed' });
  }
}
