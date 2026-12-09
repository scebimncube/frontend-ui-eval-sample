import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  PRIORITY_LABELS,
  type IssuePriority,
  type NewIssueInput,
} from '../types';

interface CreateItemModalProps {
  readonly onClose: () => void;
  readonly onCreate: (input: NewIssueInput) => void;
}

interface ValidationErrors {
  title?: string;
  summary?: string;
}

const PRIORITIES: readonly IssuePriority[] = ['critical', 'high', 'medium', 'low'];

function validate(title: string, summary: string): ValidationErrors {
  const errors: ValidationErrors = {};
  const trimmedTitle = title.trim();
  const trimmedSummary = summary.trim();

  if (trimmedTitle.length < 5) {
    errors.title = 'Title must be at least 5 characters.';
  } else if (trimmedTitle.length > 120) {
    errors.title = 'Title must be 120 characters or fewer.';
  }

  if (trimmedSummary.length < 10) {
    errors.summary = 'Summary must be at least 10 characters.';
  }

  return errors;
}

export function CreateItemModal({ onClose, onCreate }: CreateItemModalProps) {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [priority, setPriority] = useState<IssuePriority>('medium');
  const [assignee, setAssignee] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const titleInputRef = useRef<HTMLInputElement | null>(null);
  const submittedRef = useRef(false);

  useEffect(() => {
    titleInputRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submittedRef.current) {
      return;
    }

    const nextErrors = validate(title, summary);
    if (nextErrors.title || nextErrors.summary) {
      setErrors(nextErrors);
      return;
    }

    submittedRef.current = true;
    onCreate({
      title: title.trim(),
      summary: summary.trim(),
      priority,
      assignee: assignee.trim() || 'Unassigned',
    });
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-issue-heading"
      >
        <div className="modal-header">
          <h2 id="create-issue-heading">Create New Issue</h2>
          <button
            type="button"
            className="btn btn-secondary"
            aria-label="Close modal"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          <label className="field-label" htmlFor="new-issue-title">
            Title *
            <input
              ref={titleInputRef}
              id="new-issue-title"
              type="text"
              className="text-input"
              value={title}
              aria-invalid={errors.title ? 'true' : 'false'}
              aria-describedby={errors.title ? 'title-error' : undefined}
              onChange={(event) => {
                setTitle(event.target.value);
                if (errors.title) {
                  setErrors((prev) => ({ ...prev, title: undefined }));
                }
              }}
            />
            {errors.title && (
              <p id="title-error" className="error-text" role="alert">
                {errors.title}
              </p>
            )}
          </label>

          <label className="field-label" htmlFor="new-issue-summary">
            Summary *
            <textarea
              id="new-issue-summary"
              rows={3}
              className="textarea-input"
              value={summary}
              aria-invalid={errors.summary ? 'true' : 'false'}
              aria-describedby={errors.summary ? 'summary-error' : undefined}
              onChange={(event) => {
                setSummary(event.target.value);
                if (errors.summary) {
                  setErrors((prev) => ({ ...prev, summary: undefined }));
                }
              }}
            />
            {errors.summary && (
              <p id="summary-error" className="error-text" role="alert">
                {errors.summary}
              </p>
            )}
          </label>

          <label className="field-label" htmlFor="new-issue-priority">
            Priority
            <select
              id="new-issue-priority"
              className="select-input"
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value as IssuePriority)
              }
            >
              {PRIORITIES.map((option) => (
                <option key={option} value={option}>
                  {PRIORITY_LABELS[option]}
                </option>
              ))}
            </select>
          </label>

          <label className="field-label" htmlFor="new-issue-assignee">
            Assignee (optional)
            <input
              id="new-issue-assignee"
              type="text"
              className="text-input"
              placeholder="Leave blank for Unassigned"
              value={assignee}
              onChange={(event) => setAssignee(event.target.value)}
            />
          </label>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Issue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
