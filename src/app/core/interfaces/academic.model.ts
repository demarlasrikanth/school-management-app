// ─── Academic Year ───────────────────────────────────
export interface AcademicYear {
  id         : number;
  school_id  : number;
  name       : string;
  start_date : string;
  end_date   : string;
  is_current : boolean;
  is_active  : boolean;
  created_at : string;
}

// ─── Student Enrollment ──────────────────────────────
export interface StudentEnrollment {
  id               : number;
  student_id       : number;
  student_name     : string;
  academic_year_id : number;
  academic_year    : string;
  class_id         : number;
  class_name       : string;
  branch_id        : number;
  branch_name      : string;
  school_id        : number;
  school_name      : string;
  roll_number      : string;
  start_date       : string;
  end_date         : string;
  status           : EnrollmentStatus;
  leaving_reason   : string;
  created_at       : string;
}

// ─── Student Career (with stats) ─────────────────────
export interface StudentCareer {
  enrollment_id  : number;
  academic_year  : string;
  class_name     : string;
  branch_name    : string;
  school_name    : string;
  roll_number    : string;
  start_date     : string;
  end_date       : string;
  status         : EnrollmentStatus;
  leaving_reason : string;
  // attendance
  total_days     : number;
  present_days   : number;
  absent_days    : number;
  late_days      : number;
  attendance_pct : number;
  // fees
  total_fees     : number;
  paid_fees      : number;
  unpaid_fees    : number;
  // results
  total_exams    : number;
  avg_marks      : number;
  highest_marks  : number;
  lowest_marks   : number;
}

// ─── Promote Request ─────────────────────────────────
export interface PromoteStudentsRequest {
  academic_year_id      : number;
  next_academic_year_id : number;
}

// ─── Mark Student Left ───────────────────────────────
export interface MarkStudentLeftRequest {
  student_id       : number;
  academic_year_id : number;
  reason          ?: string;
  left_date       ?: string;
}

// ─── Save Enrollment ─────────────────────────────────
export interface SaveEnrollment {
  id               : number;
  student_id      ?: number;
  academic_year_id?: number;
  class_id        ?: number;
  branch_id       ?: number;
  school_id       ?: number;
  roll_number     ?: string;
  start_date      ?: string;
  end_date        ?: string;
  status          ?: EnrollmentStatus;
  leaving_reason  ?: string;
}

// ─── Enrollment Status ───────────────────────────────
export type EnrollmentStatus =
  | 'Active'
  | 'Promoted'
  | 'Failed'
  | 'Left'
  | 'Transferred'
  | 'Graduated'
  | 'Suspended';

// ─── Attendance Record ───────────────────────────────
export interface AttendanceRecord {
  academic_year : string;
  class_name    : string;
  date          : string;
  status        : 'Present' | 'Absent' | 'Late';
  remarks       : string;
}

// ─── Result Record ────────────────────────────────────
export interface ResultRecord {
  academic_year : string;
  class_name    : string;
  subject       : string;
  exam_type     : string;
  exam_date     : string;
  marks         : number;
  max_marks     : number;
  percentage    : number;
  grade         : string;
  remarks       : string;
}

// ─── Promote Dialog Data ─────────────────────────────
export interface PromoteDialogData {
  academic_years : AcademicYear[];
  school_id      : number;
}

// ─── Enrollment Dialog Data ──────────────────────────
export interface EnrollmentDialogData {
  mode             : 'add' | 'edit' | 'view';
  enrollment      ?: StudentEnrollment;
  student_id       : number;
  student_name     : string;
  academic_years   : AcademicYear[];
  school_id        : number;
}
