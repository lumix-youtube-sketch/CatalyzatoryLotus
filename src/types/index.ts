export type TaskStatus = "todo" | "done" | "overdue";
export type Priority = "low" | "medium" | "high" | "urgent";
export type AIPersonality = "levi" | "alfred" | "woody";
export type AITone = "soft" | "medium" | "hard";
export type UserGender = "male" | "female" | "other";
export type GroupRole = "teacher" | "student" | "parent";
export type AssignmentStatus = "pending" | "done" | "approved" | "rejected";

export interface Task {
  id: string;
  title: string;
  description?: string;
  categoryId?: string;
  status: TaskStatus;
  priority?: Priority;
  deadline?: string;
  createdAt: string;
  completedAt?: string;
  order: number;
  groupId?: string; // для групповых задач
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface Habit {
  id: string;
  title: string;
  frequency: "daily" | "weekly";
  targetPerWeek: number;
  createdAt: string;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string;
  done: boolean;
}

export interface GraphEntry {
  id: string;
  title: string;
  content: string;
  x: number;
  y: number;
  categoryId?: string;
}

export interface GraphEdge {
  id: string;
  fromId: string;
  toId: string;
}

export interface AIMessage {
  id: string;
  role: "ai" | "user";
  content: string;
  createdAt: string;
}

export interface DailyStats {
  date: string;
  totalTasks: number;
  completedTasks: number;
}

export interface UserSettings {
  aiPersonality: AIPersonality;
  aiTone: AITone;
  notifications: boolean;
  apiKey: string;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  inviteCode: string;
  createdBy: string;
  createdAt: string;
}

export interface GroupMember {
  id: string;
  groupId: string;
  userId: string;
  role: GroupRole;
  createdAt: string;
}

export interface GroupWithRole extends Group {
  role: GroupRole;
}

export interface TaskAssignment {
  id: string;
  taskId: string;
  studentId: string;
  assignedBy: string;
  status: AssignmentStatus;
  approvedBy?: string;
  approvedAt?: string;
  grade?: number; // 1-5 оценка учителя
  gradeComment?: string; // комментарий к оценке
  createdAt: string;
}
