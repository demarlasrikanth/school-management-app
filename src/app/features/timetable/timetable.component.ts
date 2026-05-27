import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RolePermission } from '../../core/interfaces/teachersmanagement.model';
import {
  TimetableEntry,
  TeacherOption,
  DAYS,
  DAY_LABELS,
  SaveTimetable,
  Day,
} from '../../core/interfaces/timetable.model';
import { TimetableService } from '../../core/services/timetable.service';
import { ClassService } from '../../core/services/classes.service';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-timetable',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  templateUrl: './timetable.component.html',
  styleUrl: './timetable.component.scss',
})
export class TimetableComponent implements OnInit {
  @Input() classId!: number;
  @Input() className!: string;
  @Input() role!: RolePermission;
  @Input() branchId: number | undefined;

  // ─── Data Arrays ─────────────────────────────────
  entries: TimetableEntry[] = [];
  teachers: TeacherOption[] = [];
  branches: any[] = [];
  classes: any[] = [];
  userInfo: any;

  // ─── Operational States ──────────────────────────
  loading = false;
  saving = false;
  error = '';
  saveError = '';
  viewMode: 'grid' | 'list' = 'grid';

  // ─── Forms ───────────────────────────────────────
  searchForm!: FormGroup; // Dedicated form for the filter bar
  inlineForm!: FormGroup; // Dedicated form for editing/adding data
  showForm = false;
  editingEntry: TimetableEntry | null = null;

  // ─── Constants Reference ──────────────────────────
  readonly DAYS = DAYS;
  readonly DAY_LABELS = DAY_LABELS;

  constructor(
    private svc: TimetableService,
    private fb: FormBuilder,
    private csvc: ClassService,
    private apiService: ApiService,
  ) {}

  ngOnInit(): void {
    this.userInfo = this.apiService.get_userdata();
    this.buildSearchForm();
    this.buildInlineForm();
    this.loadBranches();
    this.loadTeachers();
  }

  // ─── Initialize Filter Bar Form ──────────────────
  buildSearchForm(): void {
    this.searchForm = this.fb.group({
      branch_id: [null, Validators.required],
      class_id: [null, Validators.required],
      day: ['', Validators.required],
    });
  }

  // ─── Initialize Data Entry Form ──────────────────
  buildInlineForm(entry?: TimetableEntry): void {
    this.inlineForm = this.fb.group({
      id: [entry?.id ?? 0],
      class_id: [entry?.class_id ?? this.classId ?? null, Validators.required],
      teacher_id: [entry?.teacher_id ?? null, Validators.required],
      subject: [entry?.subject ?? '', Validators.required],
      day: [entry?.day ?? '', Validators.required],
      start_time: [entry?.start_time ?? '', Validators.required],
      end_time: [entry?.end_time ?? '', Validators.required],
    });
  }

  // ─── Load Classes based on selected Branch ───────
  loadClasses(): void {
    console.log()
    const selectedBranch = this.searchForm.get('branch_id')?.value;
    if (!selectedBranch) {
      this.classes = [];
      this.searchForm.get('class_id')?.setValue(null);
      return;
    }

    this.loading = true;
    this.error = '';
    
    // Initialized as an empty object literal to prevent undefined errors
    const filters: any = {};
    if (this.userInfo?.school_id) filters.school_id = this.userInfo.school_id;
    filters.branch_id = selectedBranch;
    filters.is_active = 'active';

    this.csvc.getAll(filters).subscribe({
      next: (res: any) => {
        this.classes = res.data ?? [];
        this.loading = false;
      },
      error: (err: any) => {
        this.error = err?.error?.detail ?? 'Failed to load classes';
        this.loading = false;
      },
    });
  }

