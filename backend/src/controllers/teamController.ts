import { Request, Response } from 'express';
import prisma from '../prisma.js';
import { logActivity } from '../services/activityService.js';
import { createNotification } from '../services/notificationService.js';
import { sendEmail, generateInvitationEmailHtml } from '../services/emailService.js';
import { config } from '../config/env.js';

export async function getTeam(req: Request, res: Response): Promise<void> {
  try {
    const { projectId } = req.params;

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        team: true,
        creator: { select: { id: true, fullName: true, email: true, avatarUrl: true, department: true } },
        memberships: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
                avatarUrl: true,
                department: true,
                studentId: true,
                year: true,
              },
            },
          },
        },
        tasks: {
          select: {
            id: true,
            status: true,
            assigneeId: true,
          },
        },
      },
    });

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    // Calculate task contributions per member
    const membersWithStats = project.memberships.map(m => {
      const assignedTasks = project.tasks.filter(t => t.assigneeId === m.userId);
      const completedTasks = assignedTasks.filter(t => t.status === 'COMPLETED');
      return {
        ...m,
        totalTasks: assignedTasks.length,
        completedTasks: completedTasks.length,
        contributionScore: assignedTasks.length > 0 ? Math.round((completedTasks.length / assignedTasks.length) * 100) : 0,
      };
    });

    res.json({
      team: project.team,
      creator: project.creator,
      members: membersWithStats,
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch team' });
  }
}

export async function inviteMember(req: Request, res: Response): Promise<void> {
  try {
    const { projectId } = req.params;
    const inviterId = req.user!.id;
    const { email, role } = req.body;

    if (!email) {
      res.status(400).json({ message: 'Student email is required.' });
      return;
    }

    const normalizedEmail = email.toLowerCase().trim();

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        memberships: {
          include: { user: true },
        },
      },
    });

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    // Check if already a member
    const alreadyMember = project.memberships.some(m => m.user.email.toLowerCase() === normalizedEmail);
    if (alreadyMember) {
      res.status(400).json({ message: 'This student is already a member of this project.' });
      return;
    }

    // Check if an invitation is already pending
    const existingInvite = await prisma.invitation.findFirst({
      where: {
        projectId,
        inviteeEmail: normalizedEmail,
        status: 'PENDING',
      },
    });

    if (existingInvite) {
      res.status(400).json({ message: 'An active invitation is already pending for this student.' });
      return;
    }

    // Check if student exists in database
    const inviteeUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    const invitation = await prisma.invitation.create({
      data: {
        projectId,
        inviterId,
        inviteeEmail: normalizedEmail,
        inviteeId: inviteeUser ? inviteeUser.id : null,
        role: role || 'MEMBER',
        status: 'PENDING',
      },
    });

    await logActivity({
      projectId,
      userId: inviterId,
      action: 'INVITATION_SENT',
      details: `${req.user!.fullName} invited ${normalizedEmail} to join the project team`,
    });

    // In-app notification if user exists
    if (inviteeUser) {
      await createNotification({
        userId: inviteeUser.id,
        type: 'INVITATION_RECEIVED',
        title: 'Project Invitation',
        message: `${req.user!.fullName} invited you to join "${project.title}"`,
        link: '/invitations',
      });
    }

    // Send real email invitation via Nodemailer
    const inviteLink = `${config.frontendUrl}/invitations`;
    const emailResult = await sendEmail({
      to: normalizedEmail,
      subject: `ProjectHub Invitation: Join "${project.title}"`,
      html: generateInvitationEmailHtml(project.title, req.user!.fullName, inviteLink),
    });

    res.status(201).json({
      message: 'Invitation sent successfully',
      invitation,
      emailSent: emailResult.sent,
      emailNotice: emailResult.reason || 'Email delivered',
    });
  } catch (error: any) {
    console.error('Error inviting member:', error);
    res.status(500).json({ message: 'Failed to send invitation' });
  }
}

export async function removeMember(req: Request, res: Response): Promise<void> {
  try {
    const { projectId, memberId } = req.params;
    const currentUserId = req.user!.id;

    const membership = await prisma.projectMembership.findUnique({
      where: { id: memberId },
      include: { user: true, project: true },
    });

    if (!membership) {
      res.status(404).json({ message: 'Membership not found' });
      return;
    }

    if (membership.role === 'LEADER' && membership.userId === membership.project.creatorId) {
      res.status(400).json({ message: 'The project creator/leader cannot be removed.' });
      return;
    }

    await prisma.projectMembership.delete({
      where: { id: memberId },
    });

    await logActivity({
      projectId,
      userId: currentUserId,
      action: 'MEMBER_LEFT',
      details: `${membership.user.fullName} was removed from the team by ${req.user!.fullName}`,
    });

    await createNotification({
      userId: membership.userId,
      type: 'PROJECT_UPDATE',
      title: 'Team Membership Updated',
      message: `You were removed from the team for project ${membership.project.title}`,
    });

    res.json({ message: 'Member removed successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to remove member' });
  }
}
