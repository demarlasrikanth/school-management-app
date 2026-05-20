import { Component, OnDestroy, OnInit } from '@angular/core';
import { ModulePermission, RoleData, SavePermissionItem, SavePermissionsPayload } from '../../core/interfaces/permission.model';
import { CommonModule } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, Observable, Subject, takeUntil } from 'rxjs';
import { PermissionService } from '../../core/services/permisson.service';

@Component({
  selector: 'app-permission-manager',
  imports: [CommonModule,FormsModule,ReactiveFormsModule],
  templateUrl: './permission-manager.component.html',
  styleUrl: './permission-manager.component.scss'
})
export class PermissionManagerComponent implements OnInit, OnDestroy {
roles: RoleData[] = [];
  selectedRoleDetails: RoleData | null = null;
  
  modules: ModulePermission[] = [];
  filteredModules: ModulePermission[] = [];
  
  selectedRoleId!: number;
  loading: boolean = false;
  saving: boolean = false;
  error: string | null = null;
  successMessage: string | null = null;

  searchCtrl = new FormControl('');
  private destroy$ = new Subject<void>();

  constructor(private permissionService: PermissionService) {}

  ngOnInit(): void {
    this.initMasterData();

    this.searchCtrl.valueChanges
      .pipe(
        debounceTime(150),
        takeUntil(this.destroy$)
      )
      .subscribe(query => this.applyFilter(query || ''));
  }

  /**
   * Step 1: Initialize list of roles dynamically
   */
  initMasterData(): void {
    this.loading = true;
    this.permissionService.getRoles()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          if (res.success && res.data && res.data.length > 0) {
            this.roles = res.data.filter(r => r.is_active === 'active');
            
            if (this.roles.length > 0) {
              this.selectedRoleId = this.roles[0].id;
              this.updateSelectedRoleDetails();
              this.loadPermissionsForRole(this.selectedRoleId);
            }
          } else {
            this.error = res.message || 'No system roles configurations found.';
            this.loading = false;
          }
        },
        error: (err) => {
          this.error = `Failed to download security roles catalog (Status ${err.status})`;
          this.loading = false;
        }
      });
  }

  /**
   * Step 2: Load access permissions details for the specified role
   */
  loadPermissionsForRole(roleId: number): void {
    this.loading = true;
    this.error = null;
    this.successMessage = null;

    this.permissionService.getRolePermissions(roleId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          if (res.success && res.data) {
            this.modules = res.data.sort((a, b) => a.sort_order - b.sort_order);
            this.applyFilter(this.searchCtrl.value || '');
          } else {
            this.error = res.message || 'Failed to parse permission metadata structural properties.';
          }
          this.loading = false;
        },
        error: (err) => {
          this.error = `HTTP Error gathering permissions profile: Status ${err.status}.`;
          this.loading = false;
        }
      });
  }

  applyFilter(query: string): void {
    const term = query.toLowerCase().trim();
    if (!term) {
      this.filteredModules = [...this.modules];
      return;
    }
    this.filteredModules = this.modules.filter(m => 
      m.module_name.toLowerCase().includes(term) || 
      m.route.toLowerCase().includes(term) ||
      m.section.toLowerCase().includes(term)
    );
  }

  onRoleChange(): void {
    this.updateSelectedRoleDetails();
    this.loadPermissionsForRole(this.selectedRoleId);
  }

  updateSelectedRoleDetails(): void {
    this.selectedRoleDetails = this.roles.find(r => r.id === Number(this.selectedRoleId)) || null;
  }

  onPermissionToggle(module: ModulePermission, action: 'can_view' | 'can_create' | 'can_edit' | 'can_delete'): void {
    if (action === 'can_view' && !module.can_view) {
      module.can_create = false;
      module.can_edit = false;
      module.can_delete = false;
    }
    if (action !== 'can_view' && module[action]) {
      module.can_view = true;
    }
  }

  onSavePermissions(): void {
    this.saving = true;
    this.error = null;
    this.successMessage = null;

    this.permissionService.saveRolePermissions(this.selectedRoleId, this.modules)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.saving = false;
          this.successMessage = `Access rules for profile updated successfully.`;
          setTimeout(() => this.successMessage = null, 3000);
        },
        error: (err) => {
          this.error = `Could not synchronize modifications: Status code ${err.status}`;
          this.saving = false;
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