  // ─── Query Timetable Entries ─────────────────────
  load(): void {
    if (this.searchForm.invalid) {
      this.searchForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = '';

    const queryPayload = {
      branch_id: this.searchForm.get('branch_id')?.value,
      class_id: this.searchForm.get('class_id')?.value,
      p_day: this.searchForm.get('day')?.value,
    };

    // Passing query payload parameters into service layer call
    this.svc.getAll(queryPayload).subscribe({
      next: (res) => {
        this.entries = res.data ?? [];
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.detail ?? 'Failed to load timetable';
        this.loading = false;
      },
    });
  }

  // ─── Load drop-down dependency data ──────────────
  loadBranches(): void {
    this.csvc.getBranches(this.userInfo?.school_id).subscribe({
      next: (res) => {
        this.branches = res.data ?? [];
      },
      error: (err) => console.error(err),
    });
  }

  loadTeachers(): void {
    this.svc.getTeachers(this.branchId).subscribe({
      next: (res) => {
        this.teachers = res.data ?? [];
      },
    });
  }

  // ─── Modal Actions Layer ──────────────────────────
  openAdd(): void {
    this.editingEntry = null;
    this.buildInlineForm();
    this.showForm = true;
    this.saveError = '';
  }

  openEdit(entry: TimetableEntry): void {
    this.editingEntry = entry;
    this.buildInlineForm(entry);
    this.showForm = true;
    this.saveError = '';
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingEntry = null;
    this.saveError = '';
  }

  onSave(): void {
    if (this.inlineForm.invalid) {
      this.inlineForm.markAllAsTouched();
      return;
    }
    this.saving = true;
    this.saveError = '';
    const payload: SaveTimetable = this.inlineForm.value;
    this.svc.save(payload).subscribe({
      next: () => {
        this.saving = false;
        this.cancelForm();
        this.load();
      },
      error: (err) => {
        this.saveError = err?.error?.detail ?? 'Failed to save';
        this.saving = false;
      },
    });
  }

  onDelete(entry: TimetableEntry): void {
    if (!confirm(`Delete ${entry.subject} on ${entry.day}?`)) return;
    this.svc.delete(entry.id).subscribe({
      next: () => this.load(),
      error: (err) => alert(err?.error?.detail ?? 'Delete failed'),
    });
  }

  // ─── Helper Functions ────────────────────────────
  getEntriesForDay(day: Day): TimetableEntry[] {
    return this.entries
      .filter((e) => e.day === day)
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
  }

  get filteredEntries(): TimetableEntry[] {
    const selectedFilterDay = this.searchForm?.get('day')?.value 
    return this.entries
      .filter((e) => !selectedFilterDay || e.day === selectedFilterDay)
      .sort((a, b) => {
        const dayOrder = DAYS.indexOf(a.day) - DAYS.indexOf(b.day);
        if (dayOrder !== 0) return dayOrder;
        return a.start_time.localeCompare(b.start_time);
      });
  }

  hasConflict(entry: TimetableEntry): boolean {
    return this.entries.some(
      (e) =>
        e.id !== entry.id &&
        e.day === entry.day &&
        e.teacher_id === entry.teacher_id &&
        e.start_time < entry.end_time &&
        e.end_time > entry.start_time,
    );
  }

  formatTime(time: string): string {
    if (!time) return '';
    const [h, m] = time.split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour = h % 12 || 12;
    return `${hour}:${m.toString().padStart(2, '0')} ${ampm}`;
  }

  getDuration(start: string, end: string): string {
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    const mins = eh * 60 + em - (sh * 60 + sm);
    if (mins < 60) return `${mins}m`;
    return `${Math.floor(mins / 60)}h ${mins % 60 > 0 ? (mins % 60) + 'm' : ''}`.trim();
  }

  getSubjectIndex(subject: string): number {
    const subjects = [
      'Mathematics', 'Science', 'English', 'Social Studies',
      'Computer Science', 'Physical Education', 'Hindi', 'Arts'
    ];
    const idx = subjects.indexOf(subject);
    return idx >= 0 ? idx % 6 : subject.charCodeAt(0) % 6;
  }

  hasSearchError(field: string, error: string): boolean {
    const ctrl = this.searchForm.get(field);
    return !!(ctrl?.hasError(error) && ctrl?.touched);
  }

  hasInlineError(field: string, error: string): boolean {
    const ctrl = this.inlineForm.get(field);
    return !!(ctrl?.hasError(error) && ctrl?.touched);
  }
}