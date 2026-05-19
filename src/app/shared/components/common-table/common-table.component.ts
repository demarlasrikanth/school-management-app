import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TableColumn, TableActionEvent, TableSortEvent, TableActionConfig } from '../../../core/interfaces/commonTable';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-common-table',
  imports: [CommonModule, FormsModule],
  templateUrl: './common-table.component.html',
  styleUrl: './common-table.component.scss',
})
export class CommonTableComponent {
  @Input() data: any[] = [];
  @Input() columns: TableColumn[] = [];
  @Input() loading = false;
  
  // Accept structural custom actions from the parent component
  @Input() actions: TableActionConfig[] = [];

  @Input() page = 1;
  @Input() pageSize = 10;
  @Input() total = 0;
  @Input() pages: number[] = [];
  @Input() searchPlaceholder = 'Search records...';

  @Output() actionTriggered = new EventEmitter<TableActionEvent>();
  @Output() pageChanged = new EventEmitter<number>();
  @Output() searchChanged = new EventEmitter<string>();
  @Output() sortChanged = new EventEmitter<TableSortEvent>();

  protected readonly Math = Math;
  searchTerm = '';
  currentSortKey = '';
  currentSortDirection: 'asc' | 'desc' | '' = '';

  get activeColspan(): number {
    const colCount = this.columns.filter(c => c.visible !== false).length;
    return this.actions.length > 0 ? colCount + 1 : colCount;
  }

  getInitials(name: string): string {
    if (!name) return '';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  onSearchInput(): void { this.searchChanged.emit(this.searchTerm); }
  clearSearch(): void { this.searchTerm = ''; this.searchChanged.emit(''); }

  onSort(column: TableColumn): void {
    if (!column.sortable) return;
    if (this.currentSortKey !== column.key) {
      this.currentSortKey = column.key;
      this.currentSortDirection = 'asc';
    } else {
      if (this.currentSortDirection === 'asc') this.currentSortDirection = 'desc';
      else if (this.currentSortDirection === 'desc') { this.currentSortDirection = ''; this.currentSortKey = ''; }
      else this.currentSortDirection = 'asc';
    }
    this.sortChanged.emit({ columnKey: this.currentSortKey, direction: this.currentSortDirection });
  }

  emitAction(actionName: string, row: any): void {
    this.actionTriggered.emit({ action: actionName, row });
  }

  changePage(newPage: number): void {
    if (newPage >= 1 && newPage <= (this.pages.length || 1)) this.pageChanged.emit(newPage);
  }

  // Evaluates visibility filters per action button per data row
  isActionVisible(action: TableActionConfig, row: any): boolean {
    if (action.visible) {
      return action.visible(row);
    }
    return true; // Default to visible if no layout visibility callback rules are supplied
  }
}
