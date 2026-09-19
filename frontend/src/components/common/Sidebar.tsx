import React from 'react';
import { NavLink, useLocation, useParams } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderGit2,
  Mail,
  Bell,
  Sparkles,
  User,
  Settings,
  LogOut,
  Layers,
  CheckSquare,
  Milestone as MilestoneIcon,
  Clock,
  FileText,
  Users,
  Activity,
  PlusCircle,
  ChevronLeft,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpenMobile = false, onCloseMobile }) => {
  const { logout } = useAuth();
  const location = useLocation();
  const params = useParams<{ id?: string }>();

  // Check if we are inside a project workspace (/projects/:id)
  const isInsideProject = location.pathname.startsWith('/projects/') && params.id && params.id !== 'new';
  const projectId = params.id;

  const currentTab = new URLSearchParams(location.search).get('tab') || 'overview';

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150 ${
      isActive
        ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30'
        : 'text-slate-400 hover:text-slate-100 hover:bg-surface-2'
    }`;

  const projectTabClass = (tab: string) =>
    `flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
      currentTab === tab
        ? 'bg-indigo-600/20 text-indigo-300 font-semibold'
        : 'text-slate-400 hover:text-slate-200 hover:bg-surface-2/60'
    }`;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 w-64 bg-surface-1 border-r border-border z-40 flex flex-col transition-transform duration-200 ease-in-out md:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-14 border-b border-border flex items-center justify-between px-5 bg-surface-1">
          <NavLink to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4 text-white"
              >
                <polygon points="12 2 2 7 12 12 22 7 12 2" />
                <polyline points="2 17 12 22 22 17" />
                <polyline points="2 12 12 17 22 12" />
              </svg>
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
                PROJECTHUB
              </span>
              <span className="text-[10px] font-mono text-slate-400 block -mt-1">COLLEGE SUITE</span>
            </div>
          </NavLink>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {/* If inside project workspace: show CURRENT PROJECT tabs */}
          {isInsideProject ? (
            <div className="space-y-4">
              <NavLink
                to="/projects"
                className="flex items-center gap-2 px-3 py-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>All Projects</span>
              </NavLink>

              <div>
                <div className="px-3 text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Current Project
                </div>
                <div className="space-y-1">
                  <NavLink to={`/projects/${projectId}?tab=overview`} className={projectTabClass('overview')}>
                    <Layers className="w-4 h-4" />
                    <span>Overview</span>
                  </NavLink>
                  <NavLink to={`/projects/${projectId}?tab=tasks`} className={projectTabClass('tasks')}>
                    <CheckSquare className="w-4 h-4" />
                    <span>Tasks & Kanban</span>
                  </NavLink>
                  <NavLink to={`/projects/${projectId}?tab=milestones`} className={projectTabClass('milestones')}>
                    <MilestoneIcon className="w-4 h-4" />
                    <span>Milestones</span>
                  </NavLink>
                  <NavLink to={`/projects/${projectId}?tab=timeline`} className={projectTabClass('timeline')}>
                    <Clock className="w-4 h-4" />
                    <span>Timeline</span>
                  </NavLink>
                  <NavLink to={`/projects/${projectId}?tab=documents`} className={projectTabClass('documents')}>
                    <FileText className="w-4 h-4" />
                    <span>Documents</span>
                  </NavLink>
                  <NavLink to={`/projects/${projectId}?tab=team`} className={projectTabClass('team')}>
                    <Users className="w-4 h-4" />
                    <span>Team</span>
                  </NavLink>
                  <NavLink to={`/projects/${projectId}?tab=activity`} className={projectTabClass('activity')}>
                    <Activity className="w-4 h-4" />
                    <span>Activity</span>
                  </NavLink>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Standard Student Navigation */}
              <div>
                <div className="px-3 text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Workspace
                </div>
                <div className="space-y-1">
                  <NavLink to="/dashboard" className={navItemClass}>
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Dashboard</span>
                  </NavLink>
                  <NavLink to="/projects" end className={navItemClass}>
                    <FolderGit2 className="w-4 h-4" />
                    <span>My Projects</span>
                  </NavLink>
                  <NavLink to="/projects/new" className={navItemClass}>
                    <PlusCircle className="w-4 h-4 text-indigo-400" />
                    <span className="text-indigo-300 font-medium">Create Project</span>
                  </NavLink>
                  <NavLink to="/invitations" className={navItemClass}>
                    <Mail className="w-4 h-4" />
                    <span>Invitations</span>
                  </NavLink>
                  <NavLink to="/notifications" className={navItemClass}>
                    <Bell className="w-4 h-4" />
                    <span>Notifications</span>
                  </NavLink>
                  <NavLink to="/showcase" className={navItemClass}>
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Showcase Gallery</span>
                  </NavLink>
                </div>
              </div>

              {/* Account Section */}
              <div>
                <div className="px-3 text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Account
                </div>
                <div className="space-y-1">
                  <NavLink to="/profile" className={navItemClass}>
                    <User className="w-4 h-4" />
                    <span>Profile</span>
                  </NavLink>
                  <NavLink to="/settings" className={navItemClass}>
                    <Settings className="w-4 h-4" />
                    <span>Settings</span>
                  </NavLink>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Logout */}
        <div className="p-3 border-t border-border bg-surface-1/60">
          <button
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
