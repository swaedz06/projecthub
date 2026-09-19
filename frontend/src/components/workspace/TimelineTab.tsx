import React from 'react';
import {
  Clock,
  CheckCircle2,
  FileText,
  Users,
  FolderGit2,
  Sparkles,
  Milestone as MilestoneIcon,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { Activity } from '../../types';

interface TimelineTabProps {
  activities: Activity[];
}

export const TimelineTab: React.FC<TimelineTabProps> = ({ activities }) => {
  const getActionIcon = (action: string) => {
    switch (action) {
      case 'PROJECT_CREATED':
      case 'PROJECT_APPROVED':
        return <FolderGit2 className="w-4 h-4 text-emerald-400" />;
      case 'PROJECT_REJECTED':
        return <AlertTriangle className="w-4 h-4 text-rose-400" />;
      case 'PROJECT_COMPLETED':
        return <Sparkles className="w-4 h-4 text-indigo-400" />;
      case 'TASK_COMPLETED':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      case 'TASK_CREATED':
      case 'TASK_UPDATED':
        return <Clock className="w-4 h-4 text-blue-400" />;
      case 'MILESTONE_COMPLETED':
        return <MilestoneIcon className="w-4 h-4 text-amber-400" />;
      case 'DOCUMENT_UPLOADED':
        return <FileText className="w-4 h-4 text-cyan-400" />;
      case 'MEMBER_JOINED':
      case 'INVITATION_SENT':
      case 'INVITATION_ACCEPTED':
        return <Users className="w-4 h-4 text-purple-400" />;
      default:
        return <Clock className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-white">Visual Project Timeline</h2>
        <p className="text-xs text-slate-400">
          Chronological audit trail of all project milestones, commits, task completions, and document submissions
        </p>
      </div>

      {activities.length === 0 ? (
        <div className="p-12 text-center text-xs text-slate-500 border border-dashed border-border rounded-xl bg-surface-1/40">
          No recorded timeline events yet. Activity will appear here as your team collaborates.
        </div>
      ) : (
        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-border">
          {activities.map((act, index) => (
            <div key={act.id || index} className="relative group flex items-start gap-4">
              {/* Node Icon */}
              <div className="absolute -left-6 mt-1 w-5 h-5 rounded-full bg-surface-2 border border-border flex items-center justify-center shrink-0 group-hover:border-indigo-500 transition-colors">
                {getActionIcon(act.action)}
              </div>

              {/* Event Content Card */}
              <div className="flex-1 p-4 rounded-xl bg-surface-1 border border-border group-hover:border-slate-600 transition-all">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold text-indigo-300 uppercase tracking-wider">
                      {act.action.replace(/_/g, ' ')}
                    </span>
                    {act.user && (
                      <span className="text-xs text-slate-400">
                        by <strong className="text-slate-200 font-medium">{act.user.fullName}</strong>
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">
                    {new Date(act.createdAt).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {act.details}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
