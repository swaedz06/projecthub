import React, { useState } from 'react';
import { Users, UserPlus, ShieldCheck, Mail, Trash2, CheckCircle2 } from 'lucide-react';
import { ProjectRole, User as UserType } from '../../types';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { Input, Select } from '../common/Input';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';

interface TeamTabProps {
  projectId: string;
  teamName?: string;
  members: Array<{
    id: string;
    role: ProjectRole;
    user: UserType;
    totalTasks?: number;
    completedTasks?: number;
    contributionScore?: number;
  }>;
  onMembersUpdated: () => void;
  currentUserRole?: ProjectRole;
}

export const TeamTab: React.FC<TeamTabProps> = ({
  projectId,
  teamName,
  members,
  onMembersUpdated,
  currentUserRole,
}) => {
  const { user } = useAuth();
  const { success, error, info } = useToast();
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('MEMBER');
  const [inviting, setInviting] = useState(false);

  const isLeader = currentUserRole === 'LEADER' || currentUserRole === 'ADMIN';

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) {
      error('Please specify a college email address.');
      return;
    }

    setInviting(true);
    try {
      const res = await api.post(`/team/project/${projectId}/invite`, {
        email: inviteEmail.trim(),
        role: inviteRole,
      });

      success('Invitation dispatched successfully!');
      if (res.data.emailNotice) {
        info(`Notification: ${res.data.emailNotice}`);
      }

      setInviteModalOpen(false);
      setInviteEmail('');
      onMembersUpdated();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to send invitation.');
    } finally {
      setInviting(false);
    }
  };

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    if (!window.confirm(`Remove ${memberName} from the project team?`)) return;

    try {
      await api.delete(`/team/project/${projectId}/members/${memberId}`);
      success(`${memberName} removed from project.`);
      onMembersUpdated();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to remove member.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">
            {teamName || 'Project Team Roster'}
          </h2>
          <p className="text-xs text-slate-400">
            Collaborators, leaders, task distribution, and participation metrics
          </p>
        </div>

        {isLeader && (
          <Button
            onClick={() => setInviteModalOpen(true)}
            size="sm"
            leftIcon={<UserPlus className="w-4 h-4" />}
          >
            Invite Student
          </Button>
        )}
      </div>

      {/* Team Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map((m) => {
          const isCurrentProjectLeader = m.role === 'LEADER';
          const canRemove = isLeader && !isCurrentProjectLeader && m.user.id !== user?.id;

          return (
            <div
              key={m.id || m.user.id}
              className="p-5 rounded-xl bg-surface-1 border border-border flex flex-col justify-between space-y-4 hover:border-slate-600 transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  {m.user.avatarUrl ? (
                    <img
                      src={m.user.avatarUrl}
                      alt={m.user.fullName}
                      className="w-10 h-10 rounded-full object-cover border border-border"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 flex items-center justify-center font-bold text-sm">
                      {m.user.fullName.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      {m.user.fullName}
                    </h3>
                    <p className="text-[11px] font-mono text-slate-400 truncate max-w-[160px]">
                      {m.user.email}
                    </p>
                  </div>
                </div>

                <Badge variant="role">
                  {m.role}
                </Badge>
              </div>

              {/* Department & Academic Info */}
              <div className="text-xs text-slate-400 space-y-1 bg-surface-2/40 p-2.5 rounded-lg border border-border/50">
                <div className="flex justify-between">
                  <span className="text-slate-500">Department:</span>
                  <span className="font-mono text-slate-300">{m.user.department || 'General'}</span>
                </div>
                {m.user.studentId && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Student ID:</span>
                    <span className="font-mono text-slate-300">{m.user.studentId}</span>
                  </div>
                )}
                {m.user.year && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Year:</span>
                    <span className="font-mono text-slate-300">{m.user.year}</span>
                  </div>
                )}
              </div>

              {/* Work Contribution Metrics */}
              <div className="space-y-1.5 pt-2 border-t border-border/50">
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>Task Execution</span>
                  <span className="text-slate-200">
                    {m.completedTasks || 0} / {m.totalTasks || 0} completed
                  </span>
                </div>
                <div className="h-1.5 w-full bg-surface-2 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                    style={{ width: `${m.contributionScore || 0}%` }}
                  />
                </div>
              </div>

              {canRemove && (
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => handleRemoveMember(m.id, m.user.fullName)}
                    className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 p-1 hover:bg-rose-950/20 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove from team</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Invite Modal */}
      <Modal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        title="Invite Student Collaborator"
        subtitle="Send an official in-app and email invitation to join this academic project"
      >
        <form onSubmit={handleSendInvite} className="space-y-4">
          <Input
            label="Student Email Address"
            type="email"
            placeholder="e.g. teammate@college.edu"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            leftIcon={<Mail className="w-4 h-4" />}
            helperText="The student will receive an in-app invite and Nodemailer SMTP email."
            required
          />

          <Select
            label="Assigned Project Role"
            options={[
              { label: 'Member (Tasks, Documents & Milestones)', value: 'MEMBER' },
              { label: 'Co-Leader (Full Workspace Admin)', value: 'LEADER' },
            ]}
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value)}
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="ghost" onClick={() => setInviteModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={inviting}
              leftIcon={<Mail className="w-4 h-4" />}
            >
              Send Invitation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
