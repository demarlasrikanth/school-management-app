import { Component } from '@angular/core';
import { SchoolRecord } from '../../core/interfaces/school.model';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-school-management',
  imports: [CommonModule, FormsModule, MatDialogModule, DecimalPipe],
  templateUrl: './school-management.component.html',
  styleUrl: './school-management.component.scss',
})
export class SchoolManagementComponent {
  // Configured filter hooks binding parameters
  searchQuery: string = '';
  statusFilter: string = 'all';
  stateFilter: string = 'all';

  // Global aggregate metrics monitoring properties
  stats = {
    totalSchools: 4,
    activeSchools: 3,
    totalBranches: 8,
    totalStudents: 950,
  };

  // Mock source dataset corresponding directly to standard UI render templates
  schoolsList: SchoolRecord[] = [
    {
      id: 1,
      code: 'SM',
      name: 'St. Marys High School',
      city: 'Hyderabad',
      state: 'Telangana',
      branches: 3,
      classes: 12,
      students: 320,
      isActive: true,
      colorBg: '#e6f0ff',
    },
    {
      id: 2,
      code: 'DP',
      name: 'Delhi Public School',
      city: 'Hyderabad',
      state: 'Telangana',
      branches: 2,
      classes: 8,
      students: 210,
      isActive: true,
      colorBg: '#f0e6ff',
    },
    {
      id: 3,
      code: 'KV',
      name: 'Kendriya Vidyalaya',
      city: 'Hyderabad',
      state: 'Telangana',
      branches: 2,
      classes: 10,
      students: 280,
      isActive: true,
      colorBg: '#e6fdf5',
    },
  ];

  constructor(private dialog: MatDialog) {}

  ngOnInit(): void {
    this.refreshMetrics();
  }

  // Filter strategy handler mapping pipeline data modifications across streams
  filteredSchools(): SchoolRecord[] {
    return this.schoolsList.filter((school) => {
      const matchSearch =
        school.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        school.code.toLowerCase().includes(this.searchQuery.toLowerCase());

      const matchStatus =
        this.statusFilter === 'all' ||
        (this.statusFilter === 'active' && school.isActive) ||
        (this.statusFilter === 'inactive' && !school.isActive);

      const matchState =
        this.stateFilter === 'all' ||
        (this.stateFilter === 'TS' && school.state === 'Telangana');

      return matchSearch && matchStatus && matchState;
    });
  }

  // Calculation refresh methodology updates tracking components aggregate boundaries
  refreshMetrics(): void {
    this.stats.totalSchools = this.schoolsList.length;
    this.stats.activeSchools = this.schoolsList.filter(
      (s) => s.isActive,
    ).length;
    this.stats.totalBranches = this.schoolsList.reduce(
      (acc, current) => acc + current.branches,
      0,
    );
    this.stats.totalStudents = this.schoolsList.reduce(
      (acc, current) => acc + current.students,
      0,
    );
  }

  // Unified pop-up action intercept configuration channel opening standard dialog
  openSchoolModal(
    mode: 'add' | 'edit' | 'view',
    schoolRecord?: SchoolRecord,
  ): void {
    console.log(
      `Opening dynamic modal form setup in context pipeline: ${mode}`,
      schoolRecord,
    );
    // Reference interface bridge layout hooks for logic binding processing:
    // const ref = this.dialog.open(SchoolFormModalComponent, { width: '600px', data: { mode, record: schoolRecord }});
  }

  deleteSchool(id: number): void {
    if (
      confirm(
        'Are you sure you want to remove this school record archive from storage?',
      )
    ) {
      this.schoolsList = this.schoolsList.filter((s) => s.id !== id);
      this.refreshMetrics();
    }
  }
}
