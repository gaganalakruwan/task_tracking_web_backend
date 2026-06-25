'use client';

import { Sidebar } from './Sidebar';

interface Project {
  id: string;
  name: string;
}

interface MobileSidebarProps {
  open: boolean;
  onClose: () => void;
  projects: Project[];
  activeProjectId: string | null;
  onSelectProject: (id: string) => void;
  canCreate?: boolean;
  onNewProject?: () => void;
}

export function MobileSidebar({ open, onClose, projects, activeProjectId, onSelectProject, canCreate, onNewProject }: MobileSidebarProps) {
  if (!open) return null;

  const handleSelect = (id: string) => {
    onSelectProject(id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 md:hidden">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="absolute left-0 top-0 bottom-0 w-64 z-50">
        <Sidebar
          projects={projects}
          activeProjectId={activeProjectId}
          onSelectProject={handleSelect}
          onMenuClick={onClose}
          canCreate={canCreate}
          onNewProject={onNewProject}
        />
      </div>
    </div>
  );
}
