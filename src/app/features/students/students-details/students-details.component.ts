import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  Student, SaveStudent,
  StudentEnrollment,
  RolePermission, StudentView,
} from '../../../core/interfaces/student.model';
import { StudentService } from '../../../core/services/student.service';

export interface StudentDialogData {
  mode    : StudentView;
  student?: Student;
  role    : RolePermission;
}

@Component({
  selector   : 'app-students-details',
  standalone : true,
  imports    : [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatTabsModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './students-details.component.html',
  styleUrl   : './students-details.component.scss',
})
export class StudentsDetailsComponent implements OnInit {

  mode    : StudentView;
  student?: Student;
  role    : RolePermission;

  // ─── Form ────────────────────────────────────────
  form        !: FormGroup;
  saving       = false;
  saveError    = '';

  // ─── Career ──────────────────────────────────────
  career       : StudentEnrollment[] = [];
  careerLoading= false;
  careerError  = '';

  // ─── Active tab for view mode ────────────────────
  activeTab = 'profile';

  constructor(
    private fb         : FormBuilder,
    private svc        : StudentService,
    private dialogRef  : MatDialogRef<StudentsDetailsComponent>,
    @Inject(MAT_DIALOG_DATA) public data: StudentDialogData,
  ) {
    this.mode    = data.mode;
    this.student = data.student;
    this.role    = data.role;
  }

  ngOnInit(): void {
    this.buildForm();
    if (this.mode === 'career' && this.student) {
      this.loadCareer();
    }
  }

  // ─── Build reactive form ─────────────────────────
  buildForm(): void {
    const s = this.student;
    this.form = this.fb.group({
      id           : [s?.id ?? 0],
      name         : [s?.name         ?? '', [Validators.required, Validators.minLength(2)]],
      dob          : [s?.dob          ?? '', Validators.required],
      gender       : [s?.gender       ?? '', Validators.required],
      phone        : [s?.phone        ?? ''],
      address      : [s?.address      ?? ''],
      class_id     : [s?.class_id     ?? null, Validators.required],
      enrolled_date: [s?.enrolled_date ?? ''],
      is_active    : [s?.is_active    ?? true],
    });

    if (this.mode === 'view') this.form.disable();
  }

  // ─── Load career ─────────────────────────────────
  loadCareer(): void {
    if (!this.student) return;
    this.careerLoading = true;
    this.careerError   = '';
    this.svc.getCareer(this.student.id).subscribe({
      next : (res) => {
        this.career        = res.data ?? [];
        this.careerLoading = false;
      },
      error: (err) => {
        this.careerError   = err?.error?.detail ?? 'Failed to load career';
        this.careerLoading = false;
      },
    });
  }

  // ─── Save ────────────────────────────────────────
  onSave(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving    = true;
    this.saveError = '';

    const payload: SaveStudent = this.form.value;

    this.svc.save(payload).subscribe({
      next : (res) => {
        this.saving = false;
        this.dialogRef.close({ action: 'saved', student: res.data });
      },
      error: (err) => {
        this.saveError = err?.error?.detail ?? 'Failed to save student';
        this.saving    = false;
      },
    });
  }

  // ─── Switch to edit mode from view ───────────────
  switchToEdit(): void {
    this.dialogRef.close({ action: 'edit', student: this.student });
  }

  // ─── Switch to career from view ──────────────────
  switchToCareer(): void {
    this.dialogRef.close({ action: 'career', student: this.student });
  }

  // ─── Close ───────────────────────────────────────
  onClose(): void {
    this.dialogRef.close(null);
  }

  // ─── Helpers ─────────────────────────────────────
  getInitials(name: string): string {
    return name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() ?? '';
  }

  getAge(dob: string): number {
    if (!dob) return 0;
    return Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 60 * 60 * 1000));
  }

  get isEdit()  : boolean { return this.mode === 'edit';   }
  get isAdd()   : boolean { return this.mode === 'add';    }
  get isView()  : boolean { return this.mode === 'view';   }
  get isCareer(): boolean { return this.mode === 'career'; }

  get dialogTitle(): string {
    const titles: Record<StudentView, string> = {
      view  : 'Student profile',
      add   : 'Add new student',
      edit  : 'Edit student',
      career: 'Career history',
    };
    return titles[this.mode];
  }

  getStatusBadge(status: string): string {
    const map: Record<string, string> = {
      Active     : 'badge-active',
      Promoted   : 'badge-promoted',
      Failed     : 'badge-failed',
      Left       : 'badge-left',
      Transferred: 'badge-transferred',
      Graduated  : 'badge-graduated',
    };
    return map[status] ?? 'badge-default';
  }

  hasError(field: string, error: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.hasError(error) && ctrl?.touched);
  }
}
