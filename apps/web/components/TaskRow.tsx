'use client';

import { useRouter } from 'next/navigation';

export interface TaskRowData {
  id: string;
  title: string;
  description: string | null;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  assignee: { id: string; name: string } | null;
  dueDate: string | null;
}

const STATUS_STYLES: Record<string, string> = {
  TODO: 'bg-slate-100 text-slate-600',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  DONE: 'bg-green-100 text-green-700',
};

const STATUS_LABELS: Record<string, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  DONE: 'Done',
};

const PRIORITY_STYLES: Record<string, string> = {
  LOW: 'bg-slate-100 text-slate-600',
  MEDIUM: 'bg-amber-100 text-amber-700',
  HIGH: 'bg-red-100 text-red-600',
};

function formatDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

interface TaskRowProps {
  task: TaskRowData;
  canEdit?: boolean;
  onEdit?: (task: TaskRowData) => void;
}

export function TaskRow({ task, canEdit, onEdit }: TaskRowProps) {
  const router = useRouter();

  return (
    <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-[8px] hover:border-primary hover:shadow-sm transition-all">
      <button
        onClick={() => router.push(`/tasks/${task.id}`)}
        className="flex-1 text-left flex items-center gap-4 px-4 py-3 min-w-0"
      >
        <div className="flex-1 min-w-0">
          <p className="text-[15px] font-medium text-slate-900 truncate">{task.title}</p>
          <p className="text-[13px] text-slate-500 mt-0.5">
            {task.assignee?.name ?? 'Unassigned'} · Due {formatDate(task.dueDate)}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={`text-[13px] px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[task.status]}`}>
            {STATUS_LABELS[task.status]}
          </span>
          <span className={`text-[13px] px-2 py-0.5 rounded-full font-medium ${PRIORITY_STYLES[task.priority]}`}>
            {task.priority}
          </span>
        </div>
      </button>
      {canEdit && onEdit && (
        <button
          onClick={(e) => { e.stopPropagation(); onEdit(task); }}
          className="px-3 py-3 text-slate-400 hover:text-primary transition-colors flex-shrink-0 text-[13px] font-medium"
          title="Edit task"
        >
          Edit
        </button>
      )}
    </div>
  );
}
