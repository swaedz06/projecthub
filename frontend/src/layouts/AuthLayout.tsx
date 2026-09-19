import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Shield, Sparkles, FolderGit2, Users } from 'lucide-react';

export const AuthLayout: React.FC = () => {
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen bg-background flex flex-col justify-between">
      {/* Top Header */}
      <header className="px-6 py-5 flex items-center justify-between border-b border-border/40 bg-surface-1/50">
        <Link to="/" className="flex items-center gap-2.5">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shadow-md ${
              isAdminPath
                ? 'bg-gradient-to-br from-amber-500 to-amber-700 shadow-amber-500/20'
                : 'bg-gradient-to-br from-indigo-500 to-violet-600 shadow-indigo-500/20'
            }`}
          >
            {isAdminPath ? (
              <Shield className="w-4 h-4 text-white" />
            ) : (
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
            )}
          </div>
          <div>
            <span className="text-sm font-bold tracking-tight text-white">PROJECTHUB</span>
            <span
              className={`text-[10px] font-mono block -mt-1 ${
                isAdminPath ? 'text-amber-400 font-semibold' : 'text-slate-400'
              }`}
            >
              {isAdminPath ? 'ADMINISTRATOR PORTAL' : 'COLLEGE COLLABORATION'}
            </span>
          </div>
        </Link>

        <div>
          {isAdminPath ? (
            <Link
              to="/login"
              className="text-xs text-slate-400 hover:text-indigo-400 font-medium transition-colors"
            >
              Student Sign In &rarr;
            </Link>
          ) : (
            <Link
              to="/admin/login"
              className="text-xs text-slate-400 hover:text-amber-400 font-medium transition-colors flex items-center gap-1.5"
            >
              <Shield className="w-3.5 h-3.5 text-amber-400" />
              <span>Admin Portal</span>
            </Link>
          )}
        </div>
      </header>

      {/* Main Form Centerpiece */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md animate-fade-in">
          <Outlet />
        </div>
      </div>

      {/* Bottom Footer */}
      <footer className="px-6 py-4 border-t border-border/40 text-center text-xs text-slate-500">
        <p>
          ProjectHub &bull; Build. Collaborate. Track. Showcase. &bull; Enterprise College Operating System
        </p>
      </footer>
    </div>
  );
};
