import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Users, FolderGit2, CheckSquare, Eye } from 'lucide-react';
import api from '../../services/api';
import { Skeleton } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/EmptyState';

export const AdminTeamsPage: React.FC = () => {
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/teams');
        setTeams(res.data.teams || []);
      } catch (err) {
        console.error('Failed to load teams:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTeams();
  }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-border/40 pb-5">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Building2 className="w-6 h-6 text-amber-400" />
          <span>Project Teams Registry</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Monitor team compositions, member roles, and cross-functional collaborations
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
      ) : teams.length === 0 ? (
        <EmptyState
          icon={<Building2 className="w-6 h-6" />}
          title="No teams registered"
          description="Teams are automatically formed when students create projects."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {teams.map((t) => (
            <div
              key={t.id}
              className="p-5 rounded-xl bg-surface-1 border border-border space-y-4 hover:border-slate-600 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-amber-300 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-500/30">
                    {t.projectCode}
                  </span>
                  <span className="font-mono text-xs text-slate-400">
                    {t.memberCount} {t.memberCount === 1 ? 'member' : 'members'}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-semibold text-white">{t.name}</h3>
                  <p className="text-xs text-slate-400 mt-0.5 font-mono">
                    Project: <strong className="text-slate-200">{t.projectTitle}</strong>
                  </p>
                </div>

                {/* Leader info */}
                <div className="p-3 rounded-lg bg-surface-2/50 border border-border/60 flex items-center gap-3">
                  {t.leader?.avatarUrl ? (
                    <img
                      src={t.leader.avatarUrl}
                      alt={t.leader.fullName}
                      className="w-8 h-8 rounded-full object-cover border border-border"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 flex items-center justify-center font-bold text-xs">
                      {t.leader?.fullName?.charAt(0) || 'L'}
                    </div>
                  )}
                  <div>
                    <span className="text-[10px] font-mono text-indigo-300 uppercase tracking-wider block">
                      Team Leader
                    </span>
                    <p className="text-xs font-semibold text-white">{t.leader?.fullName}</p>
                    <p className="text-[10px] font-mono text-slate-500">{t.leader?.email}</p>
                  </div>
                </div>

                {/* Members list */}
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold block">
                    Team Members
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {t.members?.map((m: any) => (
                      <span
                        key={m.id}
                        className="px-2 py-0.5 rounded bg-surface-2 border border-border text-[11px] text-slate-300"
                      >
                        {m.fullName} ({m.role})
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-3 border-t border-border/50 flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Tasks: {t.taskCount}</span>
                <button
                  onClick={() => navigate(`/projects/${t.projectId}`)}
                  className="text-amber-400 hover:text-amber-300 flex items-center gap-1 font-semibold"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Inspect Project</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
