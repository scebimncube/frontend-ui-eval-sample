import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  STATUS_COLUMNS,
  type FilterState,
  type IssueStatus,
  type NewIssueInput,
  type TriageItem,
} from '../types';
import {
  DEFAULT_FILTERS,
  filterItems,
  groupByStatus,
  hasActiveFilters,
} from '../utils/filterItems';
import { loadStoredItems, saveStoredItems } from '../utils/storage';
import { CreateItemModal } from './CreateItemModal';
import { FilterBar } from './FilterBar';
import { ItemCard } from './ItemCard';

function getNextIssueId(items: readonly TriageItem[]): string {
  const highest = items.reduce((max, item) => {
    const match = /^INC-(\d+)$/.exec(item.id);
    if (!match) {
      return max;
    }
    const parsed = Number.parseInt(match[1], 10);
    return Number.isNaN(parsed) ? max : Math.max(max, parsed);
  }, 100);

  return `INC-${highest + 1}`;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export function TriageBoard() {
  const [items, setItems] = useState<TriageItem[]>(() => loadStoredItems());
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const newIssueButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    saveStoredItems(items);
  }, [items]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        !isModalOpen &&
        !isEditableElement(document.activeElement) &&
        !isEditableElement(event.target)
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  const visibleItems = useMemo(
    () => filterItems(items, filters),
    [items, filters],
  );

  const grouped = useMemo(() => groupByStatus(visibleItems), [visibleItems]);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    window.requestAnimationFrame(() => {
      newIssueButtonRef.current?.focus();
    });
  }, []);

  const handleCreateIssue = useCallback((input: NewIssueInput) => {
    setItems((prev) => {
      const nextItem: TriageItem = {
        id: getNextIssueId(prev),
        title: input.title,
        summary: input.summary,
        priority: input.priority,
        status: 'open',
        assignee: input.assignee,
        createdAt: new Date().toISOString(),
      };
      return [nextItem, ...prev];
    });
    setIsModalOpen(false);
    window.requestAnimationFrame(() => {
      newIssueButtonRef.current?.focus();
    });
  }, []);

  const handleStatusChange = useCallback((id: string, nextStatus: IssueStatus) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item,
      ),
    );
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const showGlobalEmpty =
    hasActiveFilters(filters) && visibleItems.length === 0;

  return (
    <div className="app-shell">
      <header className="board-header">
        <div>
          <h1>Incident Triage Board</h1>
          <p className="board-subtitle">
            Frontend UI evaluation reference implementation (React + TypeScript)
          </p>
        </div>

        <button
          ref={newIssueButtonRef}
          type="button"
          className="btn btn-primary"
          onClick={() => setIsModalOpen(true)}
        >
          New Issue
        </button>
      </header>

      <FilterBar
        filters={filters}
        visibleCount={visibleItems.length}
        totalCount={items.length}
        searchInputRef={searchInputRef}
        onChange={setFilters}
        onReset={handleResetFilters}
      />

      {showGlobalEmpty && (
        <section className="empty-global" role="status">
          <p>No issues match your current search and filter criteria.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleResetFilters}
          >
            Reset filters
          </button>
        </section>
      )}

      <main className="board-grid" aria-label="Triage columns">
        {STATUS_COLUMNS.map((column) => {
          const columnItems = grouped[column.key];
          return (
            <section
              key={column.key}
              className="board-column"
              aria-labelledby={`column-heading-${column.key}`}
              data-testid={`column-${column.key}`}
            >
              <div className="column-header">
                <h2 id={`column-heading-${column.key}`}>{column.label}</h2>
                <span
                  className="count-pill"
                  data-testid={`column-count-${column.key}`}
                >
                  {columnItems.length}
                </span>
              </div>

              <div className="column-list">
                {columnItems.length === 0 ? (
                  <p className="column-empty">No items in this column</p>
                ) : (
                  columnItems.map((item) => (
                    <ItemCard
                      key={item.id}
                      item={item}
                      onStatusChange={handleStatusChange}
                    />
                  ))
                )}
              </div>
            </section>
          );
        })}
      </main>

      {isModalOpen && (
        <CreateItemModal
          onClose={handleCloseModal}
          onCreate={handleCreateIssue}
        />
      )}
    </div>
  );
}
