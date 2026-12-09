# UI Task Prompt: Incident Triage Board

## Objective
Build a responsive, accessible **Incident Triage Board** in **React + TypeScript** that allows an operations team to search, filter, create, and update incoming technical issues across three workflow stages (`Open`, `In Progress`, `Resolved`).

---

## Functional Requirements

### 1. Board Layout & Columns
- Render three distinct status columns in order: **Open**, **In Progress**, and **Resolved**.
- Each column header must display the column name and the count of currently visible items in that column.
- When a column has `0` visible items, render a clear empty placeholder (e.g., *"No items in this column"*) instead of collapsing the column.
- On viewports `>= 900px`, display the three columns side-by-side in a 3-column grid. On narrower viewports, stack them vertically with no horizontal page overflow.

### 2. Multi-Facet Filtering & Search
- Provide a filter toolbar above the board containing:
  - A **search input** that filters items case-insensitively by `title`, `summary`, or `assignee`.
  - A **priority dropdown** (`All Priorities`, `Critical`, `High`, `Medium`, `Low`).
  - A **status dropdown** (`All Statuses`, `Open`, `In Progress`, `Resolved`).
  - A live summary count showing `"Showing X of Y issues"` inside an `aria-live="polite"` region.
  - A **"Clear filters"** button that appears whenever any filter/search is active and resets all filters in one click.
- Pressing `/` while not focused inside an input, textarea, or select must focus the search input.
- If active filters match `0` items across the entire board, render a global empty-results banner with a **"Reset filters"** button.

### 3. Issue Cards & Status Transitions
- Each issue card must display:
  - Title (wrapped cleanly without overflowing card width, even for unbroken 60+ character strings)
  - Priority badge (`Critical`, `High`, `Medium`, `Low`)
  - Summary text and Assignee name
  - A **status selector** (or explicit action buttons) allowing the user to move the issue directly to any of the three statuses (`Open`, `In Progress`, `Resolved`).
- Changing an item's status must immediately move the card to the target column and update column counts without losing active filters.

### 4. Create Issue Modal
- Provide a **"New Issue"** button in the header that opens an accessible modal (`role="dialog"`, `aria-modal="true"`).
- Form fields:
  - **Title** (required; after trimming whitespace, must be at least 5 characters and at most 120 characters)
  - **Summary** (required; after trimming whitespace, must be at least 10 characters)
  - **Priority** (`Critical` | `High` | `Medium` | `Low`, default `Medium`)
  - **Assignee** (optional; defaults to `"Unassigned"` when left blank)
- Validation behavior:
  - Submitting invalid or whitespace-only inputs must show field-specific inline error messages linked via `aria-describedby` / `aria-invalid="true"` and **must not** close the modal or create an item.
  - Submitting valid input creates the issue in the **Open** column, closes the modal, and resets form fields for the next open.
  - Guard against duplicate creation on rapid double-clicks of the submit button.
- Dismissal behavior:
  - Pressing `Escape` or clicking the Close/Cancel button closes the modal cleanly and returns focus to the **"New Issue"** trigger button.

### 5. Persistence & Resilience
- Persist issue state to `localStorage` under a dedicated key (`triage-board-items-v1`).
- If `localStorage` contains malformed JSON or invalid data—or throws a storage error—gracefully fall back to the default seed dataset without crashing.

---

## Technical Constraints
- Use **React** and **TypeScript** with `"strict": true` enabled.
- Do **not** use `any` or suppress TypeScript errors (`@ts-ignore` / `@ts-expect-error`).
- Do **not** rely on heavy third-party component or state libraries; keep dependencies minimal.

## Non-Goals
- Backend API integration or authentication.
- Drag-and-drop reordering within the same column.
