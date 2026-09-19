import React, { useState, useEffect } from 'react';
import { Users, Search, Filter, Mail, Building, GraduationCap, FolderGit2 } from 'lucide-react';
import api from '../../services/api';
import { Skeleton } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/EmptyState';

export const AdminStudentsPage: React.FC = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('ALL');
  const [year, setYear] = useState('ALL');

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (department !== 'ALL') params.append('department', department);
      if (year !== 'ALL') params.append('year', year);

      const res = await api.get(`/admin/students?${params.toString()}`);
      setStudents(res.data.students || []);
    } catch (err) {
      console.error('Failed to load students:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchStudents, 200);
    return () => clearTimeout(timer);
  }, [search, department, year]);

  return (
    <div className="space-y-6">
      <div className="border-b border-border/40 pb-5">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Users className="w-6 h-6 text-amber-400" />
          <span>Student Directory</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Registered college students, academic departments, project counts, and task activity
        </p>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-xl bg-surface-1 border border-border flex flex-col md:flex-row items-center gap-3 justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by student name, ID, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-surface-2 text-slate-100 placeholder-slate-500 text-xs rounded-lg border border-border pl-9 pr-3 py-2 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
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
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="bg-surface-2 text-slate-200 text-xs rounded-lg border border-border px-3 py-2 focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">All Years</option>
            <option value="1st Year">1st Year</option>
            <option value="2nd Year">2nd Year</option>
            <option value="3rd Year">3rd Year</option>
            <option value="4th Year">4th Year</option>
          </select>
        </div>
      </div>

      {/* Directory Table */}
      {loading ? (
        <div className="space-y-2">
          <Skeleton className="h-12 rounded-lg" />
          <Skeleton className="h-12 rounded-lg" />
          <Skeleton className="h-12 rounded-lg" />
        </div>
      ) : students.length === 0 ? (
        <EmptyState
          icon={<Users className="w-6 h-6" />}
          title="No students found"
          description="No students matched your search criteria."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface-1">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-2/40 text-slate-400 font-mono uppercase text-[10px]">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Student Name</th>
                <th className="px-4 py-3.5 font-semibold">Student ID</th>
                <th className="px-4 py-3.5 font-semibold">Department</th>
                <th className="px-4 py-3.5 font-semibold">Year</th>
                <th className="px-4 py-3.5 font-semibold text-center">Active Projects</th>
                <th className="px-4 py-3.5 font-semibold text-center">Completed</th>
                <th className="px-4 py-3.5 font-semibold text-center">Assigned Tasks</th>
                <th className="px-5 py-3.5 font-semibold text-right">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-slate-200">
              {students.map((s) => (
                <tr key={s.id} className="hover:bg-surface-2/30 transition-colors">
                  <td className="px-5 py-3.5 flex items-center gap-3">
                    {s.avatarUrl ? (
                      <img
                        src={s.avatarUrl}
                        alt={s.fullName}
                        className="w-7 h-7 rounded-full object-cover border border-border"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 flex items-center justify-center font-bold text-xs">
                        {s.fullName.charAt(0)}
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-white">{s.fullName}</p>
                      <p className="text-[11px] font-mono text-slate-400">{s.email}</p>
                    </div>
                  </td>

                  <td className="px-4 py-3.5 font-mono text-indigo-300 font-semibold">
                    {s.studentId || 'N/A'}
                  </td>

                  <td className="px-4 py-3.5 font-mono text-slate-300">
                    {s.department || 'General'}
                  </td>

                  <td className="px-4 py-3.5 font-mono text-slate-400">
                    {s.year || 'N/A'}
                  </td>

                  <td className="px-4 py-3.5 text-center font-mono font-semibold text-indigo-400">
                    {s.activeProjects}
                  </td>

                  <td className="px-4 py-3.5 text-center font-mono font-semibold text-emerald-400">
                    {s.completedProjects}
                  </td>

                  <td className="px-4 py-3.5 text-center font-mono text-slate-300">
                    {s.assignedTasksCount}
                  </td>

                  <td className="px-5 py-3.5 font-mono text-slate-500 text-right text-[11px]">
                    {new Date(s.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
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
