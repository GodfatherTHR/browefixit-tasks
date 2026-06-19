// =====================================================================
// DATABASE TYPES — mirrors database-schema.sql
// =====================================================================

export type UserRole = "admin" | "manager" | "member";
export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type ActivityAction =
  | "created"
  | "updated"
  | "moved"
  | "assigned"
  | "commented"
  | "completed"
  | "deleted";

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: string;
  name: string;
  description: string | null;
  color: string;
  icon: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface DepartmentMember {
  id: string;
  department_id: string;
  user_id: string;
  role: UserRole;
  joined_at: string;
  // joined via FK when fetched with select
  profiles?: Profile;
  departments?: Department;
}

export interface Board {
  id: string;
  name: string;
  description: string | null;
  department_id: string;
  is_archived: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ListColumn {
  id: string;
  board_id: string;
  name: string;
  position: number;
  color: string | null;
  is_done_list: boolean;
  created_at: string;
}

export interface Task {
  id: string;
  list_id: string;
  title: string;
  description: string | null;
  position: number;
  priority: TaskPriority;
  due_date: string | null;
  assigned_to: string | null;
  created_by: string | null;
  is_completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  // joined relations
  assigned_profile?: Profile | null;
  labels?: Label[];
  comments?: Comment[];
  checklist_items?: ChecklistItem[];
}

export interface Label {
  id: string;
  board_id: string;
  name: string;
  color: string;
}

export interface Comment {
  id: string;
  task_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  profiles?: Profile;
}

export interface Attachment {
  id: string;
  task_id: string;
  file_name: string;
  file_url: string;
  file_size: number | null;
  file_type: string | null;
  uploaded_by: string | null;
  uploaded_at: string;
}

export interface ChecklistItem {
  id: string;
  task_id: string;
  content: string;
  is_completed: boolean;
  position: number;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  task_id: string | null;
  user_id: string | null;
  action: ActivityAction;
  details: Record<string, unknown> | null;
  created_at: string;
  profiles?: Profile;
}

// View: v_department_progress
export interface DepartmentProgress {
  department_id: string;
  department_name: string;
  department_color: string;
  total_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
  overdue_tasks: number;
  progress_percentage: number;
}
