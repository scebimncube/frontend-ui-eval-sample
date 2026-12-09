export type IssueStatus = 'open' | 'in_progress' | 'resolved';

export type IssuePriority = 'critical' | 'high' | 'medium' | 'low';

export interface TriageItem {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly priority: IssuePriority;
  readonly status: IssueStatus;
  readonly assignee: string;
  readonly createdAt: string;
}

export interface FilterState {
  readonly query: string;
  readonly priority: IssuePriority | 'all';
  readonly status: IssueStatus | 'all';
}

export interface NewIssueInput {
  readonly title: string;
  readonly summary: string;
  readonly priority: IssuePriority;
  readonly assignee: string;
}

export const STATUS_COLUMNS: readonly {
  readonly key: IssueStatus;
  readonly label: string;
}[] = [
  { key: 'open', label: 'Open' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'resolved', label: 'Resolved' },
];

export const PRIORITY_LABELS: Record<IssuePriority, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export const STATUS_LABELS: Record<IssueStatus, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
};
