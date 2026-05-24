// ─── Student Interface ───────────────────────────────
export interface Student {
  id            : number;
  class_id      : number;
  class_name    : string;
  branch_id     : number;
  branch_name   : string;
  school_id     : number;
  school_name   : string;
  name          : string;
  dob           : string;
  gender        : string;
  address       : string;
  phone         : string;
  enrolled_date : string;
  is_active     : boolean;
  created_at    : string;
}

// ─── Save Student (Create / Update) ─────────────────
export interface SaveStudent {
  id            : number;        // 0 = create, >0 = update
  class_id     ?: number;
  name         ?: string;
  dob          ?: string;
  gender       ?: string;
  address      ?: string;
  phone        ?: string;
  enrolled_date?: string;
  is_active    ?: boolean;
}

// ─── Filter ──────────────────────────────────────────
export interface StudentFilter {
  id        ?: number;
  class_id  ?: number;
  branch_id ?: number;
  school_id ?: number;
  name      ?: string;
  gender    ?: string;
  phone     ?: string;
  is_active ?: boolean;
}

// ─── Enrollment / Career ─────────────────────────────
export interface StudentEnrollment {
  enrollment_id   : number;
  academic_year   : string;
  class_name      : string;
  branch_name     : string;
  school_name     : string;
  roll_number     : string;
  start_date      : string;
  end_date        : string;
  status          : string;
  leaving_reason  : string;
  total_days      : number;
  present_days    : number;
  absent_days     : number;
  late_days       : number;
  attendance_pct  : number;
  total_fees      : number;
  paid_fees       : number;
  unpaid_fees     : number;
  total_exams     : number;
  avg_marks       : number;
  highest_marks   : number;
  lowest_marks    : number;
}

// ─── API Response ─────────────────────────────────────
export interface ApiResponse<T> {
  status  : number;
  success : boolean;
  message : string;
  total  ?: number;
  data    : T;
}

// ─── View Types ───────────────────────────────────────
export type StudentView = 'view' | 'add' | 'edit' | 'career';

// ─── Role Permissions ─────────────────────────────────
export interface RolePermission {
  can_view    : boolean;
  can_create  : boolean;
  can_edit    : boolean;
  can_delete  : boolean;
  can_salary  : boolean;
  self_only   : boolean;
}

export const ROLE_PERMISSIONS: Record<string, RolePermission> = {
  super_admin : { can_view: true,  can_create: true,  can_edit: true,  can_delete: true,  can_salary: true,  self_only: false },
  school_admin: { can_view: true,  can_create: true,  can_edit: true,  can_delete: true,  can_salary: true,  self_only: false },
  branch_admin: { can_view: true,  can_create: true,  can_edit: true,  can_delete: false, can_salary: false, self_only: false },
  teacher     : { can_view: true,  can_create: false, can_edit: false, can_delete: false, can_salary: false, self_only: false },
  accountant  : { can_view: true,  can_create: false, can_edit: false, can_delete: false, can_salary: false, self_only: false },
  parent      : { can_view: true,  can_create: false, can_edit: false, can_delete: false, can_salary: false, self_only: true  },
};
