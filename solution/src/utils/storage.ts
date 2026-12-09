import { SEED_ITEMS } from '../data/seedItems';
import type { IssuePriority, IssueStatus, TriageItem } from '../types';

export const STORAGE_KEY = 'triage-board-items-v1';

const VALID_PRIORITIES = new Set<IssuePriority>(['critical', 'high', 'medium', 'low']);
const VALID_STATUSES = new Set<IssueStatus>(['open', 'in_progress', 'resolved']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isValidTriageItem(value: unknown): value is TriageItem {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.title === 'string' &&
    typeof value.summary === 'string' &&
    typeof value.assignee === 'string' &&
    typeof value.createdAt === 'string' &&
    typeof value.priority === 'string' &&
    VALID_PRIORITIES.has(value.priority as IssuePriority) &&
    typeof value.status === 'string' &&
    VALID_STATUSES.has(value.status as IssueStatus)
  );
}

export function loadStoredItems(): TriageItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [...SEED_ITEMS];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every(isValidTriageItem)) {
      return [...SEED_ITEMS];
    }

    return parsed;
  } catch {
    return [...SEED_ITEMS];
  }
}

export function saveStoredItems(items: readonly TriageItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Gracefully ignore quota or private-mode storage errors.
  }
}
