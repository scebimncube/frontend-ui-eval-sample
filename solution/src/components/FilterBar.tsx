import type { RefObject } from 'react';
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  type FilterState,
  type IssuePriority,
  type IssueStatus,
} from '../types';
import { hasActiveFilters } from '../utils/filterItems';

interface FilterBarProps {
  readonly filters: FilterState;
  readonly visibleCount: number;
  readonly totalCount: number;
  readonly searchInputRef: RefObject<HTMLInputElement | null>;
  readonly onChange: (next: FilterState) => void;
  readonly onReset: () => void;
}

const PRIORITIES: readonly IssuePriority[] = ['critical', 'high', 'medium', 'low'];
const STATUSES: readonly IssueStatus[] = ['open', 'in_progress', 'resolved'];

export function FilterBar({
  filters,
  visibleCount,
  totalCount,
  searchInputRef,
  onChange,
  onReset,
}: FilterBarProps) {
  const active = hasActiveFilters(filters);

  return (
    <section className="filter-bar" aria-label="Filter issues">
      <div className="filter-controls">
        <label className="field-label" htmlFor="issue-search">
          Search (press / to focus)
          <input
            ref={searchInputRef}
            id="issue-search"
            type="search"
            className="text-input"
            placeholder="Filter by title, summary, or assignee..."
            value={filters.query}
            onChange={(event) =>
              onChange({ ...filters, query: event.target.value })
            }
          />
        </label>

        <label className="field-label" htmlFor="priority-filter">
          Priority
          <select
            id="priority-filter"
            className="select-input"
            value={filters.priority}
            onChange={(event) =>
              onChange({
                ...filters,
                priority: event.target.value as IssuePriority | 'all',
              })
            }
          >
            <option value="all">All Priorities</option>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {PRIORITY_LABELS[priority]}
              </option>
            ))}
          </select>
        </label>

        <label className="field-label" htmlFor="status-filter">
          Status
          <select
            id="status-filter"
            className="select-input"
            value={filters.status}
            onChange={(event) =>
              onChange({
                ...filters,
                status: event.target.value as IssueStatus | 'all',
              })
            }
          >
            <option value="all">All Statuses</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="filter-meta">
        <span aria-live="polite" data-testid="results-summary">
          Showing {visibleCount} of {totalCount} issues
        </span>

        {active && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onReset}
          >
            Clear filters
          </button>
        )}
      </div>
    </section>
  );
}
