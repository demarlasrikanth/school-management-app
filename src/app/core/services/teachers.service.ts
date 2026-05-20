import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TeacherFilter, ApiResponse, Teacher, SaveTeacher, TeacherCareer } from '../interfaces/teachersmanagement.model';


@Injectable({ providedIn: 'root' })
export class TeacherService {

  private base = `${environment.baseUrl}/teachers`;

  constructor(private http: HttpClient) {}

  // ─── Get All (with filters) ──────────────────────
  getAll(filters: TeacherFilter = {}): Observable<ApiResponse<Teacher[]>> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== null && v !== undefined && v !== '')
        params = params.set(k, String(v));
    });
    return this.http.get<ApiResponse<Teacher[]>>(
      `${this.base}`, { params }
    );
  }

  // ─── Save (Create or Update) ─────────────────────
  save(payload: SaveTeacher): Observable<ApiResponse<Teacher>> {
    return this.http.post<ApiResponse<Teacher>>(
      `${this.base}/save`, payload
    );
  }

  // ─── Delete ──────────────────────────────────────
  delete(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(
      `${this.base}/${id}`
    );
  }

  // ─── Get Career ──────────────────────────────────
  getCareer(teacherId: number): Observable<ApiResponse<TeacherCareer[]>> {
    return this.http.get<ApiResponse<TeacherCareer[]>>(
      `/academic-years/teacher-career/${teacherId}`
    );
  }
}