import { Routes } from '@angular/router';
import { MainComponent } from './main.component';
import { DashboardComponent } from '../features/dashboard/dashboard.component';
import { FeeManagementComponent } from '../features/fee-management/fee-management.component';
import { TeachersComponent } from '../features/teachers/teachers.component';
import { SchoolManagementComponent } from '../features/school-management/school-management.component';
import { StudentsComponent } from '../features/students/students.component';
import { PermissionManagerComponent } from '../features/permission-manager/permission-manager.component';
import { StudentsAcademicComponent } from '../features/students-academic/students-academic.component';
import { ClassesComponent } from '../features/classes/classes.component';
import { TimetableComponent } from '../features/timetable/timetable.component';

export const main: Routes = [
  {
    path: '',
    component: MainComponent /* canActivate: [authGuard], */,
    children: [
      { path: '', component: DashboardComponent },
      { path: 'fee-management', component: FeeManagementComponent },
      { path: 'students', component: StudentsComponent },
      { path: 'teachers', component: TeachersComponent },
      { path: 'schools', component: SchoolManagementComponent },
      { path: 'settings', component: PermissionManagerComponent },
      { path: 'student_academics', component: StudentsAcademicComponent },
      { path: 'classes', component: ClassesComponent },
      {path:'timetable', component:TimetableComponent}
    ],
  },
];
