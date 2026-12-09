import type { FilterState, IssueStatus, TriageItem } from '../types';

export const DEFAULT_FILTERS: FilterState = {
  query: '',
  priority: 'all',
  status: 'all',
};

export function hasActiveFilters(filters: FilterState): boolean {
  return (
    filters.query.trim().length > 0 ||
    filters.priority !== 'all' ||
    filters.status !== 'all'
  );
}

export function filterItems(
  items: readonly TriageItem[],
  filters: FilterState,
): TriageItem[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  return items.filter((item) => {
    if (filters.priority !== 'all' && item.priority !== filters.priority) {
      return false;
    }

    if (filters.status !== 'all' && item.status !== filters.status) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      const searchable = `${item.title} ${item.summary} ${item.assignee}`.toLowerCase();
      return searchable.includes(normalizedQuery);
    }

    return true;
  });
}

export function groupByStatus(
  items: readonly TriageItem[],
): Record<IssueStatus, TriageItem[]> {
  const grouped: Record<IssueStatus, TriageItem[]> = {
    open: [],
    in_progress: [],
    resolved: [],
  };

  for (const item of items) {
    grouped[item.status].push(item);
  }

  return grouped;
}
