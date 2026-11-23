import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SchoolDetail, SchoolDialogData } from '../../../core/interfaces/school.model';
import { SchoolService } from '../../../core/services/school.service';
import { errMsg } from '../../../core/utils/api.utils';



// true = saved (reload list), 'edit' = switch from view to edit, false = dismissed
export type SchoolDialogResult = boolean | 'edit';

@Component({
  selector: 'app-school-form-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, DatePipe, DecimalPipe],
  templateUrl: './school-form-dialog.component.html',
  styleUrl: './school-form-dialog.component.scss',
})
export class SchoolFormDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private ref = inject(MatDialogRef<SchoolFormDialogComponent, SchoolDialogResult>);
  private svc = inject(SchoolService);
  private snack = inject(MatSnackBar);
  data = inject<SchoolDialogData>(MAT_DIALOG_DATA);

  saving = signal(false);
  errorMsg = signal('');
  stats = signal<SchoolDetail | null>(null); // view mode only, best-effort

  readonly isView = this.data.mode === 'view';
  readonly title = this.data.mode === 'add' ? 'Add school' : 'Edit school';

  form = this.fb.nonNullable.group({
    name: [this.data.record?.name ?? '', [Validators.required, Validators.maxLength(150)]],
    address: [this.data.record?.address ?? ''],
    city: [this.data.record?.city ?? ''],
    state: [this.data.record?.state ?? ''],
    phone: [this.data.record?.phone ?? '', [Validators.pattern(/^[0-9+\-\s]{7,15}$/)]],
    email: [this.data.record?.email ?? '', [Validators.email]],
    principal: [this.data.record?.principal ?? ''],
    established: [this.data.record?.established ?? ''],
    is_active: [this.data.record?.is_active ?? true],
  });

  ngOnInit(): void {
    if (this.isView && this.data.record) {
      this.svc.getById(this.data.record.id).subscribe({
        next: (d) => this.stats.set(d),
        error: () => {}, // tiles keep showing "—"
      });
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.errorMsg.set('');

    const v = this.form.getRawValue();
    const orNull = (x: string) => (x.trim() ? x.trim() : null);

    this.svc
      .save({
        id: this.data.record?.id ?? 0,
        name: v.name.trim(),
        address: orNull(v.address),
        city: orNull(v.city),
        state: orNull(v.state),
        phone: orNull(v.phone),
        email: orNull(v.email),
        principal: orNull(v.principal),
        established: orNull(v.established),
        is_active: v.is_active,
      })
      .subscribe({
        next: () => {
          this.snack.open(this.data.mode === 'add' ? 'School added' : 'School updated', 'OK', {
            duration: 3000,
            panelClass: 'snack-success',
          });
          this.ref.close(true);
        },
        error: (e) => {
          this.saving.set(false);
          this.errorMsg.set(errMsg(e));
        },
      });
  }

  invalid(name: string): boolean {
    const c = this.form.get(name);
    return !!c && c.invalid && (c.dirty || c.touched);
  }

  code(name: string): string {
    return (
      name.replace(/[^A-Za-z ]/g, '').split(/\s+/).filter(Boolean).slice(0, 2)
        .map((w) => w[0]).join('').toUpperCase() || '??'
    );
  }

  edit(): void {
    this.ref.close('edit');
  }

  close(): void {
    this.ref.close(false);
  }
  location(s: { city: string | null; state: string | null }): string {
  return [s.city, s.state].filter(Boolean).join(', ') || '—';
}
}