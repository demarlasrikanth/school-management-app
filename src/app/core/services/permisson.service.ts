import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PermissionApiResponse, RoleApiResponse, ModulePermission, SavePermissionItem, SavePermissionsPayload } from '../interfaces/permission.model';

@Injectable({ providedIn: 'root' })
export class PermissionService {
  private base = `${environment.baseUrl}/roles/permissions`;

  constructor(private http: HttpClient) {}

  /**
   * Fetch all roles for the switcher dropdown
   */
  getRoles(): Observable<RoleApiResponse> {
    return this.http.get<RoleApiResponse>(`${environment.baseUrl}/roles`);
  }

  /**
   * Fetch permission matrix for a specific role ID
   */
  getRolePermissions(roleId: number): Observable<PermissionApiResponse> {
    return this.http.get<PermissionApiResponse>(`${this.base}/${roleId}`);
  }

  /**
   * Save complete modified permissions state matrix array back to database
   */
  saveRolePermissions(roleId: number, permissions: ModulePermission[]): Observable<any> {
    // Strips away extra UI visual payload strings (route, icon, name, etc.)
    const structuredPermissions: SavePermissionItem[] = permissions.map(m => ({
      module_id: m.module_id,
      can_view: m.can_view,
      can_create: m.can_create,
      can_edit: m.can_edit,
      can_delete: m.can_delete
    }));

    const payload: SavePermissionsPayload = {
      role_id: Number(roleId),
      permissions: structuredPermissions
    };

    return this.http.post<any>(`${this.base}/save-all`, payload);
  }
}