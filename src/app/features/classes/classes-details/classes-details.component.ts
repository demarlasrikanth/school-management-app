import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  Class, SaveClass,
  ClassView, RolePermission,
  Branch,
} from '../../../core/interfaces/class.model';
import { ClassService } from '../../../core/services/classes.service';

export interface ClassDialogData {
  mode      : ClassView;
  cls      ?: Class;
  role      : RolePermission;
  school_id : number;
}

@Component({
  selector   : 'app-classes-details',
  standalone : true,
  imports    : [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './classes-details.component.html',
  styleUrl   : './classes-details.component.scss',
})
export class ClassesDetailsComponent implements OnInit {

  mode      : ClassView;
  cls      ?: Class;
  role      : RolePermission;
  school_id : number;

  // ─── Form ────────────────────────────────────────
  form      !: FormGroup;
  saving      = false;
  saveError   = '';

  // ─── Branches dropdown ───────────────────────────
  branches       : Branch[] = [];
  branchesLoading = false;

  // ─── View tabs ───────────────────────────────────
  activeTab = 'details';

  constructor(
    private fb        : FormBuilder,
    private svc       : ClassService,
    private dialogRef : MatDialogRef<ClassesDetailsComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ClassDialogData,
  ) {
    this.mode      = data.mode;
    this.cls       = data.cls;
    this.role      = data.role;
    this.school_id = data.school_id;
  }

  ngOnInit(): void {
    this.buildForm();
    this.loadBranches();
  }

  // ─── Build form ──────────────────────────────────
  buildForm(): void {
    const c = this.cls;
    this.form = this.fb.group({
      id        : [c?.id       ?? 0],
      branch_id : [c?.branch_id ?? null, Validators.required],
      name      : [c?.name      ?? '', [Validators.required, Validators.minLength(2)]],
      room      : [c?.room      ?? ''],
      schedule  : [c?.schedule  ?? ''],
      is_active : [c?.is_active ?? true],
    });
    if (this.mode === 'view') this.form.disable();
  }

  // ─── Load branches ────────────────────────────────
  loadBranches(): void {
    this.branchesLoading = true;
    this.svc.getBranches(this.school_id).subscribe({
      next : (res) => { this.branches = res.data ?? []; this.branchesLoading = false; },
      error: ()    => { this.branchesLoading = false; },
    });
  }

  // ─── Save ────────────────────────────────────────
  onSave(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving    = true;
    this.saveError = '';
    const payload: SaveClass = this.form.value;
    this.svc.save(payload).subscribe({
      next : (res) => {
        this.saving = false;
        this.dialogRef.close({ action: 'saved', cls: res.data });
      },
      error: (err) => {
        this.saveError = err?.error?.detail ?? 'Failed to save class';
        this.saving    = false;
      },
    });
  }

  // ─── Switch to edit ───────────────────────────────
  switchToEdit(): void {
    this.dialogRef.close({ action: 'edit', cls: this.cls });
  }

  onClose(): void { this.dialogRef.close(null); }

  // ─── Helpers ─────────────────────────────────────
  get isView() : boolean { return this.mode === 'view'; }
  get isAdd()  : boolean { return this.mode === 'add';  }
  get isEdit() : boolean { return this.mode === 'edit'; }

  get dialogTitle(): string {
    return this.isAdd ? 'Add new class' : this.isEdit ? 'Edit class' : 'Class details';
  }

  get selectedBranchName(): string {
    return this.branches.find(b => b.id === this.form.value.branch_id)?.name ?? '—';
  }

  hasError(field: string, error: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.hasError(error) && ctrl?.touched);
  }
}