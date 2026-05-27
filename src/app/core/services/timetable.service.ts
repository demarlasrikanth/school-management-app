import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  TimetableEntry,
  SaveTimetable,
  TimetableFilter,
  TeacherOption,
} from '../interfaces/timetable.model';
import { ApiResponse } from '../interfaces/class.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class TimetableService {

  private base        = `${environment.baseUrl}/timetable`;
  private teacherBase = `${environment.baseUrl}/teachers`;

  constructor(private http: HttpClient) {}

  // ─── Get timetable entries ───────────────────────
  getAll(filters: TimetableFilter = {}): Observable<ApiResponse<TimetableEntry[]>> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== null && v !== undefined && v !== '')
        params = params.set(k, String(v));
    });
    return this.http.get<ApiResponse<TimetableEntry[]>>(
      `${this.base}`, { params }
    );
  }

  // ─── Save (id=0 create, id>0 update) ────────────
  save(payload: SaveTimetable): Observable<ApiResponse<TimetableEntry>> {
    return this.http.post<ApiResponse<TimetableEntry>>(
      `${this.base}/save`, payload
    );
  }

  // ─── Delete ──────────────────────────────────────
  delete(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(
      `${this.base}/${id}`
    );
  }

  // ─── Get teachers for dropdown ───────────────────
  getTeachers(branchId?: number): Observable<ApiResponse<TeacherOption[]>> {
    let params = new HttpParams();
    if (branchId) params = params.set('branch_id', String(branchId));
    params = params.set('is_active', 'true');
    return this.http.get<ApiResponse<TeacherOption[]>>(
      `${this.teacherBase}/`, { params }
    );
  }
}