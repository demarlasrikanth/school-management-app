import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatStepperModule } from '@angular/material/stepper';
import {
  AcademicYear,
  StudentEnrollment,
  PromoteStudentsRequest,
  MarkStudentLeftRequest,
} from '../../../core/interfaces/academic.model';
import { Student, RolePermission } from '../../../core/interfaces/student.model';
import { AcademicService } from '../../../core/services/academic.service';

export interface PromoteDialogData {
  mode            : 'promote_all' | 'promote_single' | 'mark_left';
  student        ?: Student;
  role            : RolePermission;
  school_id       : number;
}

type PromoteStep = 'select' | 'preview' | 'confirm' | 'done';

@Component({
  selector   : 'app-students-promote',
  standalone : true,
  imports    : [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatStepperModule,
  ],
  templateUrl: './students-promote.component.html',
  styleUrl   : './students-promote.component.scss',
})
export class StudentsPromoteComponent implements OnInit {

  mode     : PromoteDialogData['mode'];
  student ?: Student;
  role     : RolePermission;
  school_id: number;

  // ─── Step state ──────────────────────────────────
  step : PromoteStep = 'select';

  // ─── Academic years ──────────────────────────────
  academicYears   : AcademicYear[] = [];
  yearsLoading    = false;

  // ─── Enrollments to promote ──────────────────────
  enrollments     : StudentEnrollment[] = [];
  previewLoading  = false;
  previewError    = '';

  // ─── Form ────────────────────────────────────────
  form            !: FormGroup;

  // ─── Mark left form ──────────────────────────────
  leftForm        !: FormGroup;

  // ─── Promote result ──────────────────────────────
  promoting       = false;
  promoteError    = '';
  promoteSuccess  = '';

  constructor(
    private fb        : FormBuilder,
    private svc       : AcademicService,
    private dialogRef : MatDialogRef<StudentsPromoteComponent>,
    @Inject(MAT_DIALOG_DATA) public data: PromoteDialogData,
  ) {
    this.mode      = data.mode;
    this.student   = data.student;
    this.role      = data.role;
    this.school_id = data.school_id;
  }

  ngOnInit(): void {
    this.buildForms();
    this.loadYears();
  }

  buildForms(): void {
    this.form = this.fb.group({
      from_year_id: ['', Validators.required],
      to_year_id  : ['', Validators.required],
    });

    this.leftForm = this.fb.group({
      academic_year_id: ['', Validators.required],
      reason          : [''],
      left_date       : [new Date().toISOString().split('T')[0]],
    });
  }

  loadYears(): void {
    this.yearsLoading = true;
    this.svc.getAllYears(this.school_id).subscribe({
      next : (res) => { this.academicYears = res.data ?? []; this.yearsLoading = false; },
      error: ()    => { this.yearsLoading = false; },
    });
  }

  // ─── Preview enrollments that will be promoted ───
  loadPreview(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.previewLoading = true;
    this.previewError   = '';

    const filters: any = {
      academic_year_id : this.form.value.from_year_id,
      school_id        : this.school_id,
      status           : 'Active',
    };

    if (this.mode === 'promote_single' && this.student) {
      filters.student_id = this.student.id;
    }

    this.svc.getAllEnrollments(filters).subscribe({
      next : (res) => {
        this.enrollments   = res.data ?? [];
        this.previewLoading = false;
        this.step          = 'preview';
      },
      error: (err) => {
        this.previewError  = err?.error?.detail ?? 'Failed to load students';
        this.previewLoading = false;
      },
    });
  }

  // ─── Confirm promote ─────────────────────────────
  confirmPromote(): void {
    this.promoting     = true;
    this.promoteError  = '';

    const payload: PromoteStudentsRequest = {
      academic_year_id      : Number(this.form.value.from_year_id),
      next_academic_year_id : Number(this.form.value.to_year_id),
    };

    this.svc.promoteStudents(payload).subscribe({
      next : (res) => {
        this.promoting      = false;
        this.promoteSuccess = res.message ?? 'Students promoted successfully';
        this.step           = 'done';
      },
      error: (err) => {
        this.promoteError = err?.error?.detail ?? 'Promotion failed';
        this.promoting    = false;
      },
    });
  }

  // ─── Mark student left ───────────────────────────
  confirmMarkLeft(): void {
    if (this.leftForm.invalid || !this.student) { this.leftForm.markAllAsTouched(); return; }
    this.promoting    = true;
    this.promoteError = '';

    const payload: MarkStudentLeftRequest = {
      student_id       : this.student.id,
      academic_year_id : Number(this.leftForm.value.academic_year_id),
      reason           : this.leftForm.value.reason || undefined,
      left_date        : this.leftForm.value.left_date || undefined,
    };

    this.svc.markStudentLeft(payload).subscribe({
      next : (res) => {
        this.promoting      = false;
        this.promoteSuccess = res.message ?? 'Student marked as left';
        this.step           = 'done';
      },
      error: (err) => {
        this.promoteError = err?.error?.detail ?? 'Failed to mark as left';
        this.promoting    = false;
      },
    });
  }

  // ─── Getters ─────────────────────────────────────
  get fromYearName(): string {
    return this.academicYears.find(y => y.id === Number(this.form.value.from_year_id))?.name ?? '';
  }

  get toYearName(): string {
    return this.academicYears.find(y => y.id === Number(this.form.value.to_year_id))?.name ?? '';
  }

  get dialogTitle(): string {
    if (this.mode === 'promote_all')    return 'Promote all students';
    if (this.mode === 'promote_single') return `Promote — ${this.student?.name ?? ''}`;
    return `Mark as left — ${this.student?.name ?? ''}`;
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      Active     : 'badge-active',
      Promoted   : 'badge-promoted',
      Failed     : 'badge-failed',
      Left       : 'badge-left',
      Graduated  : 'badge-graduated',
    };
    return map[status] ?? 'badge-default';
  }

  getInitials(name: string): string {
    return name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() ?? '';
  }

  onClose(): void { this.dialogRef.close(this.step === 'done' ? { action: 'saved' } : null); }
  goBack()  : void { this.step = 'select'; }
}
