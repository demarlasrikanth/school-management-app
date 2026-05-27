// ─── Timetable Entry ─────────────────────────────────
export interface TimetableEntry {
  id         : number;
  class_id   : number;
  class_name : string;
  teacher_id : number;
  teacher_name: string;
  branch_name : string;
  school_name : string;
  subject    : string;
  day        : Day;
  start_time : string;
  end_time   : string;
  created_at : string;
}

// ─── Save Timetable ───────────────────────────────────
export interface SaveTimetable {
  id        : number;
  class_id ?: number;
  teacher_id?: number;
  subject  ?: string;
  day      ?: Day;
  start_time?: string;
  end_time ?: string;
}

// ─── Timetable Filter ─────────────────────────────────
export interface TimetableFilter {
  class_id  ?: number;
  teacher_id?: number;
  branch_id ?: number;
  school_id ?: number;
  subject   ?: string;
  day       ?: Day;
}

// ─── Teacher for dropdown ─────────────────────────────
export interface TeacherOption {
  id      : number;
  name    : string;
  subject : string;
}

// ─── Days ─────────────────────────────────────────────
export type Day = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';

export const DAYS: Day[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const DAY_LABELS: Record<Day, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
};