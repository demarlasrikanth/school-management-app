import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Class,
  ClassDetail,
  SaveClass,
  ClassFilter,
  ApiResponse,
  Branch,
} from '../interfaces/class.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ClassService {

  private base       = `${environment.baseUrl}/classes`;
  private branchBase = `${environment.baseUrl}/branches`;

  constructor(private http: HttpClient) {}

  // ─── Get All (with filters) ──────────────────────
  getAll(filters: ClassFilter = {}): Observable<ApiResponse<Class[]>> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== null && v !== undefined && v !== '')
        params = params.set(k, String(v));
    });
    return this.http.get<ApiResponse<Class[]>>(
      `${this.base}`, { params }
    );
  }

  // ─── Save (id=0 create, id>0 update) ────────────
  save(payload: SaveClass): Observable<ApiResponse<Class>> {
    return this.http.post<ApiResponse<Class>>(
      `${this.base}/save`, payload
    );
  }

  // ─── Delete ──────────────────────────────────────
  delete(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(
      `${this.base}/${id}`
    );
  }

  // ─── Get branches for dropdown ───────────────────
  getBranches(schoolId?: number): Observable<ApiResponse<Branch[]>> {
    let params = new HttpParams();
    if (schoolId) params = params.set('school_id', String(schoolId));
    params = params.set('is_active', 'true');
    return this.http.get<ApiResponse<Branch[]>>(
      `${this.branchBase}/`, { params }
    );
  }
}