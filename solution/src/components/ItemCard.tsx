import {
  PRIORITY_LABELS,
  STATUS_COLUMNS,
  type IssueStatus,
  type TriageItem,
} from '../types';

interface ItemCardProps {
  readonly item: TriageItem;
  readonly onStatusChange: (id: string, nextStatus: IssueStatus) => void;
}

export function ItemCard({ item, onStatusChange }: ItemCardProps) {
  const selectId = `status-select-${item.id}`;

  return (
    <article className="issue-card" data-testid={`issue-card-${item.id}`}>
      <div className="card-top">
        <span className="issue-id">{item.id}</span>
        <span className={`priority-badge priority-${item.priority}`}>
          {PRIORITY_LABELS[item.priority]}
        </span>
      </div>

      <h3 className="issue-title">{item.title}</h3>
      <p className="issue-summary">{item.summary}</p>

      <div className="card-footer">
        <span className="assignee-text">Assignee: {item.assignee}</span>

        <label className="field-label" htmlFor={selectId}>
          Move status
          <select
            id={selectId}
            className="select-input"
            aria-label={`Status for ${item.title}`}
            value={item.status}
            onChange={(event) =>
              onStatusChange(item.id, event.target.value as IssueStatus)
            }
          >
            {STATUS_COLUMNS.map((col) => (
              <option key={col.key} value={col.key}>
                {col.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </article>
  );
}
