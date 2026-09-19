import React, { useState } from 'react';
import {
  Calendar,
  Layers,
  Code,
  Globe,
  CheckCircle2,
  Users,
  Sparkles,
  FileText,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { Project, ProjectRole } from '../../types';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { Input, Textarea } from '../common/Input';
import { useToast } from '../../contexts/ToastContext';
import api from '../../services/api';

interface OverviewTabProps {
  project: Project;
  onProjectUpdated: (updated: Project) => void;
  currentUserRole?: ProjectRole;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  project,
  onProjectUpdated,
  currentUserRole,
}) => {
  const { success, error } = useToast();
  const [showcaseModalOpen, setShowcaseModalOpen] = useState(false);
  const [submittingShowcase, setSubmittingShowcase] = useState(false);
  const [completingProject, setCompletingProject] = useState(false);

  const [showcaseForm, setShowcaseForm] = useState({
    coverImage: project.showcase?.coverImage || '',
    videoUrl: project.showcase?.videoUrl || '',
    highlights: project.showcase?.highlights || '',
  });

  const isLeader = currentUserRole === 'LEADER' || currentUserRole === 'ADMIN';

  const handleCompleteProject = async () => {
    if (!window.confirm('Mark this project as COMPLETED? This will freeze the workspace schedule and enable showcase publishing.')) {
      return;
    }

    setCompletingProject(true);
    try {
      const res = await api.post(`/projects/${project.id}/complete`);
      onProjectUpdated({ ...project, ...res.data.project });
      success('Project marked as COMPLETED! 🎉');
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to complete project');
    } finally {
      setCompletingProject(false);
    }
  };

  const handleSubmitShowcase = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingShowcase(true);
    try {
      const res = await api.post('/showcase', {
        projectId: project.id,
        ...showcaseForm,
      });
      success('Project submitted to college Showcase Gallery! 🌟');
      setShowcaseModalOpen(false);
      onProjectUpdated({
        ...project,
        showcase: res.data.showcase,
      });
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to submit showcase.');
    } finally {
      setSubmittingShowcase(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Rejection / Approval Banner if applicable */}
      {project.status === 'REJECTED' && project.rejectionReason && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/40 flex items-start gap-3 text-xs text-rose-200">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-rose-300">Proposal Feedback / Revision Required</p>
            <p className="mt-1">{project.rejectionReason}</p>
          </div>
        </div>
      )}

      {project.status === 'PENDING_APPROVAL' && (
        <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/40 flex items-start gap-3 text-xs text-amber-200">
          <Calendar className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-300">Pending Department Approval</p>
            <p className="mt-1">
              Your academic proposal is currently queued for evaluation by the department administrator. You can begin setting up tasks and milestones in the meantime.
            </p>
          </div>
        </div>
      )}

      {/* Main Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Details & Objectives */}
        <div className="lg:col-span-2 space-y-6">
          {/* Abstract */}
          <div className="p-6 rounded-xl bg-surface-1 border border-border space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-400" />
              <span>Project Abstract & Objectives</span>
            </h3>
            <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
              {project.description}
            </p>

            {project.objectives && (
              <div className="pt-3 border-t border-border/50">
                <span className="text-xs font-semibold text-slate-300 block mb-1">
                  Deliverables & Milestones:
                </span>
                <p className="text-xs text-slate-400 leading-relaxed whitespace-pre-line">
                  {project.objectives}
                </p>
              </div>
            )}
          </div>

          {/* Technology Stack & Repositories */}
          <div className="p-6 rounded-xl bg-surface-1 border border-border space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-2">
              <Code className="w-4 h-4 text-indigo-400" />
              <span>Technology Stack & Links</span>
            </h3>

            <div className="flex flex-wrap gap-2">
              {project.technologies.split(',').map((tech, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-md text-xs font-mono bg-surface-2 text-indigo-300 border border-border"
                >
                  {tech.trim()}
                </span>
              ))}
            </div>

            <div className="pt-3 border-t border-border/50 flex flex-wrap gap-4 text-xs font-mono">
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  <Globe className="w-4 h-4" />
                  <span>{project.repoUrl}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}

              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  <Globe className="w-4 h-4" />
                  <span>{project.demoUrl}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Right Col: Health, Progress, Actions */}
        <div className="space-y-6">
          {/* Progress & Health Scorecard */}
          <div className="p-6 rounded-xl bg-surface-1 border border-border space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
              Lifecycle Status
            </h3>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Health Index</span>
                <Badge variant="health" health={project.health}>
                  {project.health}
                </Badge>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">State</span>
                <Badge variant="status" status={project.status}>
                  {project.status}
                </Badge>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Department</span>
                <span className="text-xs font-mono text-slate-200">{project.department}</span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2 pt-2 border-t border-border/50">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Overall Progress</span>
                <span className="font-bold text-white">{project.progress}%</span>
              </div>
              <div className="h-2.5 w-full bg-surface-2 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500 leading-tight">
                Calculated in real-time from completed Kanban tasks and verified milestones.
              </p>
            </div>

            {/* Date Schedule */}
            <div className="pt-2 border-t border-border/50 space-y-1.5 text-xs font-mono text-slate-400">
              <div className="flex justify-between">
                <span>Start Date:</span>
                <span className="text-slate-200">
                  {new Date(project.startDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Deadline:</span>
                <span className="text-slate-200">
                  {new Date(project.endDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
            </div>
          </div>

          {/* Project Completion & Showcase Actions */}
          {isLeader && (
            <div className="p-5 rounded-xl bg-surface-1 border border-border space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
                Milestone Sign-off
              </h3>

              {project.status !== 'COMPLETED' ? (
                <Button
                  onClick={handleCompleteProject}
                  isLoading={completingProject}
                  variant="primary"
                  className="w-full"
                  leftIcon={<CheckCircle2 className="w-4 h-4" />}
                >
                  Mark Project Completed
                </Button>
              ) : (
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Project successfully completed on {new Date(project.completedAt || Date.now()).toLocaleDateString()}</span>
                  </div>

                  <Button
                    onClick={() => setShowcaseModalOpen(true)}
                    variant="outline"
                    className="w-full"
                    leftIcon={<Sparkles className="w-4 h-4 text-amber-400" />}
                  >
                    {project.showcase ? 'Update Showcase Entry' : 'Publish to Innovation Showcase'}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Showcase Submission Modal */}
      <Modal
        isOpen={showcaseModalOpen}
        onClose={() => setShowcaseModalOpen(false)}
        title="Publish to College Showcase Gallery"
        subtitle="Feature your completed project in the digital innovation exhibition"
      >
        <form onSubmit={handleSubmitShowcase} className="space-y-4">
          <Input
            label="Cover Image URL (Web-accessible image)"
            placeholder="https://images.unsplash.com/photo-..."
            value={showcaseForm.coverImage}
            onChange={(e) => setShowcaseForm({ ...showcaseForm, coverImage: e.target.value })}
            helperText="High-resolution banner representing your hardware or application."
          />

          <Input
            label="Demo / Presentation Video URL (YouTube, Vimeo, etc.)"
            placeholder="https://youtube.com/watch?v=..."
            value={showcaseForm.videoUrl}
            onChange={(e) => setShowcaseForm({ ...showcaseForm, videoUrl: e.target.value })}
          />

          <Textarea
            label="Project Highlights & Awards"
            placeholder="e.g. 1st Place at Tech Expo 2026, Published paper at IEEE conference..."
            value={showcaseForm.highlights}
            onChange={(e) => setShowcaseForm({ ...showcaseForm, highlights: e.target.value })}
            rows={3}
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="ghost" onClick={() => setShowcaseModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submittingShowcase} leftIcon={<Sparkles className="w-4 h-4" />}>
              Publish Entry
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
