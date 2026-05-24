import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  Student, StudentFilter,
  RolePermission, StudentView,
  ROLE_PERMISSIONS,
} from '../../core/interfaces/student.model';
import { StudentService } from '../../core/services/student.service';
import { StudentsDetailsComponent } from './students-details/students-details.component';
import { StudentsAcademicComponent } from '../students-academic/students-academic.component';
import { StudentsPromoteComponent } from '../students-promote/students-promote.component';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector   : 'app-students',
  standalone : true,
  imports    : [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatTooltipModule,
  ],
  templateUrl: './students.component.html',
  styleUrl   : './students.component.scss',
})
export class StudentsComponent implements OnInit, OnDestroy {

  @Input()  role!      : RolePermission;
  @Output() viewChange = new EventEmitter<{ view: StudentView; student?: Student }>();

  students : Student[] = [];
  loading  : boolean   = false;
  error    : string    = '';

  searchCtrl   = new FormControl('');
  filterGender = '';
  filterStatus = '';
  filterClass  = '';

  page     = 1;
  pageSize = 10;
  total    = 0;

  get activeCount()  { return this.students.filter(s => s.is_active).length;           }
  get maleCount()    { return this.students.filter(s => s.gender === 'Male').length;   }
  get femaleCount()  { return this.students.filter(s => s.gender === 'Female').length; }
  get classNames()   { return [...new Set(this.students.map(s => s.class_name))];      }

  protected readonly Math = Math;
  private destroy$ = new Subject<void>();
  private userInfo: any = {};

  constructor(
    private svc       : StudentService,
    private dialog    : MatDialog,
    private apiService: ApiService,
  ) {}

  ngOnInit(): void {
    this.role     = ROLE_PERMISSIONS['super_admin'];
    this.userInfo = this.apiService.get_userdata();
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

  load(): void {
    this.loading = true;
    this.error   = '';
    const filters: StudentFilter = {};
    const s = this.searchCtrl.value?.trim();
    if (this.userInfo?.school_id) filters.school_id = this.userInfo.school_id;
    if (this.userInfo?.branch_id) filters.branch_id = this.userInfo.branch_id;
    if (s)                        filters.name      = s;
    if (this.filterGender)        filters.gender    = this.filterGender;
    if (this.filterStatus)        filters.is_active = this.filterStatus === 'active';
    if (this.filterClass)         filters.class_id  = Number(this.filterClass);
    this.svc.getAll(filters).subscribe({
      next : (res: any) => { this.students = res.data ?? []; this.total = res.total ?? this.students.length; this.loading = false; },
      error: (err: any) => { this.error = err?.error?.detail ?? 'Failed to load students'; this.loading = false; },
    });
  }

  onFilter(): void { this.page = 1; this.load(); }

  openView(mode: StudentView, student?: Student): void {
    const dialogRef = this.dialog.open(StudentsDetailsComponent, {
      width: '680px', maxHeight: '90vh', disableClose: true,
      data : { mode, student, role: this.role },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result?.action === 'saved')  this.load();
      if (result?.action === 'edit')   this.openView('edit', result.student);
      if (result?.action === 'career') this.openAcademic(result.student);
    });
  }

  openAcademic(student: Student): void {
    this.dialog.open(StudentsAcademicComponent, {
      width: '760px', maxHeight: '90vh',
      data : { student, role: this.role },
    });
  }

  openPromoteSingle(student: Student): void {
    const dialogRef = this.dialog.open(StudentsPromoteComponent, {
      width: '680px', maxHeight: '90vh', disableClose: true,
      data : { mode: 'promote_single', student, role: this.role, school_id: this.userInfo?.school_id ?? student.school_id },
    });
    dialogRef.afterClosed().subscribe((result) => { if (result?.action === 'saved') this.load(); });
  }

  openMarkLeft(student: Student): void {
    const dialogRef = this.dialog.open(StudentsPromoteComponent, {
      width: '560px', maxHeight: '90vh', disableClose: true,
      data : { mode: 'mark_left', student, role: this.role, school_id: this.userInfo?.school_id ?? student.school_id },
    });
    dialogRef.afterClosed().subscribe((result) => { if (result?.action === 'saved') this.load(); });
  }

  openPromoteAll(): void {
    const dialogRef = this.dialog.open(StudentsPromoteComponent, {
      width: '680px', maxHeight: '90vh', disableClose: true,
      data : { mode: 'promote_all', role: this.role, school_id: this.userInfo?.school_id },
    });
    dialogRef.afterClosed().subscribe((result) => { if (result?.action === 'saved') this.load(); });
  }

  onDelete(student: Student): void {
    if (!confirm(`Delete ${student.name}? This cannot be undone.`)) return;
    this.svc.delete(student.id).subscribe({
      next : () => this.load(),
      error: (err: any) => alert(err?.error?.detail ?? 'Delete failed'),
    });
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  getAge(dob: string): number {
    if (!dob) return 0;
    return Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 60 * 60 * 1000));
  }

  get pagedStudents(): Student[] {
    const start = (this.page - 1) * this.pageSize;
    return this.students.slice(start, start + this.pageSize);
  }

  get pages(): number[] {
    return Array.from({ length: Math.ceil(this.total / this.pageSize) }, (_, i) => i + 1);
  }
}
