import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  danger?: boolean;
}

@Component({
  selector: 'app-confirm-dialog',
  imports: [MatDialogModule],
  template: `
    <h2 mat-dialog-title class="fw-bold h5 mb-0">{{ data.title }}</h2>
    <mat-dialog-content class="pt-3 text-secondary">{{ data.message }}</mat-dialog-content>
    <mat-dialog-actions align="end" class="px-4 pb-3 gap-2">
      <button type="button" class="btn btn-light border btn-sm px-3" [mat-dialog-close]="false">Cancel</button>
      <button type="button" class="btn btn-sm px-3 text-white"
              [class.btn-danger]="data.danger" [class.btn-primary]="!data.danger"
              [mat-dialog-close]="true" cdkFocusInitial>
        {{ data.confirmText ?? 'Confirm' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [':host { display: block; min-width: min(420px, 92vw); }'],
})
export class ConfirmDialogComponent {
  data = inject<ConfirmDialogData>(MAT_DIALOG_DATA);
}