import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubmitted(true);
    }
  };

  return (
    <div className="bg-surface-1 border border-border rounded-xl p-6 sm:p-8 shadow-2xl space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-xl font-bold text-white tracking-tight">Reset Password</h1>
        <p className="text-xs text-slate-400">
          Enter your registered college email to receive a password reset link
        </p>
      </div>

      {submitted ? (
        <div className="p-4 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-center space-y-3">
          <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
          <div>
            <p className="text-sm font-semibold text-emerald-300">Reset instructions sent</p>
            <p className="text-xs text-slate-300 mt-1">
              If an account with <strong className="text-white">{email}</strong> exists, you will receive password reset instructions.
            </p>
          </div>
          <Link to="/login" className="inline-block text-xs text-indigo-400 hover:underline pt-2">
            Return to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="College Email"
            type="email"
            placeholder="e.g. yourname@college.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="w-4 h-4" />}
            required
          />

          <Button type="submit" className="w-full">
            Send Reset Link
          </Button>

          <div className="text-center pt-2">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to sign in</span>
            </Link>
          </div>
        </form>
      )}
    </div>
  );
};
