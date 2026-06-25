'use client';

export interface Filters {
  status: string;
  priority: string;
  assigneeId: string;
}

interface Assignee {
  id: string;
  name: string;
}

interface TaskFiltersProps {
  filters: Filters;
  assignees: Assignee[];
  onChange: (filters: Filters) => void;
  hideAssigneeFilter?: boolean;
}

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'TODO', label: 'To Do' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'DONE', label: 'Done' },
];

const PRIORITY_OPTIONS = [
  { value: '', label: 'All Priorities' },
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
];

const selectClass =
  'border border-slate-300 rounded-[6px] px-3 py-1.5 text-[15px] bg-white focus:outline-none focus:ring-2 focus:ring-primary';

export function TaskFilters({ filters, assignees, onChange, hideAssigneeFilter }: TaskFiltersProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <select
        value={filters.status}
        onChange={(e) => onChange({ ...filters, status: e.target.value })}
        className={selectClass}
      >
        {STATUS_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>

      <select
        value={filters.priority}
        onChange={(e) => onChange({ ...filters, priority: e.target.value })}
        className={selectClass}
      >
        {PRIORITY_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>

      {!hideAssigneeFilter && (
        <select
          value={filters.assigneeId}
          onChange={(e) => onChange({ ...filters, assigneeId: e.target.value })}
          className={selectClass}
        >
          <option value="">All Assignees</option>
          {assignees.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
      )}
    </div>
  );
}
