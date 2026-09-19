import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Users,
  FolderGit2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileCheck,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import api from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Skeleton } from '../../components/common/Skeleton';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/dashboard');
        setData(res.data);
      } catch (err) {
        console.error('Failed to load admin metrics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  const kpis = data?.kpis || {
    totalStudents: 0,
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    pendingApproval: 0,
    overdueProjects: 0,
  };

  const pendingProjects = data?.pendingProjects || [];
  const recentProjects = data?.recentProjects || [];
  const recentActivities = data?.recentActivities || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <span className="p-1 rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <span>Administrator Command Center</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            College-wide oversight of student academic projects, approvals, and governance
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate('/admin/approvals')}
          >
            Review Approvals ({kpis.pendingApproval})
          </Button>
          <Button
            size="sm"
            onClick={() => navigate('/admin/analytics')}
          >
            View Analytics
          </Button>
        </div>
      </div>

      {/* 6 Institutional KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <div className="p-4 rounded-xl bg-surface-1 border border-border">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-mono uppercase font-semibold">Students</span>
            <Users className="w-3.5 h-3.5" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-2">
            {kpis.totalStudents}
          </div>
          <span className="text-[10px] text-slate-500">Enrolled accounts</span>
        </div>

        <div className="p-4 rounded-xl bg-surface-1 border border-border">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-mono uppercase font-semibold">Total Projects</span>
            <FolderGit2 className="w-3.5 h-3.5" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-2">
            {kpis.totalProjects}
          </div>
          <span className="text-[10px] text-slate-500">All departments</span>
        </div>

        <div className="p-4 rounded-xl bg-surface-1 border border-border">
          <div className="flex items-center justify-between text-indigo-400">
            <span className="text-[10px] font-mono uppercase font-semibold text-slate-400">Active</span>
            <FolderGit2 className="w-3.5 h-3.5" />
          </div>
          <div className="text-2xl font-bold font-mono text-indigo-400 mt-2">
            {kpis.activeProjects}
          </div>
          <span className="text-[10px] text-slate-500">In development</span>
        </div>

        <div className="p-4 rounded-xl bg-surface-1 border border-border">
          <div className="flex items-center justify-between text-emerald-400">
            <span className="text-[10px] font-mono uppercase font-semibold text-slate-400">Completed</span>
            <CheckCircle2 className="w-3.5 h-3.5" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-2">
            {kpis.completedProjects}
          </div>
          <span className="text-[10px] text-slate-500">Ready for credit</span>
        </div>

        <div className="p-4 rounded-xl bg-surface-1 border border-amber-500/30">
          <div className="flex items-center justify-between text-amber-400">
            <span className="text-[10px] font-mono uppercase font-semibold text-amber-300">Pending</span>
            <FileCheck className="w-3.5 h-3.5" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-300 mt-2">
            {kpis.pendingApproval}
          </div>
          <span className="text-[10px] text-amber-400/70">Awaiting review</span>
        </div>

        <div className="p-4 rounded-xl bg-surface-1 border border-border">
          <div className="flex items-center justify-between text-rose-400">
            <span className="text-[10px] font-mono uppercase font-semibold text-slate-400">Overdue</span>
            <AlertTriangle className="w-3.5 h-3.5" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400 mt-2">
            {kpis.overdueProjects}
          </div>
          <span className="text-[10px] text-slate-500">Passed deadline</span>
        </div>
      </div>

      {/* Main Split: Pending Approvals & Recent Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Approvals */}
        <div className="p-5 rounded-xl bg-surface-1 border border-border space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border/50">
            <div className="flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-semibold text-white">Pending Approval Queue</h2>
            </div>
            <Link
              to="/admin/approvals"
              className="text-xs text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1"
            >
              <span>Manage all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {pendingProjects.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              All project proposals have been processed.
            </p>
          ) : (
            <div className="space-y-2.5">
              {pendingProjects.map((p: any) => (
                <div
                  key={p.id}
                  onClick={() => navigate('/admin/approvals')}
                  className="p-3 rounded-lg bg-surface-2/40 hover:bg-surface-2 border border-border/70 cursor-pointer transition-colors flex items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-amber-300">
                        {p.projectCode}
                      </span>
                      <span className="text-xs text-slate-400">({p.department})</span>
                    </div>
                    <p className="text-xs font-medium text-slate-100 line-clamp-1">
                      {p.title}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Proposed by {p.creator?.fullName} ({p.creator?.studentId || 'N/A'})
                    </p>
                  </div>

                  <span className="text-xs text-amber-400 font-semibold px-2 py-1 bg-amber-950/40 rounded border border-amber-500/30 shrink-0">
                    Review &rarr;
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Projects */}
        <div className="p-5 rounded-xl bg-surface-1 border border-border space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border/50">
            <div className="flex items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-indigo-400" />
              <h2 className="text-sm font-semibold text-white">Recent Project Submissions</h2>
            </div>
            <Link
              to="/admin/projects"
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {recentProjects.map((p: any) => (
              <div
                key={p.id}
                onClick={() => navigate('/admin/projects')}
                className="p-3 rounded-lg bg-surface-2/40 hover:bg-surface-2 border border-border/70 cursor-pointer transition-colors flex items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-indigo-300">
                      {p.projectCode}
                    </span>
                    <Badge variant="status" status={p.status}>
                      {p.status}
                    </Badge>
                  </div>
                  <p className="text-xs font-medium text-slate-100 line-clamp-1">
                    {p.title}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Lead: {p.creator?.fullName}
                  </p>
                </div>

                <span className="font-mono text-xs text-slate-400">
                  {p.progress}% progress
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* College Activity Log */}
      <div className="p-5 rounded-xl bg-surface-1 border border-border space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-border/50">
          <h2 className="text-sm font-semibold text-white">College-Wide Activity Feed</h2>
          <Link
            to="/admin/activity"
            className="text-xs text-slate-400 hover:text-white"
          >
            View full log &rarr;
          </Link>
        </div>

        <div className="divide-y divide-border/40">
          {recentActivities.map((act: any) => (
            <div key={act.id} className="py-2.5 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-slate-400 bg-surface-2 px-1.5 py-0.5 rounded">
                  {act.action}
                </span>
                <span className="text-slate-300">{act.details}</span>
              </div>
              <span className="text-[11px] font-mono text-slate-500 shrink-0">
                {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
