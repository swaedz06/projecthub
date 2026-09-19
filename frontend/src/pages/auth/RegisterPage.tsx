import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Building, GraduationCap, Hash, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { Input, Select } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

export const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    studentId: '',
    department: 'CSE',
    year: '1st Year',
  });
  const [loading, setLoading] = useState(false);
  const { registerStudent } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      error('Passwords do not match.');
      return;
    }

    if (formData.password.length < 6) {
      error('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      await registerStudent(formData);
      success('Account created successfully! Welcome to ProjectHub.');
      navigate('/dashboard');
    } catch (err: any) {
      error(err.response?.data?.message || 'Registration failed. Please check your information.');
    } finally {
      setLoading(false);
    }
  };

  const departmentOptions = [
    { label: 'Computer Science & Engineering (CSE)', value: 'CSE' },
    { label: 'Electronics & Communication Engineering (ECE)', value: 'ECE' },
    { label: 'Electrical & Electronics Engineering (EEE)', value: 'EEE' },
    { label: 'Mechanical Engineering (MECH)', value: 'MECH' },
    { label: 'Civil Engineering (CIVIL)', value: 'CIVIL' },
    { label: 'Information Technology (IT)', value: 'IT' },
    { label: 'Biotechnology / Biomedical', value: 'BIO' },
  ];

  const yearOptions = [
    { label: '1st Year (Freshman)', value: '1st Year' },
    { label: '2nd Year (Sophomore)', value: '2nd Year' },
    { label: '3rd Year (Junior)', value: '3rd Year' },
    { label: '4th Year (Senior)', value: '4th Year' },
    { label: 'Graduate / Post-Graduate', value: 'Graduate' },
  ];

  return (
    <div className="bg-surface-1 border border-border rounded-xl p-6 sm:p-8 shadow-2xl space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-xl font-bold text-white tracking-tight">Student Registration</h1>
        <p className="text-xs text-slate-400">
          Create your verified college profile to propose and join projects
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Full Name"
          type="text"
          placeholder="e.g. Alex Chen"
          value={formData.fullName}
          onChange={(e) => handleChange('fullName', e.target.value)}
          leftIcon={<User className="w-4 h-4" />}
          required
        />

        <Input
          label="College Email Address"
          type="email"
          placeholder="e.g. alex.chen@college.edu"
          value={formData.email}
          onChange={(e) => handleChange('email', e.target.value)}
          leftIcon={<Mail className="w-4 h-4" />}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Student ID (Roll Number)"
            type="text"
            placeholder="e.g. CS2024019"
            value={formData.studentId}
            onChange={(e) => handleChange('studentId', e.target.value)}
            leftIcon={<Hash className="w-4 h-4" />}
            required
          />

          <Select
            label="Year of Study"
            options={yearOptions}
            value={formData.year}
            onChange={(e) => handleChange('year', e.target.value)}
          />
        </div>

        <Select
          label="Academic Department"
          options={departmentOptions}
          value={formData.department}
          onChange={(e) => handleChange('department', e.target.value)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Password"
            type="password"
            placeholder="At least 6 chars"
            value={formData.password}
            onChange={(e) => handleChange('password', e.target.value)}
            leftIcon={<Lock className="w-4 h-4" />}
            required
          />

          <Input
            label="Confirm Password"
            type="password"
            placeholder="Repeat password"
            value={formData.confirmPassword}
            onChange={(e) => handleChange('confirmPassword', e.target.value)}
            leftIcon={<Lock className="w-4 h-4" />}
            required
          />
        </div>

        <div className="p-3 rounded-lg bg-surface-2/60 border border-border text-[11px] text-slate-400">
          <span className="font-semibold text-slate-300">Notice:</span> All new accounts are provisioned with standard{' '}
          <span className="font-mono text-indigo-400 font-semibold">STUDENT</span> role permissions. Faculty/administrative permissions require authorized Google domain verification.
        </div>

        <Button
          type="submit"
          className="w-full"
          isLoading={loading}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Create Student Account
        </Button>
      </form>

      <div className="text-center text-xs text-slate-400 pt-2 border-t border-border/50">
        Already have an account?{' '}
        <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold">
          Sign in here
        </Link>
      </div>
    </div>
  );
};
