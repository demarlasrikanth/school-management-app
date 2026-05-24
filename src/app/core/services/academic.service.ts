import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  AcademicYear,
  StudentEnrollment,
  StudentCareer,
  SaveEnrollment,
  PromoteStudentsRequest,
  MarkStudentLeftRequest,
  AttendanceRecord,
  ResultRecord,
} from '../interfaces/academic.model';
import { ApiResponse } from '../interfaces/student.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AcademicService {

  private base = `${environment.baseUrl}/academic-years`;

  constructor(private http: HttpClient) {}

  // ─── Academic Years ──────────────────────────────
  getAllYears(schoolId?: number): Observable<ApiResponse<AcademicYear[]>> {
    let params = new HttpParams();
    if (schoolId) params = params.set('school_id', String(schoolId));
    return this.http.get<ApiResponse<AcademicYear[]>>(`${this.base}/`, { params });
  }

  saveYear(payload: Partial<AcademicYear>): Observable<ApiResponse<AcademicYear>> {
    return this.http.post<ApiResponse<AcademicYear>>(`${this.base}/save`, payload);
  }

  // ─── Enrollments ─────────────────────────────────
  getAllEnrollments(filters: {
    student_id?       : number;
    academic_year_id? : number;
    class_id?         : number;
    branch_id?        : number;
    school_id?        : number;
    status?           : string;
  } = {}): Observable<ApiResponse<StudentEnrollment[]>> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== null && v !== undefined && v !== '')
        params = params.set(k, String(v));
    });
    return this.http.get<ApiResponse<StudentEnrollment[]>>(
      `${this.base}/enrollments`, { params }
    );
  }

  saveEnrollment(payload: SaveEnrollment): Observable<ApiResponse<StudentEnrollment>> {
    return this.http.post<ApiResponse<StudentEnrollment>>(
      `${this.base}/enrollments/save`, payload
    );
  }

  // ─── Career (full history with stats) ────────────
  getStudentCareer(studentId: number): Observable<ApiResponse<StudentCareer[]>> {
    return this.http.get<ApiResponse<StudentCareer[]>>(
      `${this.base}/student-career/${studentId}`
    );
  }

  // ─── Attendance history ──────────────────────────
  getStudentAttendance(
    studentId: number,
    academicYearId?: number
  ): Observable<ApiResponse<AttendanceRecord[]>> {
    let params = new HttpParams();
    if (academicYearId) params = params.set('academic_year_id', String(academicYearId));
    return this.http.get<ApiResponse<AttendanceRecord[]>>(
      `${this.base}/student-attendance/${studentId}`, { params }
    );
  }

  // ─── Results history ─────────────────────────────
  getStudentResults(
    studentId: number,
    academicYearId?: number
  ): Observable<ApiResponse<ResultRecord[]>> {
    let params = new HttpParams();
    if (academicYearId) params = params.set('academic_year_id', String(academicYearId));
    return this.http.get<ApiResponse<ResultRecord[]>>(
      `${this.base}/student-results/${studentId}`, { params }
    );
  }

  // ─── Promote all students ────────────────────────
  promoteStudents(payload: PromoteStudentsRequest): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(
      `${this.base}/promote-students`, payload
    );
  }

  // ─── Mark student left ───────────────────────────
  markStudentLeft(payload: MarkStudentLeftRequest): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(
      `${this.base}/mark-student-left`, payload
    );
  }
}
