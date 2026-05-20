export interface RoleData {
  id: number;
  name: string;
  description: string;
  is_active: 'active' | 'inactive';
  total_perms: number;
  created_at: string;
}

export interface ModulePermission {
  module_id: number;
  section: string;
  module_name: string;
  icon: string;
  route: string;
  sort_order: number;
  can_view: boolean;
  can_create: boolean;
  can_edit: boolean;
  can_delete: boolean;
}

export interface PermissionApiResponse {
  status: number;
  success: boolean;
  message: string;
  total: number;
  data: ModulePermission[];
}

export interface RoleApiResponse {
  status: number;
  success: boolean;
  message: string;
  total: number;
  data: RoleData[];
}

export interface SavePermissionItem {
  module_id: number;
  can_view: boolean;
  can_create: boolean;
  can_edit: boolean;
  can_delete: boolean;
}

export interface SavePermissionsPayload {
  role_id: number;
  permissions: SavePermissionItem[];
}