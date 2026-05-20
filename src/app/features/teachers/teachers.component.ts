import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import {
  RolePermission,
  TeacherView,
  Teacher,
  TeacherFilter,
  ROLE_PERMISSIONS,
} from '../../core/interfaces/teachersmanagement.model';
import { CommonModule } from '@angular/common';
import { TeacherService } from '../../core/services/teachers.service';
import { TeachersDetailsComponent } from './teachers-details/teachers-details.component';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-teachers',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
  ],
  templateUrl: './teachers.component.html',
  styleUrl: './teachers.component.scss',
})
export class TeachersComponent {
  @Input() role!: RolePermission;
  @Output() viewChange = new EventEmitter<{
    view: TeacherView;
    teacher?: Teacher;
  }>();

  teachers: Teacher[] = [];
  loading: boolean = false;
  error: string = '';

  // ─── Filters ─────────────────────────────────────
  searchCtrl = new FormControl('');
  filterSubject = '';
  filterStatus = '';
  filterBranch = '';

  // ─── Pagination ──────────────────────────────────
  page = 1;
  pageSize = 10;
  total = 0;

  // ─── Stats ───────────────────────────────────────
  get activeCount() {
    return this.teachers.filter((t) => t.is_active).length;
  }
  get subjects() {
    return [...new Set(this.teachers.map((t) => t.subject))];
  }
  get avgSalary() {
    return this.teachers.length
      ? Math.round(
          this.teachers.reduce((a, t) => a + t.salary, 0) /
            this.teachers.length,
        )
      : 0;
  }
  protected readonly Math = Math;
  private destroy$ = new Subject<void>();

  constructor(
    private svc: TeacherService,
    private dialog: MatDialog,
    private apiService:ApiService
  ) {}

  ngOnInit(): void {
    const data = ROLE_PERMISSIONS;
    this.role = data['super_admin'];
    console.log(this.role);
    this.load();
    this.searchCtrl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => {
        this.page = 1;
        this.load();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  load(): void {
    const user_info=this.apiService.get_userdata()
    this.loading = true;
    this.error = '';
    const filters: TeacherFilter = {};
    const s = this.searchCtrl.value?.trim();
    if (user_info.school_id) filters.school_id = user_info.school_id;
    if (s) filters.name = s;
    // if (this.filterSubject) filters.subject = this.filterSubject;
    // if (this.filterStatus) filters.is_active = this.filterStatus === 'active';
    this.svc.getAll(filters).subscribe({
      next: (res: any) => {
        this.teachers = res.data ?? [];
        this.total = res.total ?? this.teachers.length;
        this.loading = false;
      },
      error: (err: any) => {
        this.error = err?.error?.detail ?? 'Failed to load teachers';
        this.loading = false;
      },
    });
  }

  onFilter(): void {
    this.page = 1;
    this.load();
  }

  openView(view_type: TeacherView, teacher?: Teacher): void {
    // Open using MatDialog configs
    const dialogRef = this.dialog.open(TeachersDetailsComponent, {
      width: '600px',
      disableClose: true, // Prevents closing by clicking backdrop
      data: {
        mode: view_type,
        teacher: teacher,
        role: this.role,
      },
    });

    // Handle returned dialog result data
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        console.log(
          `Action requested: ${result.action} for teacher:`,
          result.teacher,
        );
        if (result.action === 'edit') {
          // Switch to edit panel view here
        }
      }
    });
  }

  onDelete(teacher: Teacher): void {
    if (!confirm(`Delete ${teacher.name}?`)) return;
    this.svc.delete(teacher.id).subscribe({
      next: () => this.load(),
      error: (err: any) => alert(err?.error?.detail ?? 'Delete failed'),
    });
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  }

  get pagedTeachers(): Teacher[] {
    const start = (this.page - 1) * this.pageSize;
    return this.teachers.slice(start, start + this.pageSize);
  }

  get pages(): number[] {
    return Array.from(
      { length: Math.ceil(this.total / this.pageSize) },
      (_, i) => i + 1,
    );
  }
}
