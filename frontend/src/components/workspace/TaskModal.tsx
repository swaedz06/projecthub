import React, { useState } from 'react';
import {
  X,
  Calendar,
  User,
  Tag,
  MessageSquare,
  Send,
  Trash2,
  CheckCircle2,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { Task, ProjectRole, User as UserType } from '../../types';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Textarea } from '../common/Input';
import { useToast } from '../../contexts/ToastContext';
import api from '../../services/api';

interface TaskModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onTaskUpdated: (updated: Task) => void;
  onTaskDeleted?: (taskId: string) => void;
  currentUserRole?: ProjectRole;
  projectMembers: Array<{ user: UserType; role: string }>;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  task,
  isOpen,
  onClose,
  onTaskUpdated,
  onTaskDeleted,
  currentUserRole,
  projectMembers,
}) => {
  const { success, error } = useToast();
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  if (!isOpen || !task) return null;

  const handleStatusChange = async (newStatus: string) => {
    try {
      setUpdatingStatus(true);
      const res = await api.patch(`/tasks/${task.id}`, { status: newStatus });
      onTaskUpdated(res.data.task);
      success(`Task moved to ${newStatus}`);
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to update task status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handlePriorityChange = async (newPriority: string) => {
    try {
      const res = await api.patch(`/tasks/${task.id}`, { priority: newPriority });
      onTaskUpdated(res.data.task);
      success('Priority updated');
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to update priority');
    }
  };

  const handleAssigneeChange = async (newAssigneeId: string) => {
    try {
      const res = await api.patch(`/tasks/${task.id}`, { assigneeId: newAssigneeId || null });
      onTaskUpdated(res.data.task);
      success('Assignee updated');
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to update assignee');
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setSubmittingComment(true);
    try {
      const res = await api.post(`/tasks/${task.id}/comments`, { content: commentText });
      const updatedComments = [...(task.comments || []), res.data.comment];
      onTaskUpdated({ ...task, comments: updatedComments });
      setCommentText('');
      success('Comment added');
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to post comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete task ${task.taskCode || task.title}?`)) return;
    try {
      await api.delete(`/tasks/${task.id}`);
      success('Task deleted');
      onClose();
      if (onTaskDeleted) onTaskDeleted(task.id);
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to delete task');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-3xl bg-surface-1 border border-border rounded-xl shadow-2xl z-10 my-8 overflow-hidden animate-fade-in flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface-2/40">
          <div className="flex items-center gap-2.5">
            {task.taskCode && (
              <span className="font-mono text-xs font-semibold text-indigo-300 bg-indigo-950/50 px-2 py-0.5 rounded border border-indigo-500/30">
                {task.taskCode}
              </span>
            )}
            <Badge variant="status" status={task.status}>
              {task.status}
            </Badge>
            <Badge variant="priority" priority={task.priority}>
              {task.priority}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            {(currentUserRole === 'LEADER' || currentUserRole === 'ADMIN') && (
              <button
                onClick={handleDelete}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 transition-colors"
                title="Delete task"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-2 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Title & Description */}
          <div>
            <h2 className="text-lg font-bold text-white leading-snug">{task.title}</h2>
            {task.description ? (
              <p className="text-sm text-slate-300 mt-2 leading-relaxed whitespace-pre-line bg-surface-2/30 p-3 rounded-lg border border-border/50">
                {task.description}
              </p>
            ) : (
              <p className="text-xs text-slate-500 italic mt-2">No description provided for this task.</p>
            )}
          </div>

          {/* Quick Controls Toolbar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-surface-2/50 border border-border text-xs">
            {/* Status Select */}
            <div className="space-y-1.5">
              <label className="text-slate-400 font-mono uppercase text-[10px] font-semibold">
                Status
              </label>
              <select
                value={task.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={updatingStatus}
                className="w-full bg-surface-1 text-slate-200 border border-border rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500 font-mono"
              >
                <option value="TODO">TODO</option>
                <option value="IN_PROGRESS">IN PROGRESS</option>
                <option value="IN_REVIEW">IN REVIEW</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>
            </div>

            {/* Priority Select */}
            <div className="space-y-1.5">
              <label className="text-slate-400 font-mono uppercase text-[10px] font-semibold">
                Priority
              </label>
              <select
                value={task.priority}
                onChange={(e) => handlePriorityChange(e.target.value)}
                className="w-full bg-surface-1 text-slate-200 border border-border rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500 font-mono"
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="URGENT">URGENT</option>
              </select>
            </div>

            {/* Assignee Select */}
            <div className="space-y-1.5">
              <label className="text-slate-400 font-mono uppercase text-[10px] font-semibold">
                Assignee
              </label>
              <select
                value={task.assigneeId || ''}
                onChange={(e) => handleAssigneeChange(e.target.value)}
                className="w-full bg-surface-1 text-slate-200 border border-border rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
              >
                <option value="">Unassigned</option>
                {projectMembers.map((m) => (
                  <option key={m.user.id} value={m.user.id}>
                    {m.user.fullName} ({m.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Metadata Badges */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
            {task.dueDate && (
              <div className="flex items-center gap-1.5 font-mono">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                <span>Due {new Date(task.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
            )}

            {task.labels && (
              <div className="flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-slate-500" />
                <div className="flex gap-1 flex-wrap">
                  {task.labels.split(',').map((label, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded bg-surface-2 border border-border text-[11px] font-mono text-slate-300"
                    >
                      {label.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Comments Section */}
          <div className="pt-4 border-t border-border/70 space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-400" />
              <span>Discussion Thread ({task.comments?.length || 0})</span>
            </h3>

            {/* Comments List */}
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {!task.comments || task.comments.length === 0 ? (
                <p className="text-xs text-slate-500 italic py-2">
                  No comments yet. Start the discussion below.
                </p>
              ) : (
                task.comments.map((c) => (
                  <div key={c.id} className="p-3 rounded-lg bg-surface-2/40 border border-border/60 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-indigo-600/30 text-indigo-300 flex items-center justify-center text-[10px] font-bold">
                          {c.user.fullName?.charAt(0) || 'U'}
                        </div>
                        <span className="font-semibold text-slate-200">{c.user.fullName}</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">
                        {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} &bull; {new Date(c.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 pl-7 leading-relaxed">{c.content}</p>
                  </div>
                ))
              )}
            </div>

            {/* Add Comment Form */}
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                placeholder="Leave feedback or ask a technical question..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 bg-surface-2 text-slate-100 placeholder-slate-500 text-xs rounded-lg border border-border px-3 py-2 focus:outline-none focus:border-indigo-500"
              />
              <Button
                type="submit"
                size="sm"
                isLoading={submittingComment}
                rightIcon={<Send className="w-3.5 h-3.5" />}
              >
                Comment
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
