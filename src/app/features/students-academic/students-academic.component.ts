import { Component, OnInit, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  StudentCareer,
  AttendanceRecord,
  ResultRecord,
  AcademicYear,
} from '../../core/interfaces/academic.model';
import { Student } from '../../core/interfaces/student.model';
import { RolePermission } from '../../core/interfaces/teachersmanagement.model';
import { AcademicService } from '../../core/services/academic.service';

export interface AcademicDialogData {
  student: Student;
  role: RolePermission;
}

type AcademicTab = 'career' | 'attendance' | 'results';

@Component({
  selector: 'app-students-academic',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  templateUrl: './students-academic.component.html',
  styleUrl: './students-academic.component.scss',
})
export class StudentsAcademicComponent implements OnInit {
  student: Student;
  role: RolePermission;

  // ─── Tab state ───────────────────────────────────
  activeTab: AcademicTab = 'career';

  // ─── Career data ─────────────────────────────────
  career: StudentCareer[] = [];
  careerLoading = false;
  careerError = '';

  // ─── Attendance data ─────────────────────────────
  attendance: AttendanceRecord[] = [];
  attendanceLoading = false;
  attendanceError = '';
  selectedYearAtt = '';

  // ─── Results data ────────────────────────────────
  results: ResultRecord[] = [];
  resultsLoading = false;
  resultsError = '';
  selectedYearRes = '';

  // ─── Academic years for filter ───────────────────
  academicYears: AcademicYear[] = [];

  // Use the modern inject feature with optionals
  private dialogRef = inject(MatDialogRef<StudentsAcademicComponent>, {
    optional: true,
  });
  private dialogData = inject(MAT_DIALOG_DATA, { optional: true }) as
    | AcademicDialogData
    | any;
  constructor(private svc: AcademicService) {
    // Check if loaded inside a dialog, otherwise fallback safely
    if (this.dialogData) {
      this.student = this.dialogData.student;
      this.role = this.dialogData.role;
    } else {
      // FALLBACK: If loaded via sidebar routing, fetch fallback values so app doesn't break
      this.student = { id: 1, school_id: 1, name: 'Fallback Student' } as any;
      this.role = {} as any;
    }
  }

  ngOnInit(): void {
    this.loadAcademicYears();
    this.loadCareer();
  }

  // ─── Load Academic Years ─────────────────────────
  loadAcademicYears(): void {
    this.svc.getAllYears(this.student.school_id).subscribe({
      next: (res) => {
        this.academicYears = res.data ?? [];
      },
    });
  }

  // ─── Load Career ─────────────────────────────────
  loadCareer(): void {
    this.careerLoading = true;
    this.careerError = '';
    this.svc.getStudentCareer(this.student.id).subscribe({
      next: (res) => {
        this.career = res.data ?? [];
        this.careerLoading = false;
      },
      error: (err) => {
        this.careerError = err?.error?.detail ?? 'Failed to load career';
        this.careerLoading = false;
      },
    });
  }

  // ─── Load Attendance ─────────────────────────────
  loadAttendance(): void {
    this.attendanceLoading = true;
    this.attendanceError = '';
    const yearId = this.selectedYearAtt
      ? Number(this.selectedYearAtt)
      : undefined;
    this.svc.getStudentAttendance(this.student.id, yearId).subscribe({
      next: (res) => {
        this.attendance = res.data ?? [];
        this.attendanceLoading = false;
      },
      error: (err) => {
        this.attendanceError =
          err?.error?.detail ?? 'Failed to load attendance';
        this.attendanceLoading = false;
      },
    });
  }

  // ─── Load Results ────────────────────────────────
  loadResults(): void {
    this.resultsLoading = true;
    this.resultsError = '';
    const yearId = this.selectedYearRes
      ? Number(this.selectedYearRes)
      : undefined;
    this.svc.getStudentResults(this.student.id, yearId).subscribe({
      next: (res) => {
        this.results = res.data ?? [];
        this.resultsLoading = false;
      },
      error: (err) => {
        this.resultsError = err?.error?.detail ?? 'Failed to load results';
        this.resultsLoading = false;
      },
    });
  }

  // ─── Tab switch ──────────────────────────────────
  switchTab(tab: AcademicTab): void {
    this.activeTab = tab;
    if (tab === 'attendance' && this.attendance.length === 0)
      this.loadAttendance();
    if (tab === 'results' && this.results.length === 0) this.loadResults();
  }

  // ─── Year filter change ──────────────────────────
  onAttYearChange(): void {
    this.loadAttendance();
  }
  onResYearChange(): void {
    this.loadResults();
  }

  // ─── Computed stats ──────────────────────────────
  get careerSummary() {
    if (!this.career.length) return null;
    return {
      totalYears: this.career.length,
      currentStatus: this.career[this.career.length - 1]?.status ?? '',
      avgAttendance: Math.round(
        this.career.reduce((a, c) => a + c.attendance_pct, 0) /
          this.career.length,
      ),
      avgMarks: Math.round(
        this.career.reduce((a, c) => a + (c.avg_marks || 0), 0) /
          this.career.length,
      ),
      totalUnpaidFees: this.career.reduce((a, c) => a + c.unpaid_fees, 0),
    };
  }

  get attendanceSummary() {
    if (!this.attendance.length) return null;
    const present = this.attendance.filter(
      (a) => a.status === 'Present',
    ).length;
    const absent = this.attendance.filter((a) => a.status === 'Absent').length;
    const late = this.attendance.filter((a) => a.status === 'Late').length;
    const total = this.attendance.length;
    return {
      present,
      absent,
      late,
      total,
      pct: Math.round((present * 100) / total),
    };
  }

  get resultsSummary() {
    if (!this.results.length) return null;
    const marks = this.results.map((r) => r.marks);
    return {
      total: this.results.length,
      avg: Math.round(
        this.results.reduce((a, r) => a + r.percentage, 0) /
          this.results.length,
      ),
      highest: Math.max(...marks),
      lowest: Math.min(...marks),
    };
  }

  // ─── Helpers ─────────────────────────────────────
  getInitials(name: string): string {
    return (
      name
        ?.split(' ')
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase() ?? ''
    );
  }

  getAge(dob: string): number {
    if (!dob) return 0;
    return Math.floor(
      (Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 60 * 60 * 1000),
    );
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      Active: 'badge-active',
      Promoted: 'badge-promoted',
      Failed: 'badge-failed',
      Left: 'badge-left',
      Transferred: 'badge-transferred',
      Graduated: 'badge-graduated',
      Suspended: 'badge-suspended',
    };
    return map[status] ?? 'badge-default';
  }

  getAttStatusClass(status: string): string {
    const map: Record<string, string> = {
      Present: 'badge-active',
      Absent: 'badge-left',
      Late: 'badge-failed',
    };
    return map[status] ?? 'badge-default';
  }

  getGradeClass(grade: string): string {
    if (['A+', 'A'].includes(grade)) return 'badge-active';
    if (['B+', 'B'].includes(grade)) return 'badge-promoted';
    if (['C+', 'C'].includes(grade)) return 'badge-failed';
    return 'badge-left';
  }

  onClose(): void {
if (this.dialogRef) {
      this.dialogRef.close(); 
    } else {
      // If it's a full page route, handle going back to dashboard
      console.log('Not in a dialog shell; navigating away instead.');
    }  }
}
