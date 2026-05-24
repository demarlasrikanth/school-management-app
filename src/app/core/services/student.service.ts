import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Student,
  SaveStudent,
  StudentFilter,
  StudentEnrollment,
  ApiResponse,
} from '../interfaces/student.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class StudentService {

  private base = `${environment.baseUrl}/students`;

  constructor(private http: HttpClient) {}

  // ─── Get All (with filters) ──────────────────────
  getAll(filters: StudentFilter = {}): Observable<ApiResponse<Student[]>> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== null && v !== undefined && v !== '')
        params = params.set(k, String(v));
    });
    return this.http.get<ApiResponse<Student[]>>(
      `${this.base}`, { params }
    );
  }

  // ─── Save (Create id=0 or Update id>0) ──────────
  save(payload: SaveStudent): Observable<ApiResponse<Student>> {
    return this.http.post<ApiResponse<Student>>(
      `${this.base}/save`, payload
    );
  }

  // ─── Delete ──────────────────────────────────────
  delete(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(
      `${this.base}/${id}`
    );
  }

  // ─── Get Student Career / Enrollment History ─────
  getCareer(studentId: number): Observable<ApiResponse<StudentEnrollment[]>> {
    return this.http.get<ApiResponse<StudentEnrollment[]>>(
      `/academic-years/student-career/${studentId}`
    );
  }

  // ─── Get Attendance History ───────────────────────
  getAttendance(studentId: number, academicYearId?: number): Observable<ApiResponse<any[]>> {
    let params = new HttpParams();
    if (academicYearId) params = params.set('academic_year_id', String(academicYearId));
    return this.http.get<ApiResponse<any[]>>(
      `/academic-years/student-attendance/${studentId}`, { params }
    );
  }

  // ─── Get Results History ──────────────────────────
  getResults(studentId: number, academicYearId?: number): Observable<ApiResponse<any[]>> {
    let params = new HttpParams();
    if (academicYearId) params = params.set('academic_year_id', String(academicYearId));
    return this.http.get<ApiResponse<any[]>>(
      `/academic-years/student-results/${studentId}`, { params }
    );
  }
}
