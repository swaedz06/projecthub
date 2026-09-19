import prisma from '../prisma.js';

export interface CreateNotificationParams {
  userId: string;
  type: string;
  title: string;
  message: string;
  link?: string;
}

export async function createNotification({ userId, type, title, message, link }: CreateNotificationParams) {
  try {
    // Check user preferences
    const settings = await prisma.userSettings.findUnique({
      where: { userId },
    });

    if (settings) {
      if (type === 'TASK_ASSIGNED' && !settings.taskAssignedNotify) return null;
      if (type === 'INVITATION_RECEIVED' && !settings.invitationNotify) return null;
      if (type === 'DEADLINE_REMINDER' && !settings.deadlineReminderNotify) return null;
      if ((type === 'PROJECT_APPROVED' || type === 'PROJECT_REJECTED' || type === 'PROJECT_COMPLETED') && !settings.projectUpdateNotify) return null;
    }

    return await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        link: link || null,
        read: false,
      },
    });
  } catch (error) {
    console.error('Error creating notification:', error);
    return null;
  }
}

export async function notifyProjectMembers(projectId: string, excludeUserId: string | null, type: string, title: string, message: string, link?: string) {
  try {
    const memberships = await prisma.projectMembership.findMany({
      where: { projectId },
      select: { userId: true },
    });

    const promises = memberships
      .filter(m => m.userId !== excludeUserId)
      .map(m => createNotification({ userId: m.userId, type, title, message, link }));

    await Promise.all(promises);
  } catch (error) {
    console.error('Error notifying project members:', error);
  }
}
