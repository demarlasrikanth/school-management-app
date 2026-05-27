// ─── Class Interface ─────────────────────────────────
export interface Class {
  id          : number;
  branch_id   : number;
  branch_name : string;
  school_id   : number;
  school_name : string;
  name        : string;
  room        : string;
  schedule    : string;
  is_active   : boolean;
  created_at  : string;
}

// ─── Class Detail (with stats) ───────────────────────
export interface ClassDetail extends Class {
  teacher_name    : string;
  teacher_subject : string;
  total_students  : number;
  active_students : number;
  avg_attendance  : number;
  pending_fees    : number;
}

// ─── Save Class ──────────────────────────────────────
export interface SaveClass {
  id        : number;
  branch_id?: number;
  name     ?: string;
  room     ?: string;
  schedule ?: string;
  is_active?: boolean;
}

// ─── Class Filter ────────────────────────────────────
export interface ClassFilter {
  id        ?: number;
  branch_id ?: number;
  school_id ?: number;
  name      ?: string;
  room      ?: string;
  is_active ?: boolean;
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
export type ClassView = 'view' | 'add' | 'edit';

// ─── Role Permissions ─────────────────────────────────
export interface RolePermission {
  can_view   : boolean;
  can_create : boolean;
  can_edit   : boolean;
  can_delete : boolean;
}

export const ROLE_PERMISSIONS: Record<string, RolePermission> = {
  super_admin : { can_view: true, can_create: true,  can_edit: true,  can_delete: true  },
  school_admin: { can_view: true, can_create: true,  can_edit: true,  can_delete: false },
  branch_admin: { can_view: true, can_create: true,  can_edit: true,  can_delete: false },
  teacher     : { can_view: true, can_create: false, can_edit: false, can_delete: false },
  accountant  : { can_view: true, can_create: false, can_edit: false, can_delete: false },
  parent      : { can_view: true, can_create: false, can_edit: false, can_delete: false },
};

// ─── Branch (for dropdown) ────────────────────────────
export interface Branch {
  id        : number;
  school_id : number;
  name      : string;
  is_active : boolean;
}