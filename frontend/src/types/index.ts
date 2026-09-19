export type Role = 'STUDENT' | 'ADMIN';
export type ProjectRole = 'LEADER' | 'MEMBER' | 'VIEWER' | 'ADMIN';

export type ProjectStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'ACTIVE'
  | 'ON_HOLD'
  | 'COMPLETED'
  | 'REJECTED'
  | 'OVERDUE';

export type ProjectHealth = 'HEALTHY' | 'AT_RISK' | 'OVERDUE';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED';

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type MilestoneStatus = 'UPCOMING' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE';

export type InvitationStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED';

export type NotificationType =
  | 'TASK_ASSIGNED'
  | 'TASK_COMPLETED'
  | 'INVITATION_RECEIVED'
  | 'INVITATION_ACCEPTED'
  | 'INVITATION_DECLINED'
  | 'MILESTONE_COMPLETED'
  | 'DEADLINE_REMINDER'
  | 'DOCUMENT_UPLOADED'
  | 'PROJECT_APPROVED'
  | 'PROJECT_REJECTED'
  | 'PROJECT_COMPLETED'
  | 'PROJECT_UPDATE';

export interface UserSettings {
  id: string;
  userId: string;
  emailNotifications: boolean;
  taskAssignedNotify: boolean;
  invitationNotify: boolean;
  deadlineReminderNotify: boolean;
  projectUpdateNotify: boolean;
  compactMode: boolean;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  studentId?: string | null;
  department?: string | null;
  year?: string | null;
  avatarUrl?: string | null;
  role: Role;
  createdAt: string;
  settings?: UserSettings;
}

export interface TaskComment {
  id: string;
  taskId: string;
  userId: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    fullName: string;
    avatarUrl?: string | null;
  };
}

export interface Task {
  id: string;
  taskCode?: string | null;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
  labels?: string | null;
  projectId: string;
  creatorId: string;
  assigneeId?: string | null;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  assignee?: User | null;
  creator?: User | null;
  comments?: TaskComment[];
}

export interface Milestone {
  id: string;
  projectId: string;
  name: string;
  description?: string | null;
  deadline: string;
  status: MilestoneStatus;
  progress: number;
  completionDate?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id: string;
  projectId: string;
  title: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  fileType: string;
  category: string;
  version: number;
  uploaderId: string;
  uploader?: {
    id: string;
    fullName: string;
    avatarUrl?: string | null;
  };
  createdAt: string;
}

export interface ProjectMembership {
  id: string;
  projectId: string;
  userId: string;
  role: ProjectRole;
  joinedAt: string;
  user: User;
}

export interface Team {
  id: string;
  name: string;
  projectId: string;
  createdAt: string;
}

export interface Project {
  id: string;
  projectCode: string;
  title: string;
  description: string;
  department: string;
  category: string;
  status: ProjectStatus;
  health: ProjectHealth;
  progress: number;
  startDate: string;
  endDate: string;
  technologies: string;
  objectives?: string | null;
  repoUrl?: string | null;
  demoUrl?: string | null;
  rejectionReason?: string | null;
  completedAt?: string | null;
  creatorId: string;
  creator?: User;
  createdAt: string;
  updatedAt: string;
  team?: Team;
  memberships?: ProjectMembership[];
  tasks?: Task[];
  milestones?: Milestone[];
  documents?: Document[];
  activities?: Activity[];
  showcase?: ShowcaseProject | null;
  userRole?: ProjectRole;
  currentUserRole?: ProjectRole;
  memberCount?: number;
  _count?: {
    tasks: number;
    milestones: number;
    documents: number;
    memberships?: number;
  };
}

export interface ShowcaseProject {
  id: string;
  projectId: string;
  project: Project;
  coverImage?: string | null;
  featured: boolean;
  approved: boolean;
  videoUrl?: string | null;
  highlights?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Invitation {
  id: string;
  projectId: string;
  inviterId: string;
  inviteeEmail: string;
  inviteeId?: string | null;
  role: ProjectRole;
  status: InvitationStatus;
  createdAt: string;
  project: {
    id: string;
    projectCode: string;
    title: string;
    description: string;
    department: string;
    category: string;
    status: ProjectStatus;
  };
  inviter: {
    id: string;
    fullName: string;
    email: string;
    avatarUrl?: string | null;
  };
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string | null;
  read: boolean;
  createdAt: string;
}

export interface Activity {
  id: string;
  projectId?: string | null;
  project?: {
    id: string;
    projectCode: string;
    title: string;
  } | null;
  userId: string;
  user: {
    id: string;
    fullName: string;
    email?: string;
    avatarUrl?: string | null;
    role?: string;
  };
  action: string;
  details: string;
  createdAt: string;
}
