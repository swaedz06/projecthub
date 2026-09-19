import { Request, Response } from 'express';
import prisma from '../prisma.js';
import { logActivity } from '../services/activityService.js';
import { createNotification } from '../services/notificationService.js';

export async function getDashboardKPIs(req: Request, res: Response): Promise<void> {
  try {
    const totalStudents = await prisma.user.count({ where: { role: 'STUDENT' } });
    const totalProjects = await prisma.project.count();
    const activeProjects = await prisma.project.count({ where: { status: 'ACTIVE' } });
    const completedProjects = await prisma.project.count({ where: { status: 'COMPLETED' } });
    const pendingApproval = await prisma.project.count({ where: { status: 'PENDING_APPROVAL' } });
    const overdueProjects = await prisma.project.count({ where: { health: 'OVERDUE' } });

    // Recent projects
    const recentProjects = await prisma.project.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        creator: { select: { fullName: true, email: true, avatarUrl: true } },
        _count: { select: { memberships: true, tasks: true } },
      },
    });

    // Pending approvals
    const pendingProjects = await prisma.project.findMany({
      where: { status: 'PENDING_APPROVAL' },
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: {
        creator: { select: { fullName: true, email: true, department: true, studentId: true } },
      },
    });

    // Recent global activity
    const recentActivities = await prisma.activity.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { fullName: true, avatarUrl: true, role: true } },
        project: { select: { projectCode: true, title: true } },
      },
    });

    res.json({
      kpis: {
        totalStudents,
        totalProjects,
        activeProjects,
        completedProjects,
        pendingApproval,
        overdueProjects,
      },
      recentProjects,
      pendingProjects,
      recentActivities,
    });
  } catch (error: any) {
    console.error('Admin KPI error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard metrics' });
  }
}

