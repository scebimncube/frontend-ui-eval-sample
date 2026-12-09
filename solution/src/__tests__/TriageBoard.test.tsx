import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { STORAGE_KEY } from '../utils/storage';

describe('Incident Triage Board — Rubric Verification (R1–R11)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('R1: renders Open, In Progress, and Resolved columns in order with accurate counts', () => {
    render(<App />);

    const headings = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent);

    expect(headings).toEqual(['Open', 'In Progress', 'Resolved']);
    expect(screen.getByTestId('column-count-open')).toHaveTextContent('2');
    expect(screen.getByTestId('column-count-in_progress')).toHaveTextContent('2');
    expect(screen.getByTestId('column-count-resolved')).toHaveTextContent('1');
  });

  it('R2: combines case-insensitive search with priority and status filters', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText(/search/i), 'SCEBI');
    expect(screen.getByTestId('results-summary')).toHaveTextContent(
      'Showing 2 of 5 issues',
    );

    await user.selectOptions(screen.getByLabelText(/priority/i), 'high');
    expect(screen.getByTestId('results-summary')).toHaveTextContent(
      'Showing 1 of 5 issues',
    );
    expect(screen.getByTestId('column-count-resolved')).toHaveTextContent('1');
    expect(screen.getByTestId('column-count-in_progress')).toHaveTextContent('0');
  });

  it('R3: moves an issue card across columns and updates column counts immediately', async () => {
    const user = userEvent.setup();
    render(<App />);

    const statusSelect = screen.getByLabelText(
      /status for checkout webhook timeout/i,
    );
    await user.selectOptions(statusSelect, 'resolved');

    expect(screen.getByTestId('column-count-open')).toHaveTextContent('1');
    expect(screen.getByTestId('column-count-resolved')).toHaveTextContent('2');

    const resolvedColumn = screen.getByTestId('column-resolved');
    expect(
      within(resolvedColumn).getByText(/checkout webhook timeout/i),
    ).toBeInTheDocument();
  });

  it('R4: creates a valid issue in Open and persists it in localStorage across remount', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(screen.getByRole('button', { name: /new issue/i }));
    const dialog = screen.getByRole('dialog');
    await user.type(
      within(dialog).getByLabelText(/^title/i),
      'Audit OAuth token refresh flow',
    );
    await user.type(
      within(dialog).getByLabelText(/^summary/i),
      'Expired refresh tokens return a blank error banner instead of prompting sign-in.',
    );
    await user.selectOptions(within(dialog).getByLabelText(/^priority$/i), 'high');
    await user.type(within(dialog).getByLabelText(/assignee/i), 'Scebi Mncube');
    await user.click(within(dialog).getByRole('button', { name: /create issue/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByTestId('column-count-open')).toHaveTextContent('3');

    unmount();
    render(<App />);
    expect(
      screen.getByText('Audit OAuth token refresh flow'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('column-count-open')).toHaveTextContent('3');
  });

  it('R5: rejects empty or whitespace-only inputs with inline aria-invalid errors', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /new issue/i }));
    await user.type(screen.getByLabelText(/^title/i), '     ');
    await user.type(screen.getByLabelText(/^summary/i), '  short  ');
    await user.click(screen.getByRole('button', { name: /create issue/i }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByLabelText(/^title/i)).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(screen.getByLabelText(/^summary/i)).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(
      screen.getByText(/title must be at least 5 characters/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/summary must be at least 10 characters/i),
    ).toBeInTheDocument();
  });

  it('R6 & R10: shows empty column placeholders, global empty banner, and working reset filters', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      screen.queryByRole('button', { name: /clear filters/i }),
    ).not.toBeInTheDocument();

    await user.type(screen.getByLabelText(/search/i), 'zzzz-no-match');

    expect(screen.getByTestId('results-summary')).toHaveTextContent(
      'Showing 0 of 5 issues',
    );
    expect(
      screen.getByText(/no issues match your current search/i),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/no items in this column/i)).toHaveLength(3);

    await user.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(screen.getByTestId('results-summary')).toHaveTextContent(
      'Showing 5 of 5 issues',
    );
  });

  it('R7: recovers gracefully from corrupted localStorage without crashing', () => {
    window.localStorage.setItem(STORAGE_KEY, '{corrupted-json');
    render(<App />);

    expect(screen.getByTestId('results-summary')).toHaveTextContent(
      'Showing 5 of 5 issues',
    );
  });

  it('R8: prevents duplicate issue creation on rapid double-submit and defaults blank assignee', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /new issue/i }));
    await user.type(
      screen.getByLabelText(/^title/i),
      'Guard double click submission',
    );
    await user.type(
      screen.getByLabelText(/^summary/i),
      'Ensure submitting the form twice rapidly creates exactly one issue.',
    );

    const submitButton = screen.getByRole('button', { name: /create issue/i });
    fireEvent.click(submitButton);
    fireEvent.click(submitButton);

    expect(
      screen.getAllByText('Guard double click submission'),
    ).toHaveLength(1);
    expect(screen.getByText(/assignee: unassigned/i)).toBeInTheDocument();
  });

  it('R9: focuses search on "/" outside inputs and restores focus after closing modal with Escape', async () => {
    const user = userEvent.setup();
    render(<App />);

    const searchInput = screen.getByLabelText(/search/i);
    await user.keyboard('/');
    expect(searchInput).toHaveFocus();

    const newIssueBtn = screen.getByRole('button', { name: /new issue/i });
    await user.click(newIssueBtn);
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => {
      expect(newIssueBtn).toHaveFocus();
    });
  });

  it('R11: renders unbroken 60+ char titles cleanly inside cards', async () => {
    const user = userEvent.setup();
    const longTitle = 'A'.repeat(75);
    render(<App />);

    await user.click(screen.getByRole('button', { name: /new issue/i }));
    await user.type(screen.getByLabelText(/^title/i), longTitle);
    await user.type(
      screen.getByLabelText(/^summary/i),
      'Verifying long unbroken strings wrap cleanly without breaking grid layout.',
    );
    await user.click(screen.getByRole('button', { name: /create issue/i }));

    const heading = screen.getByRole('heading', { level: 3, name: longTitle });
    expect(heading).toHaveClass('issue-title');
  });
});
