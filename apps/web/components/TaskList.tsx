'use client';

import { useState, useMemo } from 'react';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { TaskRow, type TaskRowData } from './TaskRow';
import { TaskFilters } from './TaskFilters';
import { EditTaskModal } from './EditTaskModal';
import type { Filters } from './TaskFilters';

interface TasksResponse {
  data: TaskRowData[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface TaskListProps {
  projectId: string;
  canEdit?: boolean;
  lockedAssigneeId?: string;
}

const LIMIT = 10;

export function TaskList({ projectId, canEdit, lockedAssigneeId }: TaskListProps) {
  const [filters, setFilters] = useState<Filters>({ status: '', priority: '', assigneeId: '' });
  const [page, setPage] = useState(1);
  const [editingTask, setEditingTask] = useState<TaskRowData | null>(null);
  const [localUpdates, setLocalUpdates] = useState<Record<string, TaskRowData>>({});

  const effectiveAssigneeId = lockedAssigneeId ?? filters.assigneeId;

  const query = useMemo(() => {
    const params = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
    if (filters.status) params.set('status', filters.status);
    if (filters.priority) params.set('priority', filters.priority);
    if (effectiveAssigneeId) params.set('assigneeId', effectiveAssigneeId);
    return params.toString();
  }, [filters, page, effectiveAssigneeId]);

  const { data, error, isLoading } = useSWR<TasksResponse>(
    `/projects/${projectId}/tasks?${query}`,
    (path: string) => api.get<TasksResponse>(path),
  );

  const handleFilterChange = (newFilters: Filters) => {
    setFilters(newFilters);
    setPage(1);
  };

  const handleTaskUpdated = (updated: TaskRowData) => {
    setLocalUpdates((prev) => ({ ...prev, [updated.id]: updated }));
    setEditingTask(null);
  };

  const tasks = data?.data.map((t) => localUpdates[t.id] ?? t) ?? [];

  const assignees = useMemo(() => {
    const seen = new Map<string, string>();
    data?.data.forEach((t) => {
      if (t.assignee) seen.set(t.assignee.id, t.assignee.name);
    });
    return Array.from(seen.entries()).map(([id, name]) => ({ id, name }));
  }, [data]);

  return (
    <div className="flex flex-col gap-4">
      <TaskFilters
        filters={filters}
        assignees={assignees}
        onChange={handleFilterChange}
        hideAssigneeFilter={!!lockedAssigneeId}
      />

      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-slate-100 rounded-[8px] animate-pulse" />
          ))}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-[8px] p-4 text-center">
          <p className="text-danger text-[15px]">Failed to load tasks.</p>
          <button onClick={() => window.location.reload()} className="text-[13px] text-primary hover:underline mt-1">
            Retry
          </button>
        </div>
      )}

      {!isLoading && !error && tasks.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-[8px] p-8 text-center">
          <p className="text-slate-500 text-[15px]">No tasks found.</p>
          <p className="text-[13px] text-slate-400 mt-1">Try changing the filters above.</p>
        </div>
      )}

      {!isLoading && !error && tasks.length > 0 && (
        <>
          <div className="space-y-2">
            {tasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                canEdit={canEdit}
                onEdit={setEditingTask}
              />
            ))}
          </div>

          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 text-[15px] border border-slate-300 rounded-[6px] disabled:opacity-40 hover:bg-slate-50 transition-colors"
              >
                ← Previous
              </button>
              <span className="text-[13px] text-slate-500">
                Page {data.page} of {data.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                disabled={page === data.totalPages}
                className="px-4 py-2 text-[15px] border border-slate-300 rounded-[6px] disabled:opacity-40 hover:bg-slate-50 transition-colors"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}

      {editingTask && (
        <EditTaskModal
          task={editingTask}
          projectId={projectId}
          onClose={() => setEditingTask(null)}
          onUpdated={handleTaskUpdated}
        />
      )}
    </div>
  );
}
