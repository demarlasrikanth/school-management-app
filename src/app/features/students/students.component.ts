import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { StudentView, StudentFilter, Student } from '../../core/interfaces/student.model';
import { RolePermission, ROLE_PERMISSIONS } from '../../core/interfaces/teachersmanagement.model';
import { ApiService } from '../../core/services/api.service';
import { StudentService } from '../../core/services/student.service';
import { StudentsDetailsComponent } from './students-details/students-details.component';


@Component({
  selector: 'app-students',
  imports: [ CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatTooltipModule,],
  templateUrl: './students.component.html',
  styleUrl: './students.component.scss'
})
export class StudentsComponent {

  @Input()  role!      : RolePermission;
  @Output() viewChange = new EventEmitter<{ view: StudentView; student?: Student }>();
 
  students : Student[] = [];
  loading  : boolean   = false;
  error    : string    = '';
 
  // ─── Filters ─────────────────────────────────────
  searchCtrl    = new FormControl('');
  filterGender  = '';
  filterStatus  = '';
  filterClass   = '';
 
  // ─── Pagination ──────────────────────────────────
  page     = 1;
  pageSize = 10;
  total    = 0;
 
  // ─── Stats ───────────────────────────────────────
  get activeCount()  { return this.students.filter((s:any)=> s.is_active).length; }
  get maleCount()    { return this.students.filter((s:any)=> s.gender === 'Male').length; }
  get femaleCount()  { return this.students.filter((s:any)=> s.gender === 'Female').length; }
  get classNames()   { return [...new Set(this.students.map((s:any) => s.class_name))]; }
 
  protected readonly Math = Math;
  private destroy$ = new Subject<void>();
 
  constructor(
    private svc       : StudentService,
    private dialog    : MatDialog,
    private apiService: ApiService,
  ) {}
 
  ngOnInit(): void {
    this.role = ROLE_PERMISSIONS['super_admin'];
    this.load();
    this.searchCtrl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => { this.page = 1; this.load(); });
  }
 
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
 
  // ─── Load students ───────────────────────────────
  load(): void {
    const user_info = this.apiService.get_userdata();
    this.loading    = true;
    this.error      = '';
 
    const filters: StudentFilter = {};
    const s = this.searchCtrl.value?.trim();
    if (user_info.school_id) filters.school_id = user_info.school_id;
    if (user_info?.school_id) filters.school_id = user_info.school_id;
    if (user_info?.branch_id) filters.branch_id = user_info.branch_id;
    if (s)                    filters.name      = s;
    if (this.filterGender)    filters.gender    = this.filterGender;
    if (this.filterStatus)    filters.is_active = this.filterStatus === 'active';
    if (this.filterClass)     filters.class_id  = Number(this.filterClass);
 
    this.svc.getAll(filters).subscribe({
      next : (res: any) => {
        this.students = res.data ?? [];
        this.total    = res.total ?? this.students.length;
        this.loading  = false;
      },
      error: (err: any) => {
        this.error   = err?.error?.detail ?? 'Failed to load students';
        this.loading = false;
      },
    });
  }
 
  onFilter(): void { this.page = 1; this.load(); }
 
  // ─── Open modal dialog ───────────────────────────
  openView(mode: StudentView, student?: Student): void {
    const dialogRef = this.dialog.open(StudentsDetailsComponent, {
      width        : '680px',
      maxHeight    : '90vh',
      disableClose : true,
      data: {
        mode,
        student,
        role: this.role,
      },
    });
 
    dialogRef.afterClosed().subscribe((result) => {
      if (result?.action === 'saved') {
        this.load();
      }
      if (result?.action === 'edit') {
        this.openView('edit', result.student);
      }
      if (result?.action === 'career') {
        this.openView('career', result.student);
      }
    });
  }
 
  // ─── Delete ──────────────────────────────────────
  onDelete(student: any): void {
    if (!confirm(`Delete ${student.name}? This cannot be undone.`)) return;
    this.svc.delete(student.id).subscribe({
      next : () => this.load(),
      error: (err: any) => alert(err?.error?.detail ?? 'Delete failed'),
    });
  }
 
  // ─── Helpers ─────────────────────────────────────
  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }
 
  getAge(dob: string): number {
    if (!dob) return 0;
    const diff = Date.now() - new Date(dob).getTime();
    return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
  }
 
  get pagedStudents(): Student[] {
    const start = (this.page - 1) * this.pageSize;
    return this.students.slice(start, start + this.pageSize);
  }
 
  get pages(): number[] {
    return Array.from(
      { length: Math.ceil(this.total / this.pageSize) }, (_, i) => i + 1
    );
  }
}
