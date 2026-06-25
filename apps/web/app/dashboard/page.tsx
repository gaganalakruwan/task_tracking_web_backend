'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { getCurrentUser, canManageProjects, type UserRole } from '@/lib/user';
import { Sidebar } from '@/components/Sidebar';
import { MobileSidebar } from '@/components/MobileSidebar';
import { TaskList } from '@/components/TaskList';
import { CreateProjectModal } from '@/components/CreateProjectModal';
import { CreateTaskModal } from '@/components/CreateTaskModal';
import { ManageMembersModal } from '@/components/ManageMembersModal';

interface Project {
  id: string;
  name: string;
  description: string | null;
}

export default function DashboardPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [taskListKey, setTaskListKey] = useState(0);
  const [userRole, setUserRole] = useState<UserRole | undefined>(undefined);

  useEffect(() => {
    setUserRole(getCurrentUser()?.role);
  }, []);

  const [currentUserId, setCurrentUserId] = useState<string | undefined>(undefined);

  useEffect(() => {
    const user = getCurrentUser();
    setCurrentUserId(user?.sub);
  }, []);

  const userCanCreate = canManageProjects(userRole);

  const { data: projects, error, isLoading, mutate } = useSWR<Project[]>(
    '/projects',
    (path: string) => api.get<Project[]>(path),
    {
      onSuccess: (data) => {
        if (data.length > 0 && !activeProjectId) {
          setActiveProjectId(data[0].id);
        }
      },
    },
  );

  const activeProject = projects?.find((p) => p.id === activeProjectId);

  const handleProjectCreated = (project: Project) => {
    mutate([...(projects ?? []), project], false);
    setActiveProjectId(project.id);
    setShowProjectModal(false);
  };

  const handleTaskCreated = () => {
    setShowTaskModal(false);
    setTaskListKey((k) => k + 1);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden md:flex">
        <Sidebar
          projects={projects ?? []}
          activeProjectId={activeProjectId}
          onSelectProject={setActiveProjectId}
          canCreate={userCanCreate}
          onNewProject={() => setShowProjectModal(true)}
        />
      </div>

      {/* Mobile sidebar drawer */}
      <MobileSidebar
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        projects={projects ?? []}
        activeProjectId={activeProjectId}
        onSelectProject={setActiveProjectId}
        canCreate={userCanCreate}
        onNewProject={() => { setMobileOpen(false); setShowProjectModal(true); }}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center gap-3 px-6 py-4 bg-white border-b border-slate-200 flex-shrink-0">
          <button
            onClick={() => setMobileOpen(true)}
            className="md:hidden p-1 rounded text-slate-500 hover:text-slate-900"
            aria-label="Open menu"
          >
            ☰
          </button>
          <h2 className="text-[22px] font-semibold text-slate-900 flex-1">
            {isLoading ? 'Loading…' : activeProject?.name ?? 'Select a project'}
          </h2>
          {userCanCreate && activeProjectId && (
            <>
              <button
                onClick={() => setShowMembersModal(true)}
                className="border border-slate-300 text-slate-600 hover:bg-slate-50 text-[15px] font-medium px-4 py-2 rounded-[6px] transition-colors"
              >
                Members
              </button>
              <button
                onClick={() => setShowTaskModal(true)}
                className="bg-primary hover:bg-primary-dark text-white text-[15px] font-medium px-4 py-2 rounded-[6px] transition-colors"
              >
                + Add Task
              </button>
            </>
          )}
          {userCanCreate && (
            <button
              onClick={() => setShowProjectModal(true)}
              className="border border-primary text-primary hover:bg-primary hover:text-white text-[15px] font-medium px-4 py-2 rounded-[6px] transition-colors"
            >
              + New Project
            </button>
          )}
        </header>

        {/* Body */}
        <main className="flex-1 overflow-y-auto p-6">
          {isLoading && (
            <div className="space-y-3">
              <div className="h-8 w-48 bg-slate-100 rounded animate-pulse" />
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-slate-100 rounded-[8px] animate-pulse" />
              ))}
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-[8px] p-6 text-center">
              <p className="text-danger text-[15px]">Failed to load projects.</p>
              <button
                onClick={() => window.location.reload()}
                className="text-[13px] text-primary hover:underline mt-1"
              >
                Retry
              </button>
            </div>
          )}

          {!isLoading && !error && projects?.length === 0 && (
            <div className="text-center py-16">
              <p className="text-slate-500 text-[15px]">No projects yet.</p>
              {userCanCreate && (
                <button
                  onClick={() => setShowProjectModal(true)}
                  className="mt-3 text-primary text-[15px] hover:underline"
                >
                  Create your first project
                </button>
              )}
            </div>
          )}

          {!isLoading && !error && activeProjectId && (
            <TaskList
              key={taskListKey}
              projectId={activeProjectId}
              canEdit={userCanCreate}
              lockedAssigneeId={userRole === 'MEMBER' ? currentUserId : undefined}
            />
          )}
        </main>
      </div>

      {showProjectModal && (
        <CreateProjectModal
          onClose={() => setShowProjectModal(false)}
          onCreated={handleProjectCreated}
        />
      )}

      {showTaskModal && activeProjectId && (
        <CreateTaskModal
          projectId={activeProjectId}
          onClose={() => setShowTaskModal(false)}
          onCreated={handleTaskCreated}
        />
      )}

      {showMembersModal && activeProjectId && (
        <ManageMembersModal
          projectId={activeProjectId}
          onClose={() => setShowMembersModal(false)}
        />
      )}
    </div>
  );
}
