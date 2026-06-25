'use client';

import { useState, useCallback } from 'react';
import useSWR from 'swr';
import { useRouter, useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { CommentThread } from '@/components/CommentThread';

interface Comment {
  id: string;
  body: string;
  createdAt: string;
  author: { name: string };
}

interface TaskDetail {
  id: string;
  title: string;
  description: string | null;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate: string | null;
  startedAt: string | null;
  completedAt: string | null;
  assignee: { id: string; name: string } | null;
  comments: Comment[];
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
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function TaskDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [localComments, setLocalComments] = useState<Comment[] | null>(null);

  const { data: task, error, isLoading } = useSWR<TaskDetail>(
    `/tasks/${params.id}`,
    (path: string) => api.get<TaskDetail>(path),
  );

  const comments = localComments ?? task?.comments ?? [];

  const handleCommentAdded = useCallback((comment: Comment) => {
    setLocalComments((prev) => [...(prev ?? task?.comments ?? []), comment]);
  }, [task?.comments]);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <button
          onClick={() => router.back()}
          className="text-primary text-[15px] hover:text-primary-dark hover:underline"
        >
          ← Back to tasks
        </button>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        {isLoading && (
          <div className="space-y-4">
            <div className="h-8 w-2/3 bg-slate-200 rounded animate-pulse" />
            <div className="h-4 w-1/3 bg-slate-200 rounded animate-pulse" />
            <div className="h-24 bg-slate-200 rounded-[8px] animate-pulse" />
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-[8px] p-6 text-center">
            <p className="text-danger text-[15px]">Failed to load task.</p>
            <button
              onClick={() => window.location.reload()}
              className="text-[13px] text-primary hover:underline mt-1"
            >
              Retry
            </button>
          </div>
        )}

        {!isLoading && !error && task && (
          <>
            <div className="bg-white rounded-[8px] border border-slate-200 p-6 mb-6">
              <h1 className="text-[28px] font-bold text-slate-900 mb-3">{task.title}</h1>

              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className={`text-[13px] px-3 py-1 rounded-full font-medium ${STATUS_STYLES[task.status]}`}>
                  {STATUS_LABELS[task.status]}
                </span>
                <span className={`text-[13px] px-3 py-1 rounded-full font-medium ${PRIORITY_STYLES[task.priority]}`}>
                  {task.priority}
                </span>
              </div>

              <dl className="grid grid-cols-2 gap-3 mb-4 text-[15px]">
                <div>
                  <dt className="text-[13px] text-slate-400 uppercase font-semibold">Assignee</dt>
                  <dd className="text-slate-800 mt-0.5">{task.assignee?.name ?? 'Unassigned'}</dd>
                </div>
                <div>
                  <dt className="text-[13px] text-slate-400 uppercase font-semibold">Due Date</dt>
                  <dd className="text-slate-800 mt-0.5">{formatDate(task.dueDate)}</dd>
                </div>
                <div>
                  <dt className="text-[13px] text-slate-400 uppercase font-semibold">Started At</dt>
                  <dd className="text-slate-800 mt-0.5">{formatDateTime(task.startedAt)}</dd>
                </div>
                <div>
                  <dt className="text-[13px] text-slate-400 uppercase font-semibold">Completed At</dt>
                  <dd className="text-slate-800 mt-0.5">{formatDateTime(task.completedAt)}</dd>
                </div>
              </dl>

              {task.description ? (
                <div>
                  <p className="text-[13px] text-slate-400 uppercase font-semibold mb-1">Description</p>
                  <p className="text-[15px] text-slate-700 whitespace-pre-wrap">{task.description}</p>
                </div>
              ) : (
                <p className="text-[15px] text-slate-400 italic">No description provided.</p>
              )}
            </div>

            <div className="bg-white rounded-[8px] border border-slate-200 p-6">
              <CommentThread
                taskId={task.id}
                comments={comments}
                onCommentAdded={handleCommentAdded}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
