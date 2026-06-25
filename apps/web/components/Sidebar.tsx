'use client';

import { useRouter } from 'next/navigation';
import { auth } from '@/lib/auth';

interface Project {
  id: string;
  name: string;
}

interface SidebarProps {
  projects: Project[];
  activeProjectId: string | null;
  onSelectProject: (id: string) => void;
  onMenuClick?: () => void;
  canCreate?: boolean;
  onNewProject?: () => void;
}

export function Sidebar({ projects, activeProjectId, onSelectProject, onMenuClick, canCreate, onNewProject }: SidebarProps) {
  const router = useRouter();

  const handleLogout = () => {
    auth.clear();
    router.push('/login');
  };

  return (
    <aside className="flex flex-col h-full bg-slate-800 text-white w-64 flex-shrink-0">
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-700">
        <h1 className="text-[22px] font-semibold">TeamSync</h1>
        <button
          onClick={onMenuClick}
          className="md:hidden p-1 rounded text-slate-400 hover:text-white"
          aria-label="Close menu"
        >
          ✕
        </button>
      </div>

      <div className="px-3 py-3 flex-1 overflow-y-auto">
        <div className="flex items-center justify-between px-2 mb-2">
          <p className="text-[13px] font-semibold uppercase text-slate-400">Projects</p>
          {canCreate && (
            <button
              onClick={onNewProject}
              className="text-slate-400 hover:text-white text-[18px] leading-none"
              aria-label="New project"
              title="New project"
            >
              +
            </button>
          )}
        </div>
        {projects.length === 0 && (
          <p className="text-[13px] text-slate-500 px-2">No projects yet</p>
        )}
        <ul className="space-y-1">
          {projects.map((project) => (
            <li key={project.id}>
              <button
                onClick={() => onSelectProject(project.id)}
                className={`w-full text-left px-3 py-2 rounded-[6px] text-[15px] transition-colors ${
                  activeProjectId === project.id
                    ? 'bg-primary text-white'
                    : 'text-slate-300 hover:bg-slate-700'
                }`}
              >
                {project.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="px-3 py-4 border-t border-slate-700">
        <button
          onClick={handleLogout}
          className="w-full text-left px-3 py-2 rounded-[6px] text-[15px] text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