export async function getAllProjects(req: Request, res: Response): Promise<void> {
  try {
    const { search, department, category, status } = req.query;

    const whereClause: any = {};
    if (department && department !== 'ALL') whereClause.department = String(department);
    if (category && category !== 'ALL') whereClause.category = String(category);
    if (status && status !== 'ALL') whereClause.status = String(status);

    if (search) {
      const q = String(search).toLowerCase();
      whereClause.OR = [
        { title: { contains: q } },
        { projectCode: { contains: q } },
        { description: { contains: q } },
        { creator: { fullName: { contains: q } } },
      ];
    }

    const projects = await prisma.project.findMany({
      where: whereClause,
      include: {
        creator: { select: { id: true, fullName: true, email: true, department: true } },
        team: true,
        _count: {
          select: { memberships: true, tasks: true, milestones: true, documents: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ projects });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch admin projects' });
  }
}

export async function reviewProject(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body; // 'ACTIVE' | 'REJECTED'
    const adminId = req.user!.id;

    if (status !== 'ACTIVE' && status !== 'REJECTED') {
      res.status(400).json({ message: 'Status must be either ACTIVE or REJECTED.' });
      return;
    }

    const project = await prisma.project.findUnique({
      where: { id },
      include: { creator: true },
    });

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    const updated = await prisma.project.update({
      where: { id },
      data: {
        status,
        rejectionReason: status === 'REJECTED' ? rejectionReason || 'Does not meet academic scope criteria' : null,
      },
    });

    const isApproved = status === 'ACTIVE';

    await logActivity({
      projectId: id,
      userId: adminId,
      action: isApproved ? 'PROJECT_APPROVED' : 'PROJECT_REJECTED',
      details: isApproved
        ? `Administrator approved project ${project.projectCode}: ${project.title}`
        : `Administrator rejected project ${project.projectCode}. Reason: ${rejectionReason || 'No reason provided'}`,
    });

    await createNotification({
      userId: project.creatorId,
      type: isApproved ? 'PROJECT_APPROVED' : 'PROJECT_REJECTED',
      title: isApproved ? 'Project Approved! 🚀' : 'Project Changes Requested ⚠️',
      message: isApproved
        ? `Congratulations! Your project "${project.title}" (${project.projectCode}) was approved by the college administrator.`
        : `Your project proposal "${project.title}" was rejected. Feedback: ${rejectionReason || 'Please speak with your department advisor.'}`,
      link: `/projects/${id}`,
    });

    res.json({
      message: `Project ${isApproved ? 'approved' : 'rejected'} successfully`,
      project: updated,
    });
  } catch (error: any) {
    console.error('Error reviewing project:', error);
    res.status(500).json({ message: 'Failed to review project' });
  }
}

export async function getStudentsDirectory(req: Request, res: Response): Promise<void> {
  try {
    const { search, department, year } = req.query;

    const whereClause: any = { role: 'STUDENT' };
    if (department && department !== 'ALL') whereClause.department = String(department);
    if (year && year !== 'ALL') whereClause.year = String(year);

    if (search) {
      const q = String(search).toLowerCase();
      whereClause.OR = [
        { fullName: { contains: q } },
        { email: { contains: q } },
        { studentId: { contains: q } },
      ];
    }

    const students = await prisma.user.findMany({
      where: whereClause,
      include: {
        memberships: {
          include: {
            project: { select: { id: true, status: true } },
          },
        },
        _count: {
          select: {
            createdProjects: true,
            assignedTasks: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = students.map(s => {
      const totalProjects = s.memberships.length;
      const activeProjects = s.memberships.filter(m => m.project.status === 'ACTIVE').length;
      const completedProjects = s.memberships.filter(m => m.project.status === 'COMPLETED').length;
      return {
        id: s.id,
        fullName: s.fullName,
        email: s.email,
        studentId: s.studentId,
        department: s.department,
        year: s.year,
        avatarUrl: s.avatarUrl,
        createdAt: s.createdAt,
        totalProjects,
        activeProjects,
        completedProjects,
        assignedTasksCount: s._count.assignedTasks,
      };
    });

    res.json({ students: formatted });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch student directory' });
  }
}

export async function getTeams(req: Request, res: Response): Promise<void> {
  try {
    const teams = await prisma.team.findMany({
      include: {
        project: {
          include: {
            creator: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
            memberships: {
              include: {
                user: { select: { id: true, fullName: true, email: true, avatarUrl: true, department: true } },
              },
            },
            _count: {
              select: { tasks: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = teams.map(t => ({
      id: t.id,
      name: t.name,
      projectId: t.projectId,
      projectCode: t.project.projectCode,
      projectTitle: t.project.title,
      projectStatus: t.project.status,
      progress: t.project.progress,
      leader: t.project.creator,
      members: t.project.memberships.map(m => ({
        ...m.user,
        role: m.role,
        joinedAt: m.joinedAt,
      })),
      memberCount: t.project.memberships.length,
      taskCount: t.project._count.tasks,
      createdAt: t.createdAt,
    }));

    res.json({ teams: formatted });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch teams' });
  }
}

export async function getAnalytics(req: Request, res: Response): Promise<void> {
  try {
    const projects = await prisma.project.findMany({
      select: {
        id: true,
        department: true,
        category: true,
        status: true,
        health: true,
        progress: true,
        createdAt: true,
        completedAt: true,
      },
    });

    // 1. Status Breakdown
    const statusCounts: Record<string, number> = {
      ACTIVE: 0,
      COMPLETED: 0,
      PENDING_APPROVAL: 0,
      REJECTED: 0,
      OVERDUE: 0,
      ON_HOLD: 0,
    };
    projects.forEach(p => {
      if (p.health === 'OVERDUE' && p.status !== 'COMPLETED') {
        statusCounts['OVERDUE'] = (statusCounts['OVERDUE'] || 0) + 1;
      } else {
        statusCounts[p.status] = (statusCounts[p.status] || 0) + 1;
      }
    });

    const statusData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

    // 2. Department Breakdown
    const deptCounts: Record<string, number> = {};
    projects.forEach(p => {
      deptCounts[p.department] = (deptCounts[p.department] || 0) + 1;
    });
    const departmentData = Object.entries(deptCounts).map(([name, count]) => ({ name, count }));

    // 3. Category Breakdown
    const catCounts: Record<string, number> = {};
    projects.forEach(p => {
      catCounts[p.category] = (catCounts[p.category] || 0) + 1;
    });
    const categoryData = Object.entries(catCounts).map(([name, count]) => ({ name, count }));

    // 4. Health Breakdown
    const healthCounts: Record<string, number> = { HEALTHY: 0, AT_RISK: 0, OVERDUE: 0 };
    projects.forEach(p => {
      healthCounts[p.health] = (healthCounts[p.health] || 0) + 1;
    });
    const healthData = Object.entries(healthCounts).map(([name, count]) => ({ name, count }));

    // 5. Completion Timeline (last 6 months distribution)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const timelineMap: Record<string, { created: number; completed: number }> = {};

    // Initialize last 6 months
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${months[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`;
      timelineMap[key] = { created: 0, completed: 0 };
    }

    projects.forEach(p => {
      const cDate = new Date(p.createdAt);
      const cKey = `${months[cDate.getMonth()]} ${cDate.getFullYear().toString().slice(-2)}`;
      if (timelineMap[cKey]) timelineMap[cKey].created += 1;

      if (p.completedAt) {
        const compDate = new Date(p.completedAt);
        const compKey = `${months[compDate.getMonth()]} ${compDate.getFullYear().toString().slice(-2)}`;
        if (timelineMap[compKey]) timelineMap[compKey].completed += 1;
      }
    });

    const completionTimeline = Object.entries(timelineMap).map(([month, data]) => ({
      month,
      created: data.created,
      completed: data.completed,
    }));

    res.json({
      statusData,
      departmentData,
      categoryData,
      healthData,
      completionTimeline,
    });
  } catch (error: any) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ message: 'Failed to compute analytics' });
  }
}

export async function getCollegeActivity(req: Request, res: Response): Promise<void> {
  try {
    const activities = await prisma.activity.findMany({
      take: 100,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, fullName: true, email: true, avatarUrl: true, role: true } },
        project: { select: { id: true, projectCode: true, title: true } },
      },
    });

    res.json({ activities });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch college activity feed' });
  }
}

export async function moderateShowcase(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { featured, approved, remove } = req.body;

    if (remove) {
      await prisma.showcaseProject.delete({ where: { id } });
      res.json({ message: 'Project removed from showcase' });
      return;
    }

    const dataToUpdate: any = {};
    if (featured !== undefined) dataToUpdate.featured = Boolean(featured);
    if (approved !== undefined) dataToUpdate.approved = Boolean(approved);

    const updated = await prisma.showcaseProject.update({
      where: { id },
      data: dataToUpdate,
    });

    res.json({ message: 'Showcase status updated', showcase: updated });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to update showcase moderation' });
  }
}
