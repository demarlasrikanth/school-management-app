import { RolePermission } from './common.model';

export interface SidebarItem extends RolePermission {
  id: number;
  name: string;
  icon: string;
  route: string;
  order: number;
}

export interface SidebarSection {
  id: number;
  section: string;
  order: number;
  icon: string;
  items: SidebarItem[];
}

export interface SidebarMenu {
  role: string;
  role_id: number;
  sections: SidebarSection[];
}