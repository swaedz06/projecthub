import React, { useState, useEffect } from 'react';
import {
  FileCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  Code,
  User,
  AlertTriangle,
} from 'lucide-react';
import api from '../../services/api';
import { Project } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Textarea } from '../../components/common/Input';
import { EmptyState } from '../../components/common/EmptyState';
import { CardSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../contexts/ToastContext';

export const AdminApprovalsPage: React.FC = () => {
  const [pendingProjects, setPendingProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const { success, error } = useToast();

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchPending = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/projects?status=PENDING_APPROVAL');
      setPendingProjects(res.data.projects || []);
    } catch (err) {
      console.error('Failed to load pending projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleApprove = async (id: string, code: string) => {
    setProcessingId(id);
    try {
      await api.post(`/admin/projects/${id}/review`, { status: 'ACTIVE' });
      success(`Project ${code} approved and marked ACTIVE! 🚀`);
      setPendingProjects((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to approve project');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;

    setProcessingId(selectedProject.id);
    try {
      await api.post(`/admin/projects/${selectedProject.id}/review`, {
        status: 'REJECTED',
        rejectionReason: rejectionReason || 'Proposal does not fulfill semester capstone criteria.',
      });
      success(`Project ${selectedProject.projectCode} rejected. Reason logged.`);
      setPendingProjects((prev) => prev.filter((p) => p.id !== selectedProject.id));
      setRejectModalOpen(false);
      setRejectionReason('');
      setSelectedProject(null);
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to reject project');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-border/40 pb-5">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <FileCheck className="w-6 h-6 text-amber-400" />
          <span>Project Proposal Approvals</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Review academic scope, departmental alignment, and technical deliverables before authorizing projects
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : pendingProjects.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="w-6 h-6 text-emerald-400" />}
          title="No pending approval submissions"
          description="All student proposals have been evaluated. Newly submitted projects will appear here."
        />
      ) : (
        <div className="space-y-4">
          {pendingProjects.map((p) => (
            <div
              key={p.id}
              className="p-6 rounded-xl bg-surface-1 border border-border space-y-4 hover:border-slate-600 transition-all shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold text-amber-300 bg-amber-950/40 px-2.5 py-0.5 rounded border border-amber-500/30">
                    {p.projectCode}
                  </span>
                  <Badge variant="category">{p.department}</Badge>
                  <Badge variant="category">{p.category}</Badge>
                  <Badge variant="status" status={p.status}>
                    {p.status}
                  </Badge>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>Proposed {new Date(p.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>
              </div>

              <div>
                <h2 className="text-base font-semibold text-white">{p.title}</h2>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed whitespace-pre-line">
                  {p.description}
                </p>
              </div>

              {/* Creator & Tech Specs */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border/50 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  <span>Lead Student: <strong className="text-slate-200">{p.creator?.fullName}</strong> ({p.creator?.email})</span>
                </div>

                <div className="flex items-center gap-1.5 font-mono text-[11px]">
                  <Code className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="text-slate-300">{p.technologies}</span>
                </div>
              </div>

              {/* Approval Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/50">
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => {
                    setSelectedProject(p);
                    setRejectModalOpen(true);
                  }}
                  leftIcon={<XCircle className="w-4 h-4" />}
                >
                  Reject with Reason
                </Button>

                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => handleApprove(p.id, p.projectCode)}
                  isLoading={processingId === p.id}
                  leftIcon={<CheckCircle2 className="w-4 h-4" />}
                >
                  Approve Proposal
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Reject Project Proposal"
        subtitle={`Provide feedback to the student team for ${selectedProject?.projectCode}`}
      >
        <form onSubmit={handleReject} className="space-y-4">
          <Textarea
            label="Rejection Reason & Required Modifications"
            placeholder="Explain why this proposal is rejected (e.g. scope is too broad, duplicate of previous project, lack of hardware feasibility)..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            rows={4}
            required
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="ghost" onClick={() => setRejectModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              isLoading={processingId === selectedProject?.id}
            >
              Confirm Rejection
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
