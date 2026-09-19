import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Layers,
  CheckSquare,
  Milestone as MilestoneIcon,
  Clock,
  FileText,
  Users,
  Activity,
  ArrowLeft,
  Calendar,
} from 'lucide-react';
import api from '../../services/api';
import { Project, Task, Milestone, Document } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Skeleton } from '../../components/common/Skeleton';
import { OverviewTab } from '../../components/workspace/OverviewTab';
import { KanbanTab } from '../../components/workspace/KanbanTab';
import { MilestonesTab } from '../../components/workspace/MilestonesTab';
import { TimelineTab } from '../../components/workspace/TimelineTab';
import { DocumentsTab } from '../../components/workspace/DocumentsTab';
import { TeamTab } from '../../components/workspace/TeamTab';

export const ProjectWorkspacePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const currentTab = searchParams.get('tab') || 'overview';

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProjectData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await api.get(`/projects/${id}`);
      setProject(res.data.project);
    } catch (err) {
      console.error('Failed to load project workspace:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectData();
  }, [id]);

  const handleTabChange = (tabKey: string) => {
    setSearchParams({ tab: tabKey });
  };

  const handleProjectUpdated = (updated: Project) => {
    setProject(updated);
  };

  const handleTasksUpdated = (newTasks: Task[]) => {
    if (project) {
      setProject({ ...project, tasks: newTasks });
    }
  };

  const handleMilestonesUpdated = (newMilestones: Milestone[]) => {
    if (project) {
      setProject({ ...project, milestones: newMilestones });
    }
  };

  const handleDocumentsUpdated = (newDocs: Document[]) => {
    if (project) {
      setProject({ ...project, documents: newDocs });
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-lg" />
          <Skeleton className="h-8 w-64" />
        </div>
        <Skeleton className="h-36 rounded-xl" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-20">
        <h2 className="text-lg font-semibold text-white">Project Not Found</h2>
        <p className="text-xs text-slate-400 mt-1">This project workspace may have been removed or you do not have permission.</p>
        <button
          onClick={() => navigate('/projects')}
          className="mt-4 text-xs text-indigo-400 hover:underline"
        >
          &larr; Return to my projects
        </button>
      </div>
    );
  }

  const tabs = [
    { key: 'overview', label: 'Overview', icon: <Layers className="w-4 h-4" /> },
    { key: 'tasks', label: 'Tasks & Kanban', icon: <CheckSquare className="w-4 h-4" />, count: project.tasks?.length },
    { key: 'milestones', label: 'Milestones', icon: <MilestoneIcon className="w-4 h-4" />, count: project.milestones?.length },
    { key: 'timeline', label: 'Timeline', icon: <Clock className="w-4 h-4" /> },
    { key: 'documents', label: 'Documents', icon: <FileText className="w-4 h-4" />, count: project.documents?.length },
    { key: 'team', label: 'Team', icon: <Users className="w-4 h-4" />, count: project.memberships?.length },
    { key: 'activity', label: 'Activity Log', icon: <Activity className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Workspace Header Banner */}
      <div className="p-6 rounded-xl bg-surface-1 border border-border shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/projects')}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-2 transition-colors shrink-0"
              title="Back to projects"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="font-mono text-xs font-bold text-indigo-300 bg-indigo-950/50 px-2.5 py-0.5 rounded border border-indigo-500/30">
                  {project.projectCode}
                </span>
                <span className="text-xs font-mono text-slate-400 bg-surface-2 px-2 py-0.5 rounded border border-border">
                  {project.department}
                </span>
                <span className="text-xs font-mono text-slate-400 bg-surface-2 px-2 py-0.5 rounded border border-border">
                  {project.category}
                </span>
                <Badge variant="status" status={project.status}>
                  {project.status}
                </Badge>
                <Badge variant="health" health={project.health}>
                  {project.health}
                </Badge>
              </div>

              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-1.5">
                {project.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto text-xs font-mono text-slate-400">
            <div className="flex items-center gap-1.5 bg-surface-2 px-3 py-1.5 rounded-lg border border-border">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              <span>Due {new Date(project.endDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>

            <span className="bg-indigo-950/40 text-indigo-300 font-semibold px-2.5 py-1.5 rounded-lg border border-indigo-500/30">
              Role: {project.currentUserRole || 'MEMBER'}
            </span>
          </div>
        </div>

        {/* Progress Strip */}
        <div className="space-y-1.5 pt-1">
          <div className="flex justify-between text-xs font-mono text-slate-400">
            <span>Overall Project Progress</span>
            <span className="font-semibold text-slate-200">{project.progress}%</span>
          </div>
          <div className="h-1.5 w-full bg-surface-2 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                project.progress === 100
                  ? 'bg-emerald-500'
                  : project.health === 'AT_RISK'
                  ? 'bg-amber-500'
                  : project.health === 'OVERDUE'
                  ? 'bg-rose-500'
                  : 'bg-indigo-500'
              }`}
              style={{ width: `${project.progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Tabs Navigation Bar */}
      <div className="border-b border-border flex items-center gap-1 overflow-x-auto pb-px">
        {tabs.map((tab) => {
          const isActive = currentTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-all duration-150 whitespace-nowrap ${
                isActive
                  ? 'border-indigo-500 text-indigo-300 bg-surface-1/40 font-semibold'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-surface-1/20'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    isActive ? 'bg-indigo-600/30 text-indigo-200' : 'bg-surface-2 text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Tab Component Render */}
      <div className="pt-2 animate-fade-in">
        {currentTab === 'overview' && (
          <OverviewTab
            project={project}
            onProjectUpdated={handleProjectUpdated}
            currentUserRole={project.currentUserRole}
          />
        )}

        {currentTab === 'tasks' && (
          <KanbanTab
            projectId={project.id}
            tasks={project.tasks || []}
            onTasksUpdated={handleTasksUpdated}
            currentUserRole={project.currentUserRole}
            members={(project.memberships as any) || []}
            onProgressChanged={fetchProjectData}
          />
        )}

        {currentTab === 'milestones' && (
          <MilestonesTab
            projectId={project.id}
            milestones={project.milestones || []}
            onMilestonesUpdated={handleMilestonesUpdated}
            currentUserRole={project.currentUserRole}
            onProgressChanged={fetchProjectData}
          />
        )}

        {currentTab === 'timeline' && (
          <TimelineTab activities={project.activities || []} />
        )}

        {currentTab === 'documents' && (
          <DocumentsTab
            projectId={project.id}
            documents={project.documents || []}
            onDocumentsUpdated={handleDocumentsUpdated}
            currentUserRole={project.currentUserRole}
          />
        )}

        {currentTab === 'team' && (
          <TeamTab
            projectId={project.id}
            teamName={project.team?.name}
            members={(project.memberships as any) || []}
            onMembersUpdated={fetchProjectData}
            currentUserRole={project.currentUserRole}
          />
        )}

        {currentTab === 'activity' && (
          <TimelineTab activities={project.activities || []} />
        )}
      </div>
    </div>
  );
};
