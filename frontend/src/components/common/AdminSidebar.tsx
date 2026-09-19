import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BarChart3,
  FolderGit2,
  Users,
  Building2,
  CheckCircle2,
  Sparkles,
  Activity,
  Settings,
  LogOut,
  ShieldAlert,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface AdminSidebarProps {
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ isOpenMobile = false, onCloseMobile }) => {
  const { logout, user } = useAuth();

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150 ${
      isActive
        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold'
        : 'text-slate-400 hover:text-slate-100 hover:bg-surface-2'
    }`;

  return (
    <>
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
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-md shadow-amber-500/20">
              <ShieldAlert className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
                PROJECTHUB
              </span>
              <span className="text-[10px] font-mono text-amber-400 font-semibold block -mt-1">
                ADMINISTRATOR
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {/* Quick exit to Student Portal */}
          <div>
            <NavLink
              to="/dashboard"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-surface-2 transition-colors font-medium border border-dashed border-border"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Student Portal</span>
            </NavLink>
          </div>

          {/* Overview Section */}
          <div>
            <div className="px-3 text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Overview
            </div>
            <div className="space-y-1">
              <NavLink to="/admin/dashboard" className={navItemClass}>
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </NavLink>
              <NavLink to="/admin/analytics" className={navItemClass}>
                <BarChart3 className="w-4 h-4" />
                <span>Institutional Analytics</span>
              </NavLink>
            </div>
          </div>

          {/* Management Section */}
          <div>
            <div className="px-3 text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Management
            </div>
            <div className="space-y-1">
              <NavLink to="/admin/projects" className={navItemClass}>
                <FolderGit2 className="w-4 h-4" />
                <span>All Projects</span>
              </NavLink>
              <NavLink to="/admin/approvals" className={navItemClass}>
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span className="text-amber-200">Pending Approvals</span>
              </NavLink>
              <NavLink to="/admin/students" className={navItemClass}>
                <Users className="w-4 h-4" />
                <span>Student Directory</span>
              </NavLink>
              <NavLink to="/admin/teams" className={navItemClass}>
                <Building2 className="w-4 h-4" />
                <span>Teams</span>
              </NavLink>
            </div>
          </div>

          {/* Showcase Moderation */}
          <div>
            <div className="px-3 text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Showcase
            </div>
            <div className="space-y-1">
              <NavLink to="/admin/showcase" className={navItemClass}>
                <Sparkles className="w-4 h-4" />
                <span>Published Projects</span>
              </NavLink>
            </div>
          </div>

          {/* System Section */}
          <div>
            <div className="px-3 text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 mb-2">
              System
            </div>
            <div className="space-y-1">
              <NavLink to="/admin/activity" className={navItemClass}>
                <Activity className="w-4 h-4" />
                <span>College Activity Log</span>
              </NavLink>
              <NavLink to="/admin/settings" className={navItemClass}>
                <Settings className="w-4 h-4" />
                <span>Admin Settings</span>
              </NavLink>
            </div>
          </div>
        </div>

        {/* Footer Admin Profile */}
        <div className="p-3 border-t border-border bg-surface-1/60 space-y-2">
          <div className="px-3 py-1.5 flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center text-[10px] font-bold">
              A
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-slate-200 truncate">{user?.fullName}</p>
              <p className="text-[10px] font-mono text-amber-400/80">Authorized Admin</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
