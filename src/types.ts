export type Role = 'Admin' | 'Accounts' | 'SiteInspector' | 'TechnicalTeam' | 'FactoryTeam';

export interface User {
  id: string;
  name: string;
  role: Role;
  avatar?: string;
}

export type WorkflowStatus = 'Pending' | 'In Progress' | 'Completed' | 'Not Started';

export interface Category {
  id: string;
  name: string;
  quantity: number;
  delivered: number;
  pending: number;
  productionStatus?: WorkflowStatus;
}

export interface WorkflowStep {
  status: WorkflowStatus;
  timestamp?: string;
  updatedBy?: string;
  data?: any;
}

export interface Workflow {
  advance: WorkflowStep;
  inspection: WorkflowStep;
  signOff: WorkflowStep;
  production: WorkflowStep;
  dispatch: WorkflowStep;
}

export interface Lot {
  id: string;
  projectId: string;
  name: string;
  totalQuantity: number;
  status: WorkflowStatus;
  progress: number;
  categories: Category[];
  workflow: Workflow;
}

export interface Project {
  id: string;
  name: string;
  client: string;
  totalQuantity: number;
  status: WorkflowStatus;
  progress: number;
  lots: Lot[];
  createdAt: string;
}

export interface Log {
  id: string;
  userId: string;
  userName: string;
  userRole: Role;
  action: string;
  timestamp: string;
  details?: string;
}
