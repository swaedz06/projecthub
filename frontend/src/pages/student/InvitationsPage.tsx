import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Check, X, FolderGit2, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import { Invitation } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { Skeleton } from '../../components/common/Skeleton';
import { useToast } from '../../contexts/ToastContext';

export const InvitationsPage: React.FC = () => {
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [respondingId, setRespondingId] = useState<string | null>(null);
  const { success, error } = useToast();
  const navigate = useNavigate();

  const fetchInvitations = async () => {
    try {
      setLoading(true);
      const res = await api.get('/invitations');
      setInvitations(res.data.invitations || []);
    } catch (err) {
      console.error('Failed to load invitations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvitations();
  }, []);

  const handleRespond = async (id: string, action: 'ACCEPT' | 'DECLINE') => {
    setRespondingId(id);
    try {
      const res = await api.post(`/invitations/${id}/respond`, { action });
      if (action === 'ACCEPT') {
        success('Invitation accepted! Welcome to the project team.');
        navigate(`/projects/${res.data.projectId}`);
      } else {
        success('Invitation declined.');
        setInvitations((prev) => prev.filter((inv) => inv.id !== id));
      }
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to process response.');
    } finally {
      setRespondingId(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="border-b border-border/40 pb-5">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Mail className="w-6 h-6 text-indigo-400" />
          <span>Project Invitations</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Review and respond to collaboration requests from fellow students and project leaders
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
      ) : invitations.length === 0 ? (
        <EmptyState
          icon={<Mail className="w-6 h-6" />}
          title="No pending invitations"
          description="When a project leader invites you to collaborate, their request will appear here."
          actionText="Browse Projects"
          onAction={() => navigate('/projects')}
        />
      ) : (
        <div className="space-y-4">
          {invitations.map((inv) => (
            <div
              key={inv.id}
              className="p-5 sm:p-6 rounded-xl bg-surface-1 border border-border shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-600 transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-indigo-300 bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-500/30">
                    {inv.project.projectCode}
                  </span>
                  <Badge variant="category">{inv.project.department}</Badge>
                  <Badge variant="category">{inv.project.category}</Badge>
                </div>

                <div>
                  <h3 className="text-base font-semibold text-white">
                    {inv.project.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-xl leading-relaxed">
                    {inv.project.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400 pt-1">
                  <span>Invited by:</span>
                  <strong className="text-slate-200">{inv.inviter.fullName}</strong>
                  <span>&bull;</span>
                  <span className="font-mono text-[11px]">Role: {inv.role}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleRespond(inv.id, 'DECLINE')}
                  isLoading={respondingId === inv.id}
                  leftIcon={<X className="w-4 h-4 text-slate-400" />}
                >
                  Decline
                </Button>

                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => handleRespond(inv.id, 'ACCEPT')}
                  isLoading={respondingId === inv.id}
                  leftIcon={<Check className="w-4 h-4" />}
                >
                  Accept & Join
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
