import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderGit2,
  Plus,
  Search,
  Filter,
  Users,
  Calendar,
  Layers,
  ArrowUpDown,
} from 'lucide-react';
import api from '../../services/api';
import { Project } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { CardSkeleton } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/EmptyState';

export const ProjectsPage: React.FC = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (department !== 'ALL') params.append('department', department);
      if (category !== 'ALL') params.append('category', category);
      if (status !== 'ALL') params.append('status', status);
      if (sortBy) params.append('sortBy', sortBy);

      const res = await api.get(`/projects?${params.toString()}`);
      setProjects(res.data.projects || []);
    } catch (err) {
      console.error('Failed to load projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchProjects, 200);
    return () => clearTimeout(timer);
  }, [search, department, category, status, sortBy]);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <FolderGit2 className="w-6 h-6 text-indigo-400" />
            <span>My Projects</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Projects you lead or collaborate on across university departments
          </p>
        </div>

        <Button
          onClick={() => navigate('/projects/new')}
          size="sm"
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Propose Project
        </Button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="p-4 rounded-xl bg-surface-1 border border-border flex flex-col md:flex-row items-center gap-3 justify-between">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by code, title, tech..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-surface-2 text-slate-100 placeholder-slate-500 text-xs rounded-lg border border-border pl-9 pr-3 py-2 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Status Filter */}
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="bg-surface-2 text-slate-200 text-xs rounded-lg border border-border px-3 py-2 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="PENDING_APPROVAL">PENDING APPROVAL</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="ON_HOLD">ON HOLD</option>
            <option value="REJECTED">REJECTED</option>
          </select>

          {/* Department Filter */}
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="bg-surface-2 text-slate-200 text-xs rounded-lg border border-border px-3 py-2 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Departments</option>
            <option value="CSE">CSE</option>
            <option value="ECE">ECE</option>
            <option value="EEE">EEE</option>
            <option value="MECH">MECH</option>
            <option value="CIVIL">CIVIL</option>
          </select>

          {/* Category Filter */}
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-surface-2 text-slate-200 text-xs rounded-lg border border-border px-3 py-2 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Categories</option>
            <option value="AI/ML">AI/ML</option>
            <option value="IoT">IoT</option>
            <option value="Cybersecurity">Cybersecurity</option>
            <option value="Hardware">Hardware</option>
            <option value="Web">Web</option>
            <option value="Mobile">Mobile</option>
            <option value="Cloud">Cloud</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-surface-2 text-slate-200 text-xs rounded-lg border border-border px-3 py-2 focus:outline-none focus:border-indigo-500 font-mono"
          >
            <option value="newest">Sort: Newest</option>
            <option value="deadline">Sort: Deadline</option>
            <option value="progress">Sort: Progress</option>
            <option value="name">Sort: Name</option>
          </select>
        </div>
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={<FolderGit2 className="w-6 h-6" />}
          title="No projects found"
          description={
            search || department !== 'ALL' || status !== 'ALL'
              ? 'No projects match your current filter query. Try clearing filters.'
              : 'You have not joined or proposed any projects yet.'
          }
          actionText="Create Project"
          onAction={() => navigate('/projects/new')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((p) => (
            <div
              key={p.id}
              onClick={() => navigate(`/projects/${p.id}`)}
              className="p-5 rounded-xl bg-surface-1 border border-border hover:border-slate-600 hover:shadow-card-hover transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div className="space-y-3">
                {/* Header: Code, Dept, Role */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-indigo-300 bg-indigo-950/40 px-2.5 py-0.5 rounded border border-indigo-500/30">
                      {p.projectCode}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {p.department}
                    </span>
                  </div>

                  <span
                    className={`font-mono text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border ${
                      p.userRole === 'LEADER'
                        ? 'bg-indigo-950/60 text-indigo-300 border-indigo-500/30'
                        : 'bg-surface-2 text-slate-400 border-border'
                    }`}
                  >
                    {p.userRole || 'MEMBER'}
                  </span>
                </div>

                {/* Title & Description */}
                <div>
                  <h3 className="text-base font-semibold text-white group-hover:text-indigo-300 transition-colors line-clamp-1">
                    {p.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {p.description}
                  </p>
                </div>

                {/* Category & Status */}
                <div className="flex items-center gap-2 flex-wrap pt-1">
                  <Badge variant="category">{p.category}</Badge>
                  <Badge variant="status" status={p.status}>
                    {p.status}
                  </Badge>
                  <Badge variant="health" health={p.health}>
                    {p.health}
                  </Badge>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5 pt-2">
                  <div className="flex justify-between text-xs font-mono text-slate-400">
                    <span>Progress</span>
                    <span className="font-semibold text-slate-200">{p.progress}%</span>
                  </div>
                  <div className="h-2 w-full bg-surface-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        p.progress === 100
                          ? 'bg-emerald-500'
                          : p.health === 'AT_RISK'
                          ? 'bg-amber-500'
                          : p.health === 'OVERDUE'
                          ? 'bg-rose-500'
                          : 'bg-indigo-500'
                      }`}
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Card Footer: Deadline & Team Count */}
              <div className="mt-5 pt-3 border-t border-border/50 flex items-center justify-between text-xs text-slate-400 font-mono">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>Due {new Date(p.endDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>

                <div className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-slate-500" />
                  <span>{p.memberCount || 1} {p.memberCount === 1 ? 'member' : 'members'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
