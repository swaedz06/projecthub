import React from 'react';
import { Settings, Shield, Mail, Key, Database, Server } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Badge } from '../../components/common/Badge';

export const AdminSettingsPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="border-b border-border/40 pb-5">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-amber-400" />
          <span>System & Governance Settings</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Review institutional authorization policies, database status, and email gateways
        </p>
      </div>

      {/* Admin Authorization Profile */}
      <div className="p-6 rounded-xl bg-surface-1 border border-border space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-border/50">
          <Shield className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-semibold text-white">Administrator Identity</h2>
        </div>

        <div className="space-y-3 text-xs">
          <div className="flex justify-between py-1 border-b border-border/40">
            <span className="text-slate-400">Authenticated Administrator:</span>
            <span className="font-semibold text-white">{user?.fullName}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-border/40">
            <span className="text-slate-400">Verified Google Identity:</span>
            <span className="font-mono text-amber-300 font-semibold">{user?.email}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-border/40">
            <span className="text-slate-400">Global Role Permission:</span>
            <Badge variant="role">ADMIN</Badge>
          </div>
        </div>
      </div>

      {/* System Architecture Status */}
      <div className="p-6 rounded-xl bg-surface-1 border border-border space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-border/50">
          <Server className="w-4 h-4 text-indigo-400" />
          <h2 className="text-sm font-semibold text-white">Platform Architecture Status</h2>
        </div>

        <div className="space-y-3 text-xs">
          <div className="flex justify-between items-center py-2 border-b border-border/40">
            <div>
              <p className="font-semibold text-slate-200">Database Engine</p>
              <p className="text-[11px] text-slate-400 font-mono">SQLite (Prepared for PostgreSQL migration)</p>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/30">
              OPERATIONAL
            </span>
          </div>

          <div className="flex justify-between items-center py-2 border-b border-border/40">
            <div>
              <p className="font-semibold text-slate-200">Email Gateway (Nodemailer)</p>
              <p className="text-[11px] text-slate-400 font-mono">SMTP Gmail integration with in-app fallback</p>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono text-indigo-400 bg-indigo-950/40 border border-indigo-500/30">
              READY
            </span>
          </div>

          <div className="flex justify-between items-center py-2">
            <div>
              <p className="font-semibold text-slate-200">Storage Subsystem</p>
              <p className="text-[11px] text-slate-400 font-mono">Local multipart Multer storage (50 MB limit)</p>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/30">
              ACTIVE
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
