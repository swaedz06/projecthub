import React, { useState } from 'react';
import { Settings, Bell, Shield, Lock, Save } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import api from '../../services/api';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const { success, error } = useToast();

  const [settings, setSettings] = useState({
    emailNotifications: user?.settings?.emailNotifications ?? true,
    taskAssignedNotify: user?.settings?.taskAssignedNotify ?? true,
    invitationNotify: user?.settings?.invitationNotify ?? true,
    deadlineReminderNotify: user?.settings?.deadlineReminderNotify ?? true,
    projectUpdateNotify: user?.settings?.projectUpdateNotify ?? true,
    compactMode: user?.settings?.compactMode ?? false,
  });

  const [savingSettings, setSavingSettings] = useState(false);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const handleToggle = (field: keyof typeof settings) => {
    setSettings((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSaveNotifications = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await api.put('/users/settings', settings);
      success('Preferences saved successfully');
    } catch (err: any) {
      error('Failed to save settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      error('New passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      error('Password must be at least 6 characters');
      return;
    }

    setChangingPassword(true);
    try {
      await api.post('/users/change-password', {
        currentPassword,
        newPassword,
      });
      success('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="border-b border-border/40 pb-5">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-indigo-400" />
          <span>Account & System Settings</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure notification alerts, application layout, and authentication security
        </p>
      </div>

      {/* Notifications Section */}
      <form onSubmit={handleSaveNotifications} className="p-6 sm:p-8 rounded-xl bg-surface-1 border border-border space-y-6">
        <div className="flex items-center gap-2 pb-2 border-b border-border/50">
          <Bell className="w-4 h-4 text-indigo-400" />
          <h2 className="text-sm font-semibold text-white">Notification Preferences</h2>
        </div>

        <div className="space-y-4">
          <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg bg-surface-2/40 hover:bg-surface-2 transition-colors">
            <div>
              <p className="text-xs font-semibold text-slate-200">Email Notifications</p>
              <p className="text-[11px] text-slate-400">Receive Nodemailer SMTP alerts for invitations</p>
            </div>
            <input
              type="checkbox"
              checked={settings.emailNotifications}
              onChange={() => handleToggle('emailNotifications')}
              className="w-4 h-4 rounded text-indigo-600 bg-surface-3 border-border focus:ring-indigo-500"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg bg-surface-2/40 hover:bg-surface-2 transition-colors">
            <div>
              <p className="text-xs font-semibold text-slate-200">Task Assignments</p>
              <p className="text-[11px] text-slate-400">Notify when teammates assign a task to you</p>
            </div>
            <input
              type="checkbox"
              checked={settings.taskAssignedNotify}
              onChange={() => handleToggle('taskAssignedNotify')}
              className="w-4 h-4 rounded text-indigo-600 bg-surface-3 border-border focus:ring-indigo-500"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg bg-surface-2/40 hover:bg-surface-2 transition-colors">
            <div>
              <p className="text-xs font-semibold text-slate-200">Project Invitations</p>
              <p className="text-[11px] text-slate-400">Notify when invited to join a new project team</p>
            </div>
            <input
              type="checkbox"
              checked={settings.invitationNotify}
              onChange={() => handleToggle('invitationNotify')}
              className="w-4 h-4 rounded text-indigo-600 bg-surface-3 border-border focus:ring-indigo-500"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg bg-surface-2/40 hover:bg-surface-2 transition-colors">
            <div>
              <p className="text-xs font-semibold text-slate-200">Deadline Reminders</p>
              <p className="text-[11px] text-slate-400">Alerts when milestone evaluation is within 7 days</p>
            </div>
            <input
              type="checkbox"
              checked={settings.deadlineReminderNotify}
              onChange={() => handleToggle('deadlineReminderNotify')}
              className="w-4 h-4 rounded text-indigo-600 bg-surface-3 border-border focus:ring-indigo-500"
            />
          </label>
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            size="sm"
            isLoading={savingSettings}
            leftIcon={<Save className="w-3.5 h-3.5" />}
          >
            Save Preferences
          </Button>
        </div>
      </form>

      {/* Security & Password Section */}
      <form onSubmit={handleChangePassword} className="p-6 sm:p-8 rounded-xl bg-surface-1 border border-border space-y-6">
        <div className="flex items-center gap-2 pb-2 border-b border-border/50">
          <Lock className="w-4 h-4 text-indigo-400" />
          <h2 className="text-sm font-semibold text-white">Password & Security</h2>
        </div>

        <div className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            placeholder="••••••••"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="New Password"
              type="password"
              placeholder="Minimum 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />

            <Input
              label="Confirm New Password"
              type="password"
              placeholder="Repeat new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            size="sm"
            variant="secondary"
            isLoading={changingPassword}
          >
            Update Password
          </Button>
        </div>
      </form>
    </div>
  );
};
