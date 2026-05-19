export interface TableColumn {
  key: string;
  label: string;
  type?: 'text' | 'date' | 'number' | 'badge' | 'custom-profile' | 'currency';
  badgeClassMap?: (val: any) => string;
  visible?: boolean;
  sortable?: boolean;
}

export interface TableActionConfig {
  name: string;          // Internal identifier (e.g., 'edit', 'delete')
  icon: string;          // Tabler icon class name (e.g., 'ti-edit', 'ti-trash')
  title: string;         // Hover tooltip text (e.g., 'Edit Record')
  customClass?: string;  // Extra styling classes (e.g., 'danger')
  visible?: (row: any) => boolean; // Optional callback to hide/show buttons based on row data
}

export interface TableActionEvent {
  action: string;
  row: any;
}

export interface TableSortEvent {
  columnKey: string;
  direction: 'asc' | 'desc' | '';
}