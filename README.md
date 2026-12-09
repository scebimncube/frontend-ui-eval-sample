# Frontend UI Evaluation Sample — Incident Triage Board

A self-contained **React + TypeScript** frontend evaluation benchmark demonstrating grounded task authoring, reference implementation, objective pass/fail rubric design, and automated verification.

Built by **Scebi Mncube** (`S.M Web & Automations`).

![Incident Triage Board Preview](./docs/screenshot.png)

---

## Why This Repo Exists

Evaluating AI models (or engineering candidates) on frontend work requires more than vague prompts like *"build a dashboard."* Reliable evaluation needs:

1. **An unambiguous task specification** ([`PROMPT.md`](./PROMPT.md)) covering layout, interactions, edge cases, and non-goals.
2. **A deterministic, strict-TypeScript reference solution** ([`solution/`](./solution/)) that satisfies every requirement cleanly without shortcuts.
3. **An atomic, binary pass/fail rubric** ([`RUBRIC.md`](./RUBRIC.md)) that two independent reviewers can grade consistently—plus documented common AI failure modes.
4. **Automated tests** ([`solution/src/__tests__/TriageBoard.test.tsx`](./solution/src/__tests__/TriageBoard.test.tsx)) mapped directly to rubric IDs (`R1`–`R12`).

---

## Repository Structure

```text
frontend-ui-eval-sample/
├── .github/
│   └── workflows/
│       └── ci.yml                         # GitHub Actions CI (typecheck, Vitest, build)
├── README.md                              # Overview and setup instructions
├── PROMPT.md                              # Grounded UI task specification
├── RUBRIC.md                              # Objective pass/fail grading rubric & failure modes
└── solution/                              # Reference React + TypeScript implementation
    ├── index.html
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── types.ts                       # Strict TypeScript domain types (zero `any`)
        ├── styles.css                     # Responsive layout & accessible focus styles
        ├── data/
        │   └── seedItems.ts               # Deterministic initial dataset
        ├── utils/
        │   └── filterItems.ts             # Pure filtering & count helpers
        ├── components/
        │   ├── FilterBar.tsx              # Search, priority filter, active count, reset CTA
        │   ├── ItemCard.tsx               # Triage card with status transitions & overflow handling
        │   ├── CreateItemModal.tsx        # Validated modal with keyboard/Escape & double-submit guard
        │   └── TriageBoard.tsx            # Main board orchestrating state & persistence
        └── __tests__/
            └── TriageBoard.test.tsx       # Automated verification mapped to RUBRIC.md
```

---

## Quick Start

```bash
cd solution
npm install
npm run dev
```

### Run Automated Verification (Vitest, Playwright E2E & Typecheck)

```bash
cd solution
npm test
npm run test:e2e
npm run typecheck
npm run build
```

---

## Key Frontend & Evaluation Details Covered

- **Strict TypeScript** (`strict: true`, discriminated unions for statuses and priorities, zero `any`).
- **Multi-facet filtering** combining live case-insensitive search, priority filter, and status filter with live result counts (`aria-live="polite"`) and one-click filter reset.
- **Accessible modal workflow** with validation (required title, minimum length, trimmed whitespace), `Escape` key dismissal, focus management, and duplicate-submission protection.
- **Edge-case resilience:** empty search results state, empty column placeholders, long-word wrapping without horizontal overflow, and safe `localStorage` fallback when storage is unavailable or corrupted.
