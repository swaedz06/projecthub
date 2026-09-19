import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderGit2, ArrowLeft, ArrowRight, Code, Calendar, Globe, FileText, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Input, Textarea, Select } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

export const CreateProjectPage: React.FC = () => {
  const navigate = useNavigate();
  const { success, error } = useToast();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    department: 'CSE',
    category: 'AI/ML',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    technologies: '',
    objectives: '',
    repoUrl: '',
    demoUrl: '',
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.description) {
      error('Project title and description are required.');
      return;
    }

    if (new Date(formData.endDate) <= new Date(formData.startDate)) {
      error('Target completion date must be after the start date.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/projects', formData);
      success(`Project ${res.data.project.projectCode} proposed successfully!`);
      navigate(`/projects/${res.data.project.id}`);
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to create project.');
    } finally {
      setLoading(false);
    }
  };

  const departmentOptions = [
    { label: 'Computer Science & Engineering (CSE)', value: 'CSE' },
    { label: 'Electronics & Communication (ECE)', value: 'ECE' },
    { label: 'Electrical & Electronics (EEE)', value: 'EEE' },
    { label: 'Mechanical Engineering (MECH)', value: 'MECH' },
    { label: 'Civil Engineering (CIVIL)', value: 'CIVIL' },
    { label: 'Information Technology (IT)', value: 'IT' },
  ];

  const categoryOptions = [
    { label: 'AI & Machine Learning', value: 'AI/ML' },
    { label: 'Internet of Things (IoT) & Embedded', value: 'IoT' },
    { label: 'Cybersecurity & Cryptography', value: 'Cybersecurity' },
    { label: 'Hardware & Power Systems', value: 'Hardware' },
    { label: 'Web Application & Cloud Systems', value: 'Web' },
    { label: 'Mobile & Ubiquitous Computing', value: 'Mobile' },
    { label: 'Robotics & Automation', value: 'Robotics' },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border/40 pb-4">
        <button
          onClick={() => navigate('/projects')}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-2 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>Propose Academic Project</span>
          </h1>
          <p className="text-xs text-slate-400">
            Initialize your project workspace, generate a unique ID, and invite project collaborators
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-xl bg-surface-1 border border-border shadow-2xl space-y-6">
        {/* Core Metadata */}
        <div className="space-y-4">
          <h2 className="text-xs font-mono uppercase tracking-wider text-indigo-300 font-semibold flex items-center gap-2">
            <FileText className="w-4 h-4" />
            <span>Project Identification & Scope</span>
          </h2>

          <Input
            label="Project Name / Title"
            placeholder="e.g. Autonomous Search-and-Rescue Quadcopter"
            value={formData.title}
            onChange={(e) => handleChange('title', e.target.value)}
            required
          />

          <Textarea
            label="Abstract / Technical Summary"
            placeholder="Detailed description of the engineering problem, methodology, and expected outcomes..."
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            rows={4}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Academic Department"
              options={departmentOptions}
              value={formData.department}
              onChange={(e) => handleChange('department', e.target.value)}
            />

            <Select
              label="Technical Category"
              options={categoryOptions}
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
            />
          </div>
        </div>

        {/* Schedule */}
        <div className="space-y-4 pt-4 border-t border-border/60">
          <h2 className="text-xs font-mono uppercase tracking-wider text-indigo-300 font-semibold flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>Timeline & Milestones</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Official Start Date"
              type="date"
              value={formData.startDate}
              onChange={(e) => handleChange('startDate', e.target.value)}
              required
            />

            <Input
              label="Target Completion Deadline"
              type="date"
              value={formData.endDate}
              onChange={(e) => handleChange('endDate', e.target.value)}
              required
            />
          </div>
        </div>

        {/* Technical Specs */}
        <div className="space-y-4 pt-4 border-t border-border/60">
          <h2 className="text-xs font-mono uppercase tracking-wider text-indigo-300 font-semibold flex items-center gap-2">
            <Code className="w-4 h-4" />
            <span>Technologies & Repositories</span>
          </h2>

          <Input
            label="Technology Stack (comma-separated)"
            placeholder="e.g. Python, PyTorch, React, WebAssembly, FastAPI"
            value={formData.technologies}
            onChange={(e) => handleChange('technologies', e.target.value)}
            helperText="Used to categorize and filter in showcase and search."
          />

          <Textarea
            label="Key Objectives / Deliverables"
            placeholder="List 3-4 main deliverables expected for graduation credit..."
            value={formData.objectives}
            onChange={(e) => handleChange('objectives', e.target.value)}
            rows={3}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Source Code Repository URL (Optional)"
              placeholder="https://github.com/org/repo"
              value={formData.repoUrl}
              onChange={(e) => handleChange('repoUrl', e.target.value)}
              leftIcon={<Globe className="w-4 h-4" />}
            />

            <Input
              label="Live Deployment / Demo URL (Optional)"
              placeholder="https://demo.projecthub.edu"
              value={formData.demoUrl}
              onChange={(e) => handleChange('demoUrl', e.target.value)}
              leftIcon={<Globe className="w-4 h-4" />}
            />
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="p-4 rounded-lg bg-surface-2/60 border border-border flex items-start gap-3 text-xs text-slate-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Upon creation, you will automatically be designated as the <strong className="text-white">Project Leader</strong> with administrative rights to invite teammates, create Kanban tasks, upload SRS documents, and manage deadlines.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate('/projects')}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={loading}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Create Project Workspace
          </Button>
        </div>
      </form>
    </div>
  );
};
