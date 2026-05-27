import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  Class, ClassFilter,
  ClassView, RolePermission,
  ROLE_PERMISSIONS,
} from '../../core/interfaces/class.model';
import { ClassesDetailsComponent } from './classes-details/classes-details.component';
import { ApiService } from '../../core/services/api.service';
import { ClassService } from '../../core/services/classes.service';

@Component({
  selector   : 'app-classes',
  standalone : true,
  imports    : [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatTooltipModule,
  ],
  templateUrl: './classes.component.html',
  styleUrl   : './classes.component.scss',
})
export class ClassesComponent implements OnInit, OnDestroy {

  @Input()  role!      : RolePermission;
  @Output() viewChange = new EventEmitter<{ view: ClassView; cls?: Class }>();

  classes  : Class[] = [];
  loading  : boolean = false;
  error    : string  = '';

  // ─── Filters ─────────────────────────────────────
  searchCtrl   = new FormControl('');
  filterStatus = '';
  filterBranch = '';

  // ─── Pagination ──────────────────────────────────
  page     = 1;
  pageSize = 10;
  total    = 0;

  // ─── Stats ───────────────────────────────────────
  get activeCount()  { return this.classes.filter(c => c.is_active).length; }
  get branchNames()  { return [...new Set(this.classes.map(c => c.branch_name))]; }

  protected readonly Math = Math;
  private destroy$  = new Subject<void>();
  private userInfo  : any = {};

  constructor(
    private svc       : ClassService,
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

  // ─── Load classes ────────────────────────────────
  load(): void {
    this.loading = true;
    this.error   = '';
    const filters: ClassFilter = {};
    const s = this.searchCtrl.value?.trim();
    if (this.userInfo?.school_id) filters.school_id = this.userInfo.school_id;
    if (this.userInfo?.branch_id) filters.branch_id = this.userInfo.branch_id;
    if (s)                        filters.name      = s;
    if (this.filterStatus)        filters.is_active = this.filterStatus === 'active';
    this.svc.getAll(filters).subscribe({
      next : (res: any) => {
        this.classes = res.data ?? [];
        this.total   = res.total ?? this.classes.length;
        this.loading = false;
      },
      error: (err: any) => {
        this.error   = err?.error?.detail ?? 'Failed to load classes';
        this.loading = false;
      },
    });
  }

  onFilter(): void { this.page = 1; this.load(); }

  // ─── Open modal ──────────────────────────────────
  openView(mode: ClassView, cls?: Class): void {
    const dialogRef = this.dialog.open(ClassesDetailsComponent, {
      width        : '600px',
      maxHeight    : '90vh',
      disableClose : true,
      data         : {
        mode,
        cls,
        role      : this.role,
        school_id : this.userInfo?.school_id,
      },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result?.action === 'saved') this.load();
      if (result?.action === 'edit')  this.openView('edit', result.cls);
    });
  }

  // ─── Delete ──────────────────────────────────────
  onDelete(cls: Class): void {
    if (!confirm(`Delete ${cls.name}? This cannot be undone.`)) return;
    this.svc.delete(cls.id).subscribe({
      next : () => this.load(),
      error: (err: any) => alert(err?.error?.detail ?? 'Delete failed'),
    });
  }

  // ─── Helpers ─────────────────────────────────────
  getInitials(name: string): string {
    return name.replace('Class ', '').trim().substring(0, 3).toUpperCase();
  }

  get pagedClasses(): Class[] {
    const start = (this.page - 1) * this.pageSize;
    return this.classes.slice(start, start + this.pageSize);
  }

  get pages(): number[] {
    return Array.from(
      { length: Math.ceil(this.total / this.pageSize) }, (_, i) => i + 1
    );
  }
}