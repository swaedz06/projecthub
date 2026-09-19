import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Input, Textarea, Select } from '../common/Input';
import { Button } from '../common/Button';
import { useToast } from '../../contexts/ToastContext';
import api from '../../services/api';
import { Task, User } from '../../types';

interface CreateTaskModalProps {
  projectId: string;
  isOpen: boolean;
  onClose: () => void;
  onTaskCreated: (task: Task) => void;
  members: Array<{ user: User; role: string }>;
}

export const CreateTaskModal: React.FC<CreateTaskModalProps> = ({
  projectId,
  isOpen,
  onClose,
  onTaskCreated,
  members,
}) => {
  const { success, error } = useToast();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    assigneeId: '',
    dueDate: '',
    labels: '',
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      error('Task title is required.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post(`/tasks/project/${projectId}`, formData);
      success('Task created successfully');
      onTaskCreated(res.data.task);
      setFormData({
        title: '',
        description: '',
        priority: 'MEDIUM',
        assigneeId: '',
        dueDate: '',
        labels: '',
      });
      onClose();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  const priorityOptions = [
    { label: 'Low', value: 'LOW' },
    { label: 'Medium', value: 'MEDIUM' },
    { label: 'High', value: 'HIGH' },
    { label: 'Urgent', value: 'URGENT' },
  ];

  const assigneeOptions = [
    { label: 'Unassigned', value: '' },
    ...members.map((m) => ({
      label: `${m.user.fullName} (${m.role})`,
      value: m.user.id,
    })),
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Task"
      subtitle="Define a work item, assign a team member, and establish priority"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Task Title"
          placeholder="e.g. Implement Dijkstra 3D multi-floor routing"
          value={formData.title}
          onChange={(e) => handleChange('title', e.target.value)}
          required
        />

        <Textarea
          label="Description & Acceptance Criteria"
          placeholder="Describe implementation details, edge cases, and expected deliverable..."
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          rows={3}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Priority Level"
            options={priorityOptions}
            value={formData.priority}
            onChange={(e) => handleChange('priority', e.target.value)}
          />

          <Select
            label="Assignee"
            options={assigneeOptions}
            value={formData.assigneeId}
            onChange={(e) => handleChange('assigneeId', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Target Due Date"
            type="date"
            value={formData.dueDate}
            onChange={(e) => handleChange('dueDate', e.target.value)}
          />

          <Input
            label="Labels (comma-separated)"
            placeholder="e.g. Frontend, API, Algorithm"
            value={formData.labels}
            onChange={(e) => handleChange('labels', e.target.value)}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={loading}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Create Task
          </Button>
        </div>
      </form>
    </Modal>
  );
};
