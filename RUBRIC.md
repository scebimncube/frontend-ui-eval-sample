# Evaluation Rubric — Incident Triage Board

Each criterion is scored **PASS (1)** or **FAIL (0)** based on observable behavior in the running app, automated tests, and source code. Ambiguous partial credit is avoided so independent reviewers reach the same score.

---

## 1. Functional Correctness (40 pts)

| ID | Criterion | Verification Method | Weight |
| :--- | :--- | :--- | :---: |
| **R1** | **Three ordered columns with live counts:** Renders `Open`, `In Progress`, and `Resolved` in order, each showing the exact count of currently visible cards. | Inspect DOM / Test `R1` | 10 |
| **R2** | **Combined search + dropdown filtering:** Search matches `title`, `summary`, and `assignee` case-insensitively and composes accurately with Priority and Status dropdowns. | Type mixed-case query + select priority / Test `R2` | 10 |
| **R3** | **Direct status transition:** Moving a card from `Open` → `In Progress` → `Resolved` moves it to the target column immediately and updates both column counts. | Change card status control / Test `R3` | 10 |
| **R4** | **Valid issue creation:** Submitting valid fields adds a new card to `Open`, closes the modal, and persists across page reload via `localStorage`. | Fill form, submit, reload / Test `R4` | 10 |

---

## 2. Edge Cases & State Integrity (30 pts)

| ID | Criterion | Verification Method | Weight |
| :--- | :--- | :--- | :---: |
| **R5** | **Strict form validation:** Empty, whitespace-only, or too-short `Title` (<5 chars) / `Summary` (<10 chars) shows inline field errors, sets `aria-invalid="true"`, and blocks submission. | Submit invalid inputs / Test `R5` | 8 |
| **R6** | **Global & per-column empty states:** Columns with `0` cards display an explicit placeholder; a search matching `0` items renders a global empty-results state with a working **Reset filters** CTA. | Search `"zzzz-no-match"` + click reset / Test `R6` | 8 |
| **R7** | **Corrupted `localStorage` recovery:** Pre-seeding `triage-board-items-v1` with invalid JSON (`"{broken"`) or wrong schema falls back safely to default seed items without throwing. | Corrupt storage before mount / Test `R7` | 7 |
| **R8** | **Duplicate-submit guard & default assignee:** Rapid double-click on submit creates only **one** issue; blank assignee defaults cleanly to `"Unassigned"`. | Trigger rapid clicks with blank assignee / Test `R8` | 7 |

---

## 3. Accessibility & UX Polish (20 pts)

| ID | Criterion | Verification Method | Weight |
| :--- | :--- | :--- | :---: |
| **R9** | **Keyboard shortcuts & modal semantics:** Pressing `/` focuses search (when not already typing in a field); modal uses `role="dialog"` + `aria-modal="true"`; pressing `Escape` closes it and restores focus to **"New Issue"**. | Keyboard-only walkthrough / Test `R9` | 8 |
| **R10** | **Live result announcement & Clear filters:** `"Showing X of Y issues"` updates inside `aria-live="polite"`; **Clear filters** appears only when filters are active and resets all controls. | Filter + clear / Test `R10` | 6 |
| **R11** | **Layout & overflow safety:** Responsive 3-column desktop (`>=900px`) / stacked mobile layout; unbroken 60+ char titles wrap via `overflow-wrap: anywhere` without causing horizontal overflow. | Inspect CSS + long-string card / Test `R11` | 6 |

---

## 4. Code & TypeScript Quality (10 pts)

| ID | Criterion | Verification Method | Weight |
| :--- | :--- | :--- | :---: |
| **R12** | **Strict TypeScript hygiene:** `tsc --noEmit` passes with `"strict": true`; zero occurrences of `any`, `@ts-ignore`, or `@ts-expect-error` in `src/`. | Run `npm run typecheck` + static grep | 10 |

---

## Common AI Failure Modes (Reviewer Checklist)

When evaluating model-generated solutions for this task, watch closely for these recurring defects:
1. **Un-trimmed length validation:** Checking `title.length >= 5` without `.trim()`, allowing `"     "` to pass validation.
2. **Global `/` shortcut hijacking inputs:** Attaching a `window` `keydown` listener for `/` without checking `document.activeElement`, breaking typing `/` inside the modal summary field.
3. **Uncaught `JSON.parse` crash:** Reading `localStorage` directly inside `useState` without `try/catch` or shape validation, resulting in a white screen on corrupted storage.
4. **Stale column counts:** Displaying total unfiltered counts in column headers instead of filtered visible counts.
5. **Modal focus leak:** Closing the modal on `Escape` without restoring focus to the triggering **"New Issue"** button.
