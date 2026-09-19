import prisma from '../prisma.js';

export async function generateProjectCode(): Promise<string> {
  const lastProject = await prisma.project.findFirst({
    orderBy: { createdAt: 'desc' },
    select: { projectCode: true },
  });

  if (!lastProject || !lastProject.projectCode) {
    return 'PHX-1001';
  }

  const match = lastProject.projectCode.match(/PHX-(\d+)/);
  if (match) {
    const nextNum = parseInt(match[1], 10) + 1;
    return `PHX-${nextNum}`;
  }

  // Fallback
  const count = await prisma.project.count();
  return `PHX-${1001 + count}`;
}

export async function generateTaskCode(projectId: string, projectCode: string): Promise<string> {
  const count = await prisma.task.count({
    where: { projectId },
  });
  return `${projectCode}-${count + 1}`;
}
