import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderGit2, Search, Filter, Calendar, Users, Eye, ExternalLink } from 'lucide-react';
import api from '../../services/api';
import { Project } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { CardSkeleton } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/EmptyState';

export const AdminProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const navigate = useNavigate();

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (department !== 'ALL') params.append('department', department);
      if (category !== 'ALL') params.append('category', category);
      if (status !== 'ALL') params.append('status', status);

      const res = await api.get(`/admin/projects?${params.toString()}`);
      setProjects(res.data.projects || []);
    } catch (err) {
      console.error('Failed to load admin projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchProjects, 200);
    return () => clearTimeout(timer);
  }, [search, department, category, status]);

  return (
    <div className="space-y-6">
      <div className="border-b border-border/40 pb-5">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <FolderGit2 className="w-6 h-6 text-amber-400" />
          <span>Institutional Projects Directory</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Complete registry of all student capstone projects, research proposals, and engineering initiatives
        </p>
      </div>

      {/* Toolbar */}
      <div className="p-4 rounded-xl bg-surface-1 border border-border flex flex-col md:flex-row items-center gap-3 justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search code, title, student..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-surface-2 text-slate-100 placeholder-slate-500 text-xs rounded-lg border border-border pl-9 pr-3 py-2 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="bg-surface-2 text-slate-200 text-xs rounded-lg border border-border px-3 py-2 focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="PENDING_APPROVAL">PENDING APPROVAL</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="REJECTED">REJECTED</option>
            <option value="OVERDUE">OVERDUE</option>
          </select>

          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="bg-surface-2 text-slate-200 text-xs rounded-lg border border-border px-3 py-2 focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">All Departments</option>
            <option value="CSE">CSE</option>
            <option value="ECE">ECE</option>
            <option value="EEE">EEE</option>
            <option value="MECH">MECH</option>
            <option value="CIVIL">CIVIL</option>
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-surface-2 text-slate-200 text-xs rounded-lg border border-border px-3 py-2 focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">All Categories</option>
            <option value="AI/ML">AI/ML</option>
            <option value="IoT">IoT</option>
            <option value="Cybersecurity">Cybersecurity</option>
            <option value="Hardware">Hardware</option>
            <option value="Web">Web</option>
          </select>
        </div>
      </div>

      {/* Projects Table */}
      {loading ? (
        <div className="space-y-3">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={<FolderGit2 className="w-6 h-6" />}
          title="No projects found"
          description="No institutional projects match your search criteria."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface-1">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-2/40 text-slate-400 font-mono uppercase text-[10px]">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Code & Title</th>
                <th className="px-4 py-3.5 font-semibold">Department</th>
                <th className="px-4 py-3.5 font-semibold">Lead Student</th>
                <th className="px-4 py-3.5 font-semibold">Status</th>
                <th className="px-4 py-3.5 font-semibold">Progress</th>
                <th className="px-4 py-3.5 font-semibold">Deadline</th>
                <th className="px-5 py-3.5 font-semibold text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-slate-200">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-surface-2/30 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-indigo-300 bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-500/30">
                        {p.projectCode}
                      </span>
                      <span className="font-semibold text-white truncate max-w-xs">
                        {p.title}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-3.5 font-mono text-slate-300">
                    {p.department}
                  </td>

                  <td className="px-4 py-3.5 text-slate-300">
                    {p.creator?.fullName}
                  </td>

                  <td className="px-4 py-3.5">
                    <Badge variant="status" status={p.status}>
                      {p.status}
                    </Badge>
                  </td>

                  <td className="px-4 py-3.5 font-mono text-slate-300">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-surface-2 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded-full"
                          style={{ width: `${p.progress}%` }}
                        />
                      </div>
                      <span>{p.progress}%</span>
                    </div>
                  </td>

                  <td className="px-4 py-3.5 font-mono text-slate-400 text-[11px]">
                    {new Date(p.endDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>

                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => navigate(`/projects/${p.id}`)}
                      className="px-2.5 py-1 rounded bg-surface-2 hover:bg-surface-3 text-indigo-300 border border-border text-xs font-mono inline-flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Workspace</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
