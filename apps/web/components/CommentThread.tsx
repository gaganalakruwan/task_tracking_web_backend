'use client';

import { useState } from 'react';
import { api } from '@/lib/api';

interface Comment {
  id: string;
  body: string;
  createdAt: string;
  author: { name: string };
}

interface CommentThreadProps {
  taskId: string;
  comments: Comment[];
  onCommentAdded: (comment: Comment) => void;
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export function CommentThread({ taskId, comments, onCommentAdded }: CommentThreadProps) {
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;

    setSubmitting(true);
    setError(null);

    try {
      const comment = await api.post<Comment>(`/tasks/${taskId}/comments`, { body });
      onCommentAdded(comment);
      setBody('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h3 className="text-[22px] font-semibold text-slate-900 mb-4">
        Comments ({comments.length})
      </h3>

      {comments.length === 0 && (
        <p className="text-slate-500 text-[15px] mb-6">No comments yet. Be the first!</p>
      )}

      <div className="space-y-3 mb-6">
        {comments.map((c) => (
          <div key={c.id} className="bg-slate-50 rounded-[8px] p-4 border border-slate-200">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[15px] font-medium text-slate-800">{c.author.name}</span>
              <span className="text-[13px] text-slate-400">{formatDateTime(c.createdAt)}</span>
            </div>
            <p className="text-[15px] text-slate-700">{c.body}</p>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Add a comment…"
          rows={3}
          className="w-full border border-slate-300 rounded-[6px] px-3 py-2 text-[15px] focus:outline-none focus:ring-2 focus:ring-primary resize-none"
        />
        {error && <p className="text-danger text-[13px]">{error}</p>}
        <button
          type="submit"
          disabled={submitting || !body.trim()}
          className="bg-primary hover:bg-primary-dark text-white font-medium rounded-[6px] px-4 py-2 text-[15px] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {submitting ? 'Posting…' : 'Add Comment'}
        </button>
      </form>
    </div>
  );
}
