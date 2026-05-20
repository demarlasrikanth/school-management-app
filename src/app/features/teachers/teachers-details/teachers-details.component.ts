import { Component, EventEmitter, Inject, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TeacherView } from '../../../core/interfaces/teachersmanagement.model';

@Component({
  selector: 'app-teachers-details',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    FormsModule, 
    MatDialogModule  
  ],
  templateUrl: './teachers-details.component.html',
  styleUrl: './teachers-details.component.scss'
})
export class TeachersDetailsComponent implements OnInit {
  mode: TeacherView = 'view';
  teacherForm!: FormGroup;
  teacherData: any = null;
  role: any = { can_edit: true, can_salary: true }; // Fallback defaults

  // Dropdown list arrays
  subjects: string[] = ['Mathematics', 'Science', 'English', 'History', 'Computer Science', 'Art'];
  branches: string[] = ['Main Campus', 'North Branch', 'South Campus', 'West Wing'];

  // UI display helpers for view mode
  initials: string = '';
  deductions: number = 0;
  netSalary: number = 0;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<TeachersDetailsComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { mode: TeacherView; teacher?: any; role?: any }
  ) {
    this.mode = data.mode;
    console.log(this.mode)
    this.teacherData = data.teacher || null;
    if (data.role) this.role = data.role;
  }

  ngOnInit(): void {
    this.initForm();
    
    if (this.teacherData) {
      this.patchFormValues();
      this.calculateViewMetrics();
    }

    if (this.mode === 'view') {
      this.teacherForm.disable(); // Freeze all input controls natively
    }
  }

  private initForm(): void {
    this.teacherForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      gender: ['', Validators.required],
      subject: ['', Validators.required],
      branch_name: ['', Validators.required],
      school_name: ['International Public School', Validators.required],
      hired_date: [new Date().toISOString().substring(0, 10), Validators.required],
      salary: ['', [Validators.required, Validators.min(0)]],
      is_active: [true]
    });
  }

  private patchFormValues(): void {
    this.teacherForm.patchValue({
      ...this.teacherData,
      // Ensure date layout matches input type="date" format (YYYY-MM-DD)
      hired_date: this.teacherData.hired_date ? new Date(this.teacherData.hired_date).toISOString().substring(0, 10) : ''
    });
  }

  private calculateViewMetrics(): void {
    const salary = this.teacherData.salary || 0;
    this.deductions = salary * 0.10;
    this.netSalary = salary - this.deductions;
    this.initials = this.teacherData.name ? this.teacherData.name.charAt(0).toUpperCase() : 'T';
  }

  switchMode(newMode: TeacherView): void {
    this.mode = newMode;
    if (newMode === 'edit') {
      this.teacherForm.enable();
    } else if (newMode === 'view') {
      this.teacherForm.disable();
    }
  }

  onSubmit(): void {
    if (this.teacherForm.valid) {
      // Return form values and current execution mode context back to list panel
      this.dialogRef.close({ mode: this.mode, data: this.teacherForm.getRawValue() });
    } else {
      this.teacherForm.markAllAsTouched();
    }
  }
}