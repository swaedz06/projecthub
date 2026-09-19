import React from 'react';
import { ProjectStatus, ProjectHealth, TaskPriority, TaskStatus } from '../../types';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'status' | 'health' | 'priority' | 'category' | 'role' | 'neutral' | 'indigo';
  status?: ProjectStatus | TaskStatus;
  health?: ProjectHealth;
  priority?: TaskPriority;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  status,
  health,
  priority,
  className = '',
}) => {
  let style = 'bg-surface-2 text-slate-300 border-border';

  if (variant === 'status' && status) {
    switch (status) {
      case 'ACTIVE':
        style = 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30';
        break;
      case 'COMPLETED':
        style = 'bg-indigo-950/40 text-indigo-400 border-indigo-500/30';
        break;
      case 'PENDING_APPROVAL':
        style = 'bg-amber-950/40 text-amber-400 border-amber-500/30';
        break;
      case 'REJECTED':
        style = 'bg-rose-950/40 text-rose-400 border-rose-500/30';
        break;
      case 'OVERDUE':
        style = 'bg-red-950/50 text-red-400 border-red-500/40';
        break;
      case 'ON_HOLD':
        style = 'bg-slate-800 text-slate-300 border-slate-700';
        break;
      case 'TODO':
        style = 'bg-slate-900 text-slate-400 border-slate-800';
        break;
      case 'IN_PROGRESS':
        style = 'bg-blue-950/40 text-blue-400 border-blue-500/30';
        break;
      case 'IN_REVIEW':
        style = 'bg-purple-950/40 text-purple-400 border-purple-500/30';
        break;
      default:
        style = 'bg-surface-2 text-slate-400 border-border';
    }
  } else if (variant === 'health' && health) {
    switch (health) {
      case 'HEALTHY':
        style = 'bg-emerald-950/50 text-emerald-300 border-emerald-500/40';
        break;
      case 'AT_RISK':
        style = 'bg-amber-950/50 text-amber-300 border-amber-500/40';
        break;
      case 'OVERDUE':
        style = 'bg-rose-950/60 text-rose-300 border-rose-500/50';
        break;
    }
  } else if (variant === 'priority' && priority) {
    switch (priority) {
      case 'LOW':
        style = 'bg-slate-900 text-slate-400 border-slate-800';
        break;
      case 'MEDIUM':
        style = 'bg-blue-950/40 text-blue-400 border-blue-500/30';
        break;
      case 'HIGH':
        style = 'bg-amber-950/40 text-amber-400 border-amber-500/30';
        break;
      case 'URGENT':
        style = 'bg-rose-950/50 text-rose-400 border-rose-500/40 animate-pulse';
        break;
    }
  } else if (variant === 'role') {
    style = 'bg-indigo-950/50 text-indigo-300 border-indigo-500/30';
  } else if (variant === 'category') {
    style = 'bg-surface-2 text-slate-300 border-border/80 font-mono text-[11px]';
  } else if (variant === 'indigo') {
    style = 'bg-indigo-600/20 text-indigo-300 border-indigo-500/40';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium border uppercase tracking-wider font-mono ${style} ${className}`}
    >
      {children}
    </span>
  );
};
