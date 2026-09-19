import { Request, Response } from 'express';
import prisma from '../prisma.js';
import { logActivity } from '../services/activityService.js';

export async function getShowcase(req: Request, res: Response): Promise<void> {
  try {
    const { search, department, category, technology, sortBy } = req.query;

    const whereClause: any = {
      approved: true,
      project: {
        status: 'COMPLETED',
      },
    };

    if (department && department !== 'ALL') {
      whereClause.project.department = String(department);
    }

    if (category && category !== 'ALL') {
      whereClause.project.category = String(category);
    }

    if (technology) {
      whereClause.project.technologies = {
        contains: String(technology),
      };
    }

    if (search) {
      const q = String(search).toLowerCase();
      whereClause.OR = [
        { project: { title: { contains: q } } },
        { project: { description: { contains: q } } },
        { project: { technologies: { contains: q } } },
        { highlights: { contains: q } },
      ];
    }

    let orderBy: any = [{ featured: 'desc' }, { createdAt: 'desc' }];
    if (sortBy === 'newest') {
      orderBy = { createdAt: 'desc' };
    } else if (sortBy === 'featured') {
      orderBy = [{ featured: 'desc' }, { createdAt: 'desc' }];
    } else if (sortBy === 'completed') {
      orderBy = { project: { completedAt: 'desc' } };
    }

    const showcaseItems = await prisma.showcaseProject.findMany({
      where: whereClause,
      orderBy,
      include: {
        project: {
          include: {
            creator: { select: { id: true, fullName: true, avatarUrl: true, department: true } },
            team: true,
            memberships: {
              include: {
                user: { select: { id: true, fullName: true, avatarUrl: true, department: true } },
              },
            },
          },
        },
      },
    });

    res.json({ showcase: showcaseItems });
  } catch (error: any) {
    console.error('Error fetching showcase:', error);
    res.status(500).json({ message: 'Failed to fetch showcase projects' });
  }
}

export async function submitToShowcase(req: Request, res: Response): Promise<void> {
  try {
    const { projectId, coverImage, videoUrl, highlights } = req.body;
    const userId = req.user!.id;

    if (!projectId) {
      res.status(400).json({ message: 'Project ID is required' });
      return;
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: { memberships: true },
    });

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    const isLeader = project.creatorId === userId || project.memberships.some(m => m.userId === userId && m.role === 'LEADER');
    if (!isLeader && req.user!.role !== 'ADMIN') {
      res.status(403).json({ message: 'Only project leaders can submit projects to the showcase.' });
      return;
    }

    const showcase = await prisma.showcaseProject.upsert({
      where: { projectId },
      update: {
        coverImage: coverImage || null,
        videoUrl: videoUrl || null,
        highlights: highlights || null,
      },
      create: {
        projectId,
        coverImage: coverImage || null,
        videoUrl: videoUrl || null,
        highlights: highlights || null,
        approved: true, // Default approved or auto-approved
        featured: false,
      },
    });

    await logActivity({
      projectId,
      userId,
      action: 'SHOWCASE_SUBMITTED',
      details: `${req.user!.fullName} submitted ${project.projectCode} to the ProjectHub Showcase gallery`,
    });

    res.status(201).json({ message: 'Project submitted to showcase', showcase });
  } catch (error: any) {
    console.error('Error submitting showcase:', error);
    res.status(500).json({ message: 'Failed to submit to showcase' });
  }
}
