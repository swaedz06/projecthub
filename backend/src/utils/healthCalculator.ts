import prisma from '../prisma.js';

export interface HealthAndProgress {
  health: 'HEALTHY' | 'AT_RISK' | 'OVERDUE';
  progress: number;
}

export async function recalculateProjectHealthAndProgress(projectId: string): Promise<HealthAndProgress> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      tasks: true,
      milestones: true,
    },
  });

  if (!project) {
    return { health: 'HEALTHY', progress: 0 };
  }

  const now = new Date();
  const endDate = new Date(project.endDate);

  // 1. Calculate Progress
  let taskProgress = 0;
  if (project.tasks.length > 0) {
    const completedTasks = project.tasks.filter(t => t.status === 'COMPLETED').length;
    taskProgress = (completedTasks / project.tasks.length) * 100;
  }

  let milestoneProgress = 0;
  if (project.milestones.length > 0) {
    const totalMilestoneProgress = project.milestones.reduce((acc, m) => acc + (m.status === 'COMPLETED' ? 100 : m.progress), 0);
    milestoneProgress = totalMilestoneProgress / project.milestones.length;
  }

  let finalProgress = 0;
  if (project.tasks.length > 0 && project.milestones.length > 0) {
    finalProgress = Math.round(taskProgress * 0.6 + milestoneProgress * 0.4);
  } else if (project.tasks.length > 0) {
    finalProgress = Math.round(taskProgress);
  } else if (project.milestones.length > 0) {
    finalProgress = Math.round(milestoneProgress);
  } else {
    finalProgress = project.status === 'COMPLETED' ? 100 : 0;
  }

  // 2. Calculate Health
  let health: 'HEALTHY' | 'AT_RISK' | 'OVERDUE' = 'HEALTHY';

  if (project.status === 'COMPLETED') {
    health = 'HEALTHY';
  } else if (now > endDate) {
    health = 'OVERDUE';
  } else {
    // Check overdue tasks
    const overdueTasks = project.tasks.filter(t => t.status !== 'COMPLETED' && t.dueDate && new Date(t.dueDate) < now);
    const overdueMilestones = project.milestones.filter(m => m.status !== 'COMPLETED' && new Date(m.deadline) < now);

    // Days until deadline
    const daysUntilDeadline = (endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);

    if (overdueTasks.length >= 2 || overdueMilestones.length > 0 || (daysUntilDeadline < 7 && finalProgress < 75)) {
      health = 'AT_RISK';
    } else {
      health = 'HEALTHY';
    }
  }

  // Update in database
  await prisma.project.update({
    where: { id: projectId },
    data: {
      progress: Math.min(100, Math.max(0, finalProgress)),
      health,
    },
  });

  return { health, progress: finalProgress };
}
