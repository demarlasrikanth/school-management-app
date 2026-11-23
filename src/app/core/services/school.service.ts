import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { SaveSchool, School, SchoolDetail, SchoolFilter } from '../interfaces/school.model';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../interfaces/common.model';

@Injectable({ providedIn: 'root' })
export class SchoolService {
  private http = inject(HttpClient);
  private url = `${environment.baseUrl}/schools`;

  /** GET /schools (all filters optional) */
  getAll(filter: SchoolFilter = {}): Observable<School[]> {
    let params = new HttpParams();
    Object.entries(filter).forEach(([k, v]) => {
      if (v !== null && v !== undefined && v !== '') params = params.set(k, String(v));
    });
    return this.http
      .get<ApiResponse<School[]>>(this.url, { params })
      .pipe(map((r) => this.ok(r) ?? []));
  }

  /** GET /schools/{id} (school + stats) */
  getById(id: number): Observable<SchoolDetail> {
    return this.http.get<ApiResponse<SchoolDetail | SchoolDetail[]>>(`${this.url}?id=${id}`).pipe(
      map((r) => {
        const d = this.ok(r);
        return Array.isArray(d) ? d[0] : d;
      }),
    );
  }

  /** POST /schools when id === 0, otherwise PUT /schools/{id}. PUT replaces every field. */
  save(payload: SaveSchool): Observable<unknown> {
    const req =
      payload.id === 0
        ? this.http.post<ApiResponse<unknown>>(this.url, payload)
        : this.http.put<ApiResponse<unknown>>(`${this.url}/${payload.id}`, payload);
    return req.pipe(map((r) => this.ok(r)));
  }

  /** Activate / deactivate. PUT is a full replace, so send the whole school. */
  setActive(s: School, is_active: boolean): Observable<unknown> {
    return this.save({
      id: s.id,
      name: s.name,
      address: s.address,
      city: s.city,
      state: s.state,
      phone: s.phone,
      email: s.email,
      principal: s.principal,
      established: s.established,
      is_active,
    });
  }

  /** DELETE /schools/{id} (backend refuses while branches exist) */
  delete(id: number): Observable<unknown> {
    return this.http
      .delete<ApiResponse<unknown>>(`${this.url}/${id}`)
      .pipe(map((r) => this.ok(r)));
  }

  // HTTP 200 with success:false is treated as an error
  private ok<T>(r: ApiResponse<T>): T {
    if (!r?.success) throw new Error(r?.message || 'Request failed');
    return r.data;
  }
}