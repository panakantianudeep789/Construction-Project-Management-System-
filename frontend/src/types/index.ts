export interface User {
  id: number;
  username: string;
  email: string;
  role: 'Admin' | 'Project Manager' | 'Employee';
}

export interface Employee {
  id: string;
  userId?: number | null;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: 'Engineer' | 'Site Supervisor' | 'Contractor' | 'Worker';
  projectId?: string | null;
  joiningDate: string;
  project?: { id: string; name: string } | null;
  tasks?: Task[];
}

export interface Site {
  id: number;
  name: string;
  address: string;
  gpsLocation: string; // "lat, lng"
  supervisorId?: string | null;
  contactNumber: string;
  projectId: string;
  status: 'Active' | 'Maintenance' | 'Suspended';
  project?: { id: string; name: string; progress: number; status: string };
  supervisor?: { id: string; fullName: string; phoneNumber: string; role: string };
}

export interface ProgressUpdate {
  id: number;
  projectId: string;
  foundationPct: number;
  structuralPct: number;
  electricalPct: number;
  plumbingPct: number;
  finishingPct: number;
  updatedBy: number;
  createdAt: string;
  author?: { id: number; username: string };
}

export interface Task {
  id: string;
  name: string;
  description?: string;
  employeeId?: string | null;
  projectId: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  deadline: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  project?: { id: string; name: string };
  assignee?: { id: string; fullName: string; email: string };
}

export interface Project {
  id: string;
  name: string;
  clientName: string;
  budget: number;
  startDate: string;
  endDate: string;
  location: string;
  description: string;
  status: 'Planning' | 'Foundation' | 'Structural Work' | 'Electrical' | 'Plumbing' | 'Finishing' | 'Completed';
  progress: number;
  sites?: Site[];
  employees?: Employee[];
  tasks?: Task[];
  progressLogs?: ProgressUpdate[];
  createdAt?: string;
}

export interface Notification {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: 'Deadline' | 'Task' | 'Project' | 'System';
  isRead: boolean;
  createdAt: string;
}

export interface AIRecommendation {
  id: string;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  advice: string;
}

export interface AIAnalytics {
  projectId: string;
  projectName: string;
  progress: number;
  elapsedPct: number;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  criticalTasks: number;
  overdueTasksCount: number;
  riskScore: number;
  riskLevel: 'CRITICAL' | 'ELEVATED' | 'STABLE';
  dailyVelocity: number;
  scheduledEndDate: string;
  predictedEndDate: string;
  delayDays: number;
  recommendations: AIRecommendation[];
  aiSummary: string;
}
