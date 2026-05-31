export enum Role {
  ADMIN = 'ADMIN',
  DEPARTMENT_MANAGER = 'DEPARTMENT_MANAGER',
  TEAM_LEADER = 'TEAM_LEADER',
  SENIOR_DEVELOPER = 'SENIOR_DEVELOPER',
  JUNIOR_DEVELOPER = 'JUNIOR_DEVELOPER',
}

export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  REVIEW = 'REVIEW',
  DONE = 'DONE',
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export enum ProjectStatus {
  PLANNING = 'PLANNING',
  ACTIVE = 'ACTIVE',
  ON_HOLD = 'ON_HOLD',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  avatar?: string;
  isActive: boolean;
  department?: { id: string; name: string };
  team?: { id: string; name: string };
  createdAt: string;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  manager?: { id: string; firstName: string; lastName: string };
  _count?: { members: number; teams: number };
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  department: { id: string; name: string };
  leader?: { id: string; firstName: string; lastName: string };
  _count?: { members: number; projects: number };
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  startDate?: string;
  endDate?: string;
  team: { id: string; name: string };
  creator: { id: string; firstName: string; lastName: string };
  _count?: { tasks: number };
  tasks?: Task[];
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  project: { id: string; name: string };
  assignee?: { id: string; firstName: string; lastName: string; avatar?: string };
  creator: { id: string; firstName: string; lastName: string };
  comments?: Comment[];
  attachments?: Attachment[];
  _count?: { comments: number; attachments: number };
  createdAt: string;
}

export interface Comment {
  id: string;
  content: string;
  author: { id: string; firstName: string; lastName: string; avatar?: string };
  createdAt: string;
}

export interface Attachment {
  id: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  uploader: { id: string; firstName: string; lastName: string };
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  type: string;
  link?: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  details?: string;
  user: { id: string; firstName: string; lastName: string; avatar?: string };
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface DashboardStats {
  totalProjects: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  activeTasks: number;
  completionRate: number;
}
