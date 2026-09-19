import prisma from '../prisma.js';

export interface LogActivityParams {
  projectId?: string;
  userId: string;
  action: string;
  details: string;
}

export async function logActivity({ projectId, userId, action, details }: LogActivityParams) {
  try {
    return await prisma.activity.create({
      data: {
        projectId: projectId || null,
        userId,
        action,
        details,
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            avatarUrl: true,
            role: true,
          },
        },
      },
    });
  } catch (error) {
    console.error('Error logging activity:', error);
    return null;
  }
}
