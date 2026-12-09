import type { TriageItem } from '../types';

export const SEED_ITEMS: readonly TriageItem[] = [
  {
    id: 'INC-101',
    title: 'Checkout webhook timeout on retry bursts',
    summary:
      'Stripe payment confirmation webhooks exceed 10s latency when more than 40 concurrent events arrive.',
    priority: 'critical',
    status: 'open',
    assignee: 'Thabo Ndlovu',
    createdAt: '2026-12-06T08:15:00Z',
  },
  {
    id: 'INC-102',
    title: 'Mobile navigation drawer overlaps modal backdrop',
    summary:
      'On 375px viewports the sticky top navigation renders above the confirmation modal z-index layer.',
    priority: 'high',
    status: 'open',
    assignee: 'Lerato Khumalo',
    createdAt: '2026-12-06T10:30:00Z',
  },
  {
    id: 'INC-103',
    title: 'Add exponential backoff to MCP tool reconnect loop',
    summary:
      'Client retries immediately on transient 503 responses instead of backing off between attempts.',
    priority: 'medium',
    status: 'in_progress',
    assignee: 'Scebi Mncube',
    createdAt: '2026-12-06T12:00:00Z',
  },
  {
    id: 'INC-104',
    title: 'CSV export strips leading zeros from postal codes',
    summary:
      'Spreadsheet exports coerce four-digit South African postal codes when opened in Excel.',
    priority: 'low',
    status: 'in_progress',
    assignee: 'Nadia Patel',
    createdAt: '2026-12-06T14:20:00Z',
  },
  {
    id: 'INC-105',
    title: 'Fix keyboard focus trap inside settings dialog',
    summary:
      'Pressing Shift+Tab from the first input escaped into background page links behind the dialog.',
    priority: 'high',
    status: 'resolved',
    assignee: 'Scebi Mncube',
    createdAt: '2026-12-05T16:45:00Z',
  },
];
