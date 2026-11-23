import { Injectable, Signal, computed, signal } from '@angular/core';
import { RolePermission } from '../interfaces/common.model';
import { SidebarMenu, SidebarItem } from '../interfaces/sidebar.model';

const DENY_ALL: RolePermission = { can_view: false, can_create: false, can_edit: false, can_delete: false };

@Injectable({ providedIn: 'root' })
export class AccessService {
  private menu = signal<SidebarMenu | null>(null);
  readonly roleId = computed(() => this.menu()?.role_id ?? null);

  private byRoute = computed(() => {
    const map = new Map<string, SidebarItem>();
    this.menu()?.sections.forEach((s) => s.items.forEach((i) => map.set(this.norm(i.route), i)));
    return map;
  });

  setMenu(menu: SidebarMenu | null): void {
     console.log('setMenu called', menu?.sections?.length, menu);
    this.menu.set(menu);
  }

  forRoute(route: string): Signal<RolePermission> {
    return computed(() => {
      const i = this.byRoute().get(this.norm(route));
      return i
        ? { can_view: i.can_view, can_create: i.can_create, can_edit: i.can_edit, can_delete: i.can_delete }
        : DENY_ALL;
    });
  }

  clear(): void {
    this.menu.set(null); // call on logout
  }

  private norm(r: string): string {
    return '/' + r.replace(/^\/+|\/+$/g, '').toLowerCase();
  }
}