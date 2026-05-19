export interface Teacher {
  id         : number;
  branch_id  : number;
  branch_name: string;
  school_id  : number;
  school_name: string;
  name       : string;
  email      : string;
  phone      : string;
  subject    : string;
  hired_date : string;
  salary     : number;
  gender     : string;
  is_active  : boolean;
  created_at : string;
}

export interface SaveTeacher {
  id         : number;
  branch_id ?: number;
  name      ?: string;
  email     ?: string;
  phone     ?: string;
  subject   ?: string;
  hired_date?: string;
  salary    ?: number;
  gender    ?: string;
  is_active ?: boolean;
}

export interface TeacherFilter {
  id        ?: number;
  branch_id ?: number;
  school_id ?: number;
  name      ?: string;
  email     ?: string;
  phone     ?: string;
  subject   ?: string;
  is_active ?: boolean;
}

export interface TeacherCareer {
  assignment_id : number;
  academic_year : string;
  class_name    : string;
  branch_name   : string;
  school_name   : string;
  subject       : string;
  start_date    : string;
  end_date      : string;
  status        : string;
  leaving_reason: string;
  total_students: number;
  total_classes : number;
  avg_attendance: number;
}

export interface ApiResponse<T> {
  status : number;
  success: boolean;
  message: string;
  total ?: number;
  data   : T;
}

export type TeacherView = 'view' | 'add' | 'edit'|'career'

export interface RolePermission {
  can_view  : boolean;
  can_create: boolean;
  can_edit  : boolean;
  can_delete: boolean;
  can_salary: boolean;
  self_only : boolean;
}

export const ROLE_PERMISSIONS: Record<string, RolePermission> = {
  super_admin : { can_view: true,  can_create: true,  can_edit: true,  can_delete: true,  can_salary: true,  self_only: false },
  school_admin: { can_view: true,  can_create: true,  can_edit: true,  can_delete: false, can_salary: true,  self_only: false },
  branch_admin: { can_view: true,  can_create: true,  can_edit: true,  can_delete: false, can_salary: false, self_only: false },
  teacher     : { can_view: true,  can_create: false, can_edit: false, can_delete: false, can_salary: true,  self_only: true  },
  accountant  : { can_view: true,  can_create: false, can_edit: false, can_delete: false, can_salary: true,  self_only: false },
  parent      : { can_view: false, can_create: false, can_edit: false, can_delete: false, can_salary: false, self_only: false },
};