export type UserSummary = {
  id: string;
  fullName: string;
  email: string;
  organizationId: string;
  roles: string[];
};

export type AuthResponse = {
  accessToken: string;
  expiresAtUtc: string;
  user: UserSummary;
};

export type PagedResult<T> = {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

export type EmployeeStatus = 'active' | 'onLeave' | 'inactive';

export type Employee = {
  id: string;
  fullName: string;
  email: string;
  jobTitle: string;
  department: string | null;
  status: EmployeeStatus;
  createdAtUtc: string;
  updatedAtUtc: string;
};

export type ProjectStatus = 'planning' | 'active' | 'onHold' | 'completed' | 'cancelled';

export type Project = {
  id: string;
  name: string;
  code: string;
  description: string | null;
  startDate: string;
  dueDate: string;
  budget: number | null;
  status: ProjectStatus;
  createdAtUtc: string;
  updatedAtUtc: string;
};

export type DashboardSummary = {
  totalEmployees: number;
  activeEmployees: number;
  totalProjects: number;
  activeProjects: number;
  totalTasks: number;
  openTasks: number;
  completedTasks: number;
  recentProjects: Array<{
    id: string;
    name: string;
    code: string;
    status: string;
    dueDate: string;
  }>;
};

export type WorkTaskStatus = 'todo' | 'inProgress' | 'blocked' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type WorkTask = {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  description: string | null;
  assigneeEmployeeId: string | null;
  assigneeName: string | null;
  dueDate: string;
  priority: TaskPriority;
  status: WorkTaskStatus;
  createdAtUtc: string;
  updatedAtUtc: string;
};
