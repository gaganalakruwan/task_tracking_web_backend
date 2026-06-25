'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

interface Member {
  user: { id: string; name: string; email: string };
  role: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface ManageMembersModalProps {
  projectId: string;
  onClose: () => void;
}

export function ManageMembersModal({ projectId, onClose }: ManageMembersModalProps) {
  const [members, setMembers] = useState<Member[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<Member[]>(`/projects/${projectId}/members`),
      api.get<User[]>('/users'),
    ]).then(([m, u]) => {
      setMembers(m);
      setAllUsers(u);
    }).catch(() => {});
  }, [projectId]);

  const memberIds = new Set(members.map((m) => m.user.id));
  const nonMembers = allUsers.filter((u) => u.role === 'MEMBER' && !memberIds.has(u.id));

  const handleAdd = async () => {
    if (!selectedUserId) return;
    setAdding(true);
    setError(null);
    try {
      const newMember = await api.post<Member>(`/projects/${projectId}/members`, {
        userId: selectedUserId,
        role: 'MEMBER',
      });
      setMembers((prev) => [...prev, newMember]);
      setSelectedUserId('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add member');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-[8px] shadow-xl w-full max-w-md mx-4 p-6 z-10 max-h-[90vh] overflow-y-auto">
        <h2 className="text-[22px] font-semibold text-slate-900 mb-4">Manage Members</h2>

        {/* Current members */}
        <div className="mb-5">
          <p className="text-[13px] font-semibold uppercase text-slate-400 mb-2">Current Members</p>
          {members.length === 0 ? (
            <p className="text-[13px] text-slate-500">No members yet.</p>
          ) : (
            <ul className="space-y-2">
              {members.map((m) => (
                <li key={m.user.id} className="flex items-center justify-between bg-slate-50 rounded-[6px] px-3 py-2">
                  <div>
                    <p className="text-[15px] font-medium text-slate-800">{m.user.name}</p>
                    <p className="text-[13px] text-slate-400">{m.user.email}</p>
                  </div>
                  <span className={`text-[13px] px-2 py-0.5 rounded-full font-medium ${
                    m.role === 'MANAGER'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    {m.role}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Add member */}
        {nonMembers.length > 0 && (
          <div>
            <p className="text-[13px] font-semibold uppercase text-slate-400 mb-2">Add Member</p>
            <div className="mb-2">
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="w-full border border-slate-300 rounded-[6px] px-3 py-2 text-[15px] focus:outline-none focus:ring-2 focus:ring-primary bg-white"
              >
                <option value="">Select a user…</option>
                {nonMembers.map((u) => (
                  <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                ))}
              </select>
            </div>
            {error && <p className="text-danger text-[13px] mb-2">{error}</p>}
            <button
              onClick={handleAdd}
              disabled={!selectedUserId || adding}
              className="w-full bg-primary hover:bg-primary-dark text-white font-medium rounded-[6px] py-2 text-[15px] disabled:opacity-50 transition-colors"
            >
              {adding ? 'Adding…' : 'Add to Project'}
            </button>
          </div>
        )}

        {nonMembers.length === 0 && allUsers.length > 0 && (
          <p className="text-[13px] text-slate-400">All registered users are already members.</p>
        )}

        <button
          onClick={onClose}
          className="mt-4 w-full border border-slate-300 rounded-[6px] py-2 text-[15px] text-slate-700 hover:bg-slate-50 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}
