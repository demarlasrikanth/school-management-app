export interface ApiResponse<T> {
  status: number;
  success: boolean;
  message: string;
  total?: number;
  data: T;
}

export interface RolePermission {
  can_view: boolean;
  can_create: boolean;
  can_edit: boolean;
  can_delete: boolean;
}