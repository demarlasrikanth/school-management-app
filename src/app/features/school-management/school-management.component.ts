import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SchoolService } from '../../core/services/school.service';
import { AccessService } from '../../core/services/access.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { School, SchoolDialogData, SchoolDialogResult, SchoolView } from '../../core/interfaces/school.model';
import { errMsg } from '../../core/utils/api.utils';
import { SchoolFormDialogComponent } from './school-form-dialog/school-form-dialog.component';

const PALETTE = ['#e6f0ff', '#f0e6ff', '#e6fdf5', '#fff4e6', '#ffe6ec', '#e6f9ff'];

@Component({
  selector: 'app-school-management',
  imports: [FormsModule, MatDialogModule, DecimalPipe],
  templateUrl: './school-management.component.html',
  styleUrl: './school-management.component.scss',
})
export class SchoolManagementComponent implements OnInit {
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);
  private svc = inject(SchoolService);
  private access = inject(AccessService);

  perms = this.access.forRoute('/schools');

  schools = signal<School[]>([]);
  loading = signal(false);
  loadError = signal('');

  searchQuery = signal('');
  statusFilter = signal<'all' | 'active' | 'inactive'>('all');
  stateFilter = signal('all');

  stateOptions = computed(() =>
    [...new Set(this.schools().map((s) => s.state).filter((x): x is string => !!x))].sort(),
  );

  filteredSchools = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const status = this.statusFilter();
    const state = this.stateFilter();
    return this.schools().filter(
      (s) =>
        (!q || [s.name, s.city, s.principal].some((f) => (f ?? '').toLowerCase().includes(q))) &&
        (status === 'all' || (status === 'active' ? s.is_active : !s.is_active)) &&
        (state === 'all' || s.state === state),
    );
  });

  statCards = computed(() => {
    const list = this.schools();
    const active = list.filter((s) => s.is_active).length;
    return [
      { label: 'Total schools', value: list.length, icon: 'ti-building', tone: 'primary' },
      { label: 'Active', value: active, icon: 'ti-check', tone: 'success' },
      { label: 'Inactive', value: list.length - active, icon: 'ti-ban', tone: 'warning' },
      { label: 'Cities', value: new Set(list.map((s) => s.city).filter(Boolean)).size, icon: 'ti-map-pin', tone: 'info' },
    ];
  });

  ngOnInit(): void {
    console.log(this.perms())
    this.loadSchools();
  }

  loadSchools(): void {
    this.loading.set(true);
    this.loadError.set('');
    this.svc.getAll().subscribe({
      next: (list) => {
        this.schools.set(list);
        this.loading.set(false);
      },
      error: (e) => {
        this.loadError.set(errMsg(e, 'Could not load schools. Check that the API is running.'));
        this.loading.set(false);
      },
    });
  }

  openSchoolModal(mode: SchoolView, record?: School): void {
    if (mode === 'add' && !this.perms().can_create) return;
    if (mode === 'edit' && !this.perms().can_edit) return;

    const data: SchoolDialogData = { mode, record, canEdit: this.perms().can_edit };

    this.dialog
      .open(SchoolFormDialogComponent, { width: '600px', maxWidth: '95vw', data })
      .afterClosed()
      .subscribe((res?: SchoolDialogResult) => {
        if (res === true) this.loadSchools();
        else if (res === 'edit' && record) this.openSchoolModal('edit', record);
      });
  }

  toggleActive(s: School): void {
    if (!this.perms().can_edit) return;
    const next = !s.is_active;
    this.svc.setActive(s, next).subscribe({
      next: () => {
        this.schools.update((l) => l.map((x) => (x.id === s.id ? { ...x, is_active: next } : x)));
        this.snack.open(next ? 'School activated' : 'School deactivated', 'OK', {
          duration: 3000,
          panelClass: 'snack-success',
        });
      },
      error: (e) =>
        this.snack.open(errMsg(e, 'Could not update status'), 'OK', {
          duration: 4000,
          panelClass: 'snack-error',
        }),
    });
  }

  deleteSchool(s: School): void {
    if (!this.perms().can_delete) return;

    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Delete school?',
          message: `Delete ${s.name}? This cannot be undone.`,
          confirmText: 'Delete',
          danger: true,
        },
      })
      .afterClosed()
      .subscribe((ok?: boolean) => {
        if (!ok) return;
        this.svc.delete(s.id).subscribe({
          next: () => {
            this.schools.update((l) => l.filter((x) => x.id !== s.id));
            this.snack.open('School deleted', 'OK', { duration: 3000, panelClass: 'snack-success' });
          },
          error: (e) =>
            this.snack.open(errMsg(e, 'Could not delete school'), 'OK', {
              duration: 4000,
              panelClass: 'snack-error',
            }),
        });
      });
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.statusFilter.set('all');
    this.stateFilter.set('all');
  }

  code(name: string): string {
    return (
      name.replace(/[^A-Za-z ]/g, '').split(/\s+/).filter(Boolean).slice(0, 2)
        .map((w) => w[0]).join('').toUpperCase() || '??'
    );
  }

  bg(id: number): string {
    return PALETTE[id % PALETTE.length];
  }
  location(s: School): string {
  return [s.city, s.state].filter(Boolean).join(', ') || '—';
}
}