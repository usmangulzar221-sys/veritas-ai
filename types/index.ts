export interface User {
  id: string;
  email: string;
  name?: string | null;
  trialEndsAt?: Date | null;
  subscriptionStatus: string;
  createdAt: Date;
}

export interface Workflow {
  id: string;
  userId: string;
  name: string;
  description?: string | null;
  nodes: any;
  edges: any;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkflowNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: {
    label: string;
    config?: any;
  };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
}

export interface WorkflowExecution {
  id: string;
  workflowId: string;
  status: string;
  logs: any;
  startedAt: Date;
  completedAt?: Date | null;
  error?: string | null;
}

export interface Subscription {
  id: string;
  userId: string;
  plan: string;
  status: string;
  startDate: Date;
  endDate?: Date | null;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
