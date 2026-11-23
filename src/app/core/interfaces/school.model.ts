// ─── School (matches GET /schools) ───────────────────
export interface School {
  id: number;
  name: string;
  address: string | null;
  city: string | null;
  state: string | null;
  phone: string | null;
  email: string | null;
  principal: string | null;
  established: string | null; // 'YYYY-MM-DD'
  is_active: boolean;
  created_at: string;
}

// ─── School Detail (GET /schools/{id}) ───────────────
// Stats are optional: the list API doesn't return them, and the dialog shows "—" when missing
export interface SchoolDetail extends School {
  total_branches?: number;
  total_classes?: number;
  total_teachers?: number;
  total_students?: number;
  active_students?: number;
}

// ─── Save School ─────────────────────────────────────
export interface SaveSchool {
  id: number; // 0 = create
  name?: string;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  phone?: string | null;
  email?: string | null;
  principal?: string | null;
  established?: string | null;
  is_active?: boolean;
}

// ─── School Filter (GET /schools query params) ───────
export interface SchoolFilter {
  id?: number;
  name?: string;
  city?: string;
  state?: string;
  phone?: string;
  email?: string;
  principal?: string;
  is_active?: boolean;
}

// ─── Dialog mode ─────────────────────────────────────
export type SchoolView = 'view' | 'add' | 'edit';

export interface SchoolDialogData {
  mode: SchoolView;
  record?: School;
  canEdit?: boolean; // shows "Edit school" in view mode
}

export type SchoolDialogResult = boolean | 'edit';