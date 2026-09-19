import React, { useState, useEffect } from 'react';
import {
  User as UserIcon,
  Mail,
  Building,
  GraduationCap,
  Calendar,
  FolderGit2,
  CheckCircle2,
  Clock,
  Edit2,
  Hash,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Input, Select } from '../../components/common/Input';
import { Skeleton } from '../../components/common/Skeleton';

export const ProfilePage: React.FC = () => {
  const { user: authUser, updateUserInContext } = useAuth();
  const { success, error } = useToast();

  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editForm, setEditForm] = useState({
    fullName: '',
    studentId: '',
    department: 'CSE',
    year: '1st Year',
    avatarUrl: '',
  });

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get('/users/profile');
      setProfileData(res.data.user);
      setEditForm({
        fullName: res.data.user.fullName || '',
        studentId: res.data.user.studentId || '',
        department: res.data.user.department || 'CSE',
        year: res.data.user.year || '1st Year',
        avatarUrl: res.data.user.avatarUrl || '',
      });
    } catch (err) {
      console.error('Failed to fetch profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/users/profile', editForm);
      setProfileData((prev: any) => ({ ...prev, ...res.data.user }));
      updateUserInContext(res.data.user);
      success('Profile updated successfully!');
      setEditModalOpen(false);
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-44 rounded-xl" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
      </div>
    );
  }

  const u = profileData || authUser;
  const stats = profileData?.stats || {
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    completedTasks: 0,
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Profile Card */}
      <div className="p-6 sm:p-8 rounded-xl bg-surface-1 border border-border shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          {u?.avatarUrl ? (
            <img
              src={u.avatarUrl}
              alt={u.fullName}
              className="w-20 h-20 rounded-full object-cover border-2 border-indigo-500/50 shadow-lg"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-indigo-600/30 text-indigo-300 border-2 border-indigo-500/40 flex items-center justify-center text-2xl font-bold">
              {u?.fullName?.charAt(0) || 'U'}
            </div>
          )}

          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                {u?.fullName}
              </h1>
              <Badge variant="role">{u?.role}</Badge>
            </div>

            <p className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              <span>{u?.email}</span>
            </p>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
              <span className="flex items-center gap-1">
                <Building className="w-3.5 h-3.5 text-slate-500" />
                <span>{u?.department || 'General'}</span>
              </span>
              <span>&bull;</span>
              <span className="flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5 text-slate-500" />
                <span>{u?.year || 'Student'}</span>
              </span>
              {u?.studentId && (
                <>
                  <span>&bull;</span>
                  <span className="font-mono text-indigo-300 font-medium">ID: {u.studentId}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <Button
          onClick={() => setEditModalOpen(true)}
          size="sm"
          variant="secondary"
          leftIcon={<Edit2 className="w-3.5 h-3.5" />}
        >
          Edit Profile
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-surface-1 border border-border">
          <span className="text-[10px] font-mono uppercase text-slate-400 font-semibold block mb-1">
            Total Projects
          </span>
          <div className="text-2xl font-bold font-mono text-white tracking-tight">
            {stats.totalProjects}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-surface-1 border border-border">
          <span className="text-[10px] font-mono uppercase text-slate-400 font-semibold block mb-1">
            Active Workspaces
          </span>
          <div className="text-2xl font-bold font-mono text-indigo-400 tracking-tight">
            {stats.activeProjects}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-surface-1 border border-border">
          <span className="text-[10px] font-mono uppercase text-slate-400 font-semibold block mb-1">
            Completed Projects
          </span>
          <div className="text-2xl font-bold font-mono text-emerald-400 tracking-tight">
            {stats.completedProjects}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-surface-1 border border-border">
          <span className="text-[10px] font-mono uppercase text-slate-400 font-semibold block mb-1">
            Tasks Completed
          </span>
          <div className="text-2xl font-bold font-mono text-blue-400 tracking-tight">
            {stats.completedTasks}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Profile Information"
        subtitle="Keep your student identification and department current"
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <Input
            label="Full Name"
            value={editForm.fullName}
            onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
            required
          />

          <Input
            label="Student ID (Roll Number)"
            value={editForm.studentId}
            onChange={(e) => setEditForm({ ...editForm, studentId: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Department"
              options={[
                { label: 'CSE', value: 'CSE' },
                { label: 'ECE', value: 'ECE' },
                { label: 'EEE', value: 'EEE' },
                { label: 'MECH', value: 'MECH' },
                { label: 'CIVIL', value: 'CIVIL' },
                { label: 'IT', value: 'IT' },
              ]}
              value={editForm.department}
              onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
            />

            <Select
              label="Year of Study"
              options={[
                { label: '1st Year', value: '1st Year' },
                { label: '2nd Year', value: '2nd Year' },
                { label: '3rd Year', value: '3rd Year' },
                { label: '4th Year', value: '4th Year' },
                { label: 'Graduate', value: 'Graduate' },
              ]}
              value={editForm.year}
              onChange={(e) => setEditForm({ ...editForm, year: e.target.value })}
            />
          </div>

          <Input
            label="Avatar Image URL (Optional)"
            placeholder="https://images.unsplash.com/photo-..."
            value={editForm.avatarUrl}
            onChange={(e) => setEditForm({ ...editForm, avatarUrl: e.target.value })}
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="ghost" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
