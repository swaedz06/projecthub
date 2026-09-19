import React, { useState } from 'react';
import { Milestone as MilestoneIcon, Plus, CheckCircle2, Calendar, Clock, Trash2 } from 'lucide-react';
import { Milestone, ProjectRole } from '../../types';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { Input, Textarea, Select } from '../common/Input';
import { EmptyState } from '../common/EmptyState';
import { useToast } from '../../contexts/ToastContext';
import api from '../../services/api';

interface MilestonesTabProps {
  projectId: string;
  milestones: Milestone[];
  onMilestonesUpdated: (milestones: Milestone[]) => void;
  currentUserRole?: ProjectRole;
  onProgressChanged?: () => void;
}

export const MilestonesTab: React.FC<MilestonesTabProps> = ({
  projectId,
  milestones,
  onMilestonesUpdated,
  currentUserRole,
  onProgressChanged,
}) => {
  const { success, error } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    deadline: '',
    status: 'UPCOMING',
    progress: 0,
  });

  const handleToggleComplete = async (m: Milestone) => {
    const newStatus = m.status === 'COMPLETED' ? 'IN_PROGRESS' : 'COMPLETED';
    try {
      const res = await api.patch(`/milestones/${m.id}`, { status: newStatus });
      const updated = milestones.map((item) => (item.id === m.id ? res.data.milestone : item));
      onMilestonesUpdated(updated);
      success(`Milestone marked as ${newStatus}`);
      if (onProgressChanged) onProgressChanged();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to update milestone status');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete milestone "${name}"?`)) return;
    try {
      await api.delete(`/milestones/${id}`);
      onMilestonesUpdated(milestones.filter((m) => m.id !== id));
      success('Milestone deleted');
      if (onProgressChanged) onProgressChanged();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to delete milestone');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.deadline) {
      error('Name and deadline are required.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post(`/milestones/project/${projectId}`, formData);
      onMilestonesUpdated([...milestones, res.data.milestone]);
      success('Milestone created successfully');
      setFormData({ name: '', description: '', deadline: '', status: 'UPCOMING', progress: 0 });
      setModalOpen(false);
      if (onProgressChanged) onProgressChanged();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to create milestone');
    } finally {
      setLoading(false);
    }
  };

  const isAuthorized = currentUserRole === 'LEADER' || currentUserRole === 'ADMIN';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">Project Milestones</h2>
          <p className="text-xs text-slate-400">
            Establish phase-gate reviews, thesis deliverables, and evaluation deadlines
          </p>
        </div>

        {isAuthorized && (
          <Button
            onClick={() => setModalOpen(true)}
            size="sm"
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add Milestone
          </Button>
        )}
      </div>

      {milestones.length === 0 ? (
        <EmptyState
          icon={<MilestoneIcon className="w-6 h-6" />}
          title="No milestones established"
          description="Create project milestones to track semester checkpoints and progress."
          actionText={isAuthorized ? 'Create Milestone' : undefined}
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="space-y-4">
          {milestones.map((m) => {
            const isCompleted = m.status === 'COMPLETED';
            const isOverdue = !isCompleted && new Date(m.deadline) < new Date();

            return (
              <div
                key={m.id}
                className={`p-5 rounded-xl border bg-surface-1 transition-all ${
                  isCompleted
                    ? 'border-emerald-500/30 bg-emerald-950/10'
                    : isOverdue
                    ? 'border-rose-500/40'
                    : 'border-border'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => isAuthorized && handleToggleComplete(m)}
                      disabled={!isAuthorized}
                      className={`p-1.5 rounded-lg border transition-colors mt-0.5 ${
                        isCompleted
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : 'bg-surface-2 text-slate-400 border-border hover:border-emerald-500/50 hover:text-emerald-400'
                      }`}
                      title={isAuthorized ? 'Toggle completion status' : 'Only leaders can toggle'}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>

                    <div>
                      <h3
                        className={`text-sm font-semibold ${
                          isCompleted ? 'text-slate-300 line-through' : 'text-white'
                        }`}
                      >
                        {m.name}
                      </h3>
                      {m.description && (
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                          {m.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>{new Date(m.deadline).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>

                    <span
                      className={`font-mono text-[10px] uppercase font-semibold px-2 py-0.5 rounded border ${
                        isCompleted
                          ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30'
                          : isOverdue
                          ? 'bg-rose-950/50 text-rose-400 border-rose-500/40'
                          : m.status === 'IN_PROGRESS'
                          ? 'bg-blue-950/40 text-blue-400 border-blue-500/30'
                          : 'bg-surface-2 text-slate-400 border-border'
                      }`}
                    >
                      {isOverdue ? 'OVERDUE' : m.status}
                    </span>

                    {isAuthorized && (
                      <button
                        onClick={() => handleDelete(m.id, m.name)}
                        className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-950/20"
                        title="Delete milestone"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-4 pt-3 border-t border-border/40 space-y-1.5">
                  <div className="flex justify-between text-[11px] font-mono text-slate-400">
                    <span>Phase Completion</span>
                    <span className="font-semibold text-slate-200">
                      {isCompleted ? 100 : m.progress}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-surface-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isCompleted ? 'bg-emerald-500' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${isCompleted ? 100 : m.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Milestone Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Milestone"
        subtitle="Set an evaluation deadline and academic deliverable"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Milestone Title"
            placeholder="e.g. Mid-term Prototype & Circuit Testing"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <Textarea
            label="Description / Checkpoint Details"
            placeholder="Deliverables required for committee sign-off..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={3}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Evaluation Deadline"
              type="date"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              required
            />

            <Select
              label="Initial Status"
              options={[
                { label: 'Upcoming', value: 'UPCOMING' },
                { label: 'In Progress', value: 'IN_PROGRESS' },
              ]}
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={loading}>
              Create Milestone
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
