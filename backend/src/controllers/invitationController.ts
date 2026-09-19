import { Request, Response } from 'express';
import prisma from '../prisma.js';
import { logActivity } from '../services/activityService.js';
import { createNotification } from '../services/notificationService.js';

export async function getMyInvitations(req: Request, res: Response): Promise<void> {
  try {
    const userEmail = req.user!.email.toLowerCase().trim();
    const userId = req.user!.id;

    const invitations = await prisma.invitation.findMany({
      where: {
        OR: [
          { inviteeEmail: userEmail },
          { inviteeId: userId },
        ],
        status: 'PENDING',
      },
      include: {
        project: {
          select: {
            id: true,
            projectCode: true,
            title: true,
            description: true,
            department: true,
            category: true,
            status: true,
          },
        },
        inviter: {
          select: {
            id: true,
            fullName: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ invitations });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch invitations' });
  }
}

export async function respondToInvitation(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'ACCEPT' | 'DECLINE'
    const userId = req.user!.id;
    const userEmail = req.user!.email.toLowerCase().trim();

    const invitation = await prisma.invitation.findUnique({
      where: { id },
      include: { project: true, inviter: true },
    });

    if (!invitation) {
      res.status(404).json({ message: 'Invitation not found' });
      return;
    }

    if (invitation.inviteeEmail.toLowerCase() !== userEmail && invitation.inviteeId !== userId) {
      res.status(403).json({ message: 'This invitation was not addressed to you.' });
      return;
    }

    if (invitation.status !== 'PENDING') {
      res.status(400).json({ message: `Invitation has already been ${invitation.status.toLowerCase()}.` });
      return;
    }

    if (action === 'ACCEPT') {
      // 1. Create membership
      await prisma.projectMembership.upsert({
        where: {
          projectId_userId: {
            projectId: invitation.projectId,
            userId,
          },
        },
        update: { role: invitation.role },
        create: {
          projectId: invitation.projectId,
          userId,
          role: invitation.role,
        },
      });

      // 2. Update invitation status
      await prisma.invitation.update({
        where: { id },
        data: {
          status: 'ACCEPTED',
          inviteeId: userId,
        },
      });

      // 3. Log activity
      await logActivity({
        projectId: invitation.projectId,
        userId,
        action: 'MEMBER_JOINED',
        details: `${req.user!.fullName} accepted the invitation and joined the project`,
      });

      // 4. Notify inviter / project leader
      await createNotification({
        userId: invitation.inviterId,
        type: 'INVITATION_ACCEPTED',
        title: 'Invitation Accepted! 🤝',
        message: `${req.user!.fullName} joined "${invitation.project.title}"`,
        link: `/projects/${invitation.projectId}?tab=team`,
      });

      res.json({ message: 'Invitation accepted successfully', projectId: invitation.projectId });
    } else if (action === 'DECLINE') {
      await prisma.invitation.update({
        where: { id },
        data: {
          status: 'DECLINED',
          inviteeId: userId,
        },
      });

      await createNotification({
        userId: invitation.inviterId,
        type: 'INVITATION_DECLINED',
        title: 'Invitation Declined',
        message: `${req.user!.fullName} declined the invitation to join "${invitation.project.title}"`,
      });

      res.json({ message: 'Invitation declined' });
    } else {
      res.status(400).json({ message: 'Invalid action. Must be ACCEPT or DECLINE.' });
    }
  } catch (error: any) {
    console.error('Error responding to invitation:', error);
    res.status(500).json({ message: 'Failed to process invitation response' });
  }
}
