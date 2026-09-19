import React, { useState, useEffect } from 'react';
import { Activity as ActivityIcon, Clock, Filter } from 'lucide-react';
import api from '../../services/api';
import { Activity } from '../../types';
import { Skeleton } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/EmptyState';

export const AdminActivityPage: React.FC = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/activity');
        setActivities(res.data.activities || []);
      } catch (err) {
        console.error('Failed to load activities:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchActivities();
  }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-border/40 pb-5">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <ActivityIcon className="w-6 h-6 text-amber-400" />
          <span>College-Wide Audit & Activity Trail</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Chronological system-wide record of approvals, task transitions, team memberships, and project lifecycles
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-16 rounded-xl" />
          <Skeleton className="h-16 rounded-xl" />
          <Skeleton className="h-16 rounded-xl" />
        </div>
      ) : activities.length === 0 ? (
        <EmptyState
          icon={<ActivityIcon className="w-6 h-6" />}
          title="No logged activities"
          description="Activity events will populate here as students interact with ProjectHub."
        />
      ) : (
        <div className="p-4 rounded-xl bg-surface-1 border border-border divide-y divide-border/50">
          {activities.map((act) => (
            <div key={act.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-[10px] uppercase font-bold text-amber-300 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-500/30">
                    {act.action.replace(/_/g, ' ')}
                  </span>
                  {act.project && (
                    <span className="font-mono text-[11px] text-indigo-300">
                      [{act.project.projectCode}] {act.project.title}
                    </span>
                  )}
                </div>
                <p className="text-slate-300 leading-relaxed">
                  {act.details}
                </p>
              </div>

              <div className="text-right shrink-0 text-[11px] font-mono text-slate-500">
                <span>
                  {new Date(act.createdAt).toLocaleString([], {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                {act.user && (
                  <span className="block text-slate-400">
                    Actor: {act.user.fullName}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
