import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FolderGit2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  ArrowRight,
  Sparkles,
  Users,
  Mail,
  Calendar,
} from 'lucide-react';
import api from '../../services/api';
import { Project, Task, Activity } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { CardSkeleton, Skeleton } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { useAuth } from '../../contexts/AuthContext';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [upcomingTasks, setUpcomingTasks] = useState<Task[]>([]);
  const [recentActivities, setRecentActivities] = useState<Activity[]>([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [projRes, profileRes] = await Promise.all([
          api.get('/projects'),
          api.get('/users/profile'),
        ]);

        const allProjects: Project[] = projRes.data.projects || [];
        setProjects(allProjects);

        // Fetch tasks from active projects
        const activeProjIds = allProjects.filter((p) => p.status === 'ACTIVE').map((p) => p.id);
        if (activeProjIds.length > 0) {
          try {
            const taskPromises = activeProjIds.slice(0, 4).map((id) => api.get(`/tasks/project/${id}`));
            const taskResponses = await Promise.all(taskPromises);
            const combinedTasks: Task[] = [];
            taskResponses.forEach((res) => {
              if (res.data?.tasks) combinedTasks.push(...res.data.tasks);
            });

            // Filter for user or uncompleted tasks, sorted by due date
            const pendingTasks = combinedTasks
              .filter((t) => t.status !== 'COMPLETED')
              .sort((a, b) => {
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
              });

            setUpcomingTasks(pendingTasks.slice(0, 5));
          } catch (tErr) {
            console.warn('Could not load upcoming tasks:', tErr);
          }
        }

        // User & project activity log
        try {
          const actRes = await api.get('/users/activity');
          if (actRes?.data?.activities) {
            setRecentActivities(actRes.data.activities.slice(0, 6));
          }
        } catch {
          // fallback gracefully if empty
        }
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Compute live KPI metrics
  const activeProjectsCount = projects.filter((p) => p.status === 'ACTIVE').length;
  const completedProjectsCount = projects.filter((p) => p.status === 'COMPLETED').length;
  const pendingTasksCount = upcomingTasks.length;
  const overdueOrUrgentCount = upcomingTasks.filter(
    (t) => t.priority === 'URGENT' || (t.dueDate && new Date(t.dueDate) < new Date())
  ).length;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-9 w-32" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <CardSkeleton />
            <CardSkeleton />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-64 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header with Greeting & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>Welcome back, {user?.fullName?.split(' ')[0]}</span>
            <span className="text-xl">👋</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {user?.department} &bull; {user?.year} &bull; Student ID: <span className="font-mono text-indigo-300">{user?.studentId || 'N/A'}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => navigate('/projects/new')}
            size="sm"
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Create Project
          </Button>
        </div>
      </div>

      {/* Dynamic KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Projects */}
        <div className="p-4 rounded-xl bg-surface-1 border border-border shadow-sm hover:border-indigo-500/30 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-medium">
              Active Projects
            </span>
            <div className="p-2 rounded-lg bg-indigo-950/40 text-indigo-400 border border-indigo-500/20">
              <FolderGit2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono text-white tracking-tight">
              {activeProjectsCount}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Currently in active progress</p>
          </div>
        </div>

        {/* Completed Projects */}
        <div className="p-4 rounded-xl bg-surface-1 border border-border shadow-sm hover:border-emerald-500/30 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-medium">
              Completed Projects
            </span>
            <div className="p-2 rounded-lg bg-emerald-950/40 text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono text-white tracking-tight">
              {completedProjectsCount}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Ready for showcase</p>
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="p-4 rounded-xl bg-surface-1 border border-border shadow-sm hover:border-blue-500/30 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-medium">
              Pending Tasks
            </span>
            <div className="p-2 rounded-lg bg-blue-950/40 text-blue-400 border border-blue-500/20">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono text-white tracking-tight">
              {pendingTasksCount}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Across assigned workspaces</p>
          </div>
        </div>

        {/* Urgent / Approaching Deadlines */}
        <div className="p-4 rounded-xl bg-surface-1 border border-border shadow-sm hover:border-amber-500/30 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-medium">
              Upcoming Deadlines
            </span>
            <div className="p-2 rounded-lg bg-amber-950/40 text-amber-400 border border-amber-500/20">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono text-white tracking-tight">
              {overdueOrUrgentCount}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Requiring priority attention</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Projects & Upcoming Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Projects */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-indigo-400" />
              <h2 className="text-base font-semibold text-white">Recent Projects</h2>
            </div>
            <Link
              to="/projects"
              className="text-xs font-medium text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              <span>View all projects</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {projects.length === 0 ? (
            <EmptyState
              icon={<FolderGit2 className="w-6 h-6" />}
              title="No projects yet"
              description="Start your first college project and invite teammates to collaborate."
              actionText="Propose New Project"
              onAction={() => navigate('/projects/new')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  onClick={() => navigate(`/projects/${p.id}`)}
                  className="p-5 rounded-xl bg-surface-1 border border-border hover:border-slate-600 hover:shadow-card-hover transition-all cursor-pointer flex flex-col justify-between group"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-indigo-300 bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-500/30">
                        {p.projectCode}
                      </span>
                      <Badge variant="status" status={p.status}>
                        {p.status}
                      </Badge>
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-white group-hover:text-indigo-300 transition-colors line-clamp-1">
                        {p.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {p.description}
                      </p>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1 pt-1">
                      <div className="flex justify-between text-[11px] font-mono text-slate-400">
                        <span>Progress</span>
                        <span className="font-medium text-slate-200">{p.progress}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-surface-2 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                          style={{ width: `${p.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-1.5 font-mono">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{new Date(p.endDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>

                    <Badge variant="health" health={p.health}>
                      {p.health}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Col: Upcoming Tasks & Quick Actions */}
        <div className="space-y-6">
          {/* Quick Actions Card */}
          <div className="p-5 rounded-xl bg-surface-1 border border-border space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/projects/new"
                className="p-3 rounded-lg bg-surface-2/60 hover:bg-surface-2 border border-border/80 text-xs font-medium text-slate-200 hover:text-white flex flex-col items-center justify-center gap-1.5 transition-colors text-center"
              >
                <Plus className="w-4 h-4 text-indigo-400" />
                <span>New Project</span>
              </Link>
              <Link
                to="/projects"
                className="p-3 rounded-lg bg-surface-2/60 hover:bg-surface-2 border border-border/80 text-xs font-medium text-slate-200 hover:text-white flex flex-col items-center justify-center gap-1.5 transition-colors text-center"
              >
                <FolderGit2 className="w-4 h-4 text-emerald-400" />
                <span>All Projects</span>
              </Link>
              <Link
                to="/invitations"
                className="p-3 rounded-lg bg-surface-2/60 hover:bg-surface-2 border border-border/80 text-xs font-medium text-slate-200 hover:text-white flex flex-col items-center justify-center gap-1.5 transition-colors text-center"
              >
                <Mail className="w-4 h-4 text-blue-400" />
                <span>Invitations</span>
              </Link>
              <Link
                to="/showcase"
                className="p-3 rounded-lg bg-surface-2/60 hover:bg-surface-2 border border-border/80 text-xs font-medium text-slate-200 hover:text-white flex flex-col items-center justify-center gap-1.5 transition-colors text-center"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Showcase</span>
              </Link>
            </div>
          </div>

          {/* Upcoming Tasks */}
          <div className="p-5 rounded-xl bg-surface-1 border border-border space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                <span>Upcoming Tasks</span>
              </h3>
            </div>

            {upcomingTasks.length === 0 ? (
              <p className="text-xs text-slate-500 py-3 text-center">
                No pending tasks at this time.
              </p>
            ) : (
              <div className="space-y-2">
                {upcomingTasks.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => navigate(`/projects/${t.projectId}?tab=tasks`)}
                    className="p-2.5 rounded-lg bg-surface-2/40 hover:bg-surface-2 border border-border/50 cursor-pointer transition-colors space-y-1.5 group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-slate-400">{t.taskCode}</span>
                      <Badge variant="priority" priority={t.priority}>
                        {t.priority}
                      </Badge>
                    </div>
                    <p className="text-xs font-medium text-slate-200 group-hover:text-indigo-300 line-clamp-1">
                      {t.title}
                    </p>
                    {t.dueDate && (
                      <div className="flex items-center gap-1 text-[11px] font-mono text-slate-500">
                        <Calendar className="w-3 h-3" />
                        <span>Due {new Date(t.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
