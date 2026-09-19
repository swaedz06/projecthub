import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, googleSignIn } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      error('Please provide both email and password.');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      success('Welcome back to ProjectHub!');
      navigate('/dashboard');
    } catch (err: any) {
      error(err.response?.data?.message || 'Incorrect email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoStudentLogin = async () => {
    setEmail('student@projecthub.edu');
    setPassword('password123');
    setLoading(true);
    try {
      await login('student@projecthub.edu', 'password123');
      success('Logged in as Demo Student!');
      navigate('/dashboard');
    } catch (err: any) {
      error(err.response?.data?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  // Google OAuth flow simulation / GIS
  const handleGoogleSignInClick = async () => {
    setLoading(true);
    try {
      // In development or when OAuth client is configured, we pass the simulated or real token
      const mockGoogleToken = `mock-google-token-${Date.now()}`;
      // In real browser with Google Identity Services:
      // google.accounts.id.prompt() or token response
      await googleSignIn(mockGoogleToken);
      success('Signed in with Google successfully!');
      navigate('/dashboard');
    } catch (err: any) {
      error(err.response?.data?.message || 'Unable to sign in with Google. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface-1 border border-border rounded-xl p-6 sm:p-8 shadow-2xl space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-xl font-bold text-white tracking-tight">Student Sign In</h1>
        <p className="text-xs text-slate-400">
          Access your college projects, teams, tasks, and portfolio
        </p>
      </div>

      {/* Quick Demo Fill Button */}
      <div className="p-3 rounded-lg bg-indigo-950/30 border border-indigo-500/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
          <div className="text-left">
            <p className="text-xs font-semibold text-indigo-200">Demonstration Account</p>
            <p className="text-[11px] text-indigo-300/70 font-mono">student@projecthub.edu</p>
          </div>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleDemoStudentLogin}
          isLoading={loading}
        >
          Instant Demo
        </Button>
      </div>

      {/* Google OAuth Button */}
      <button
        type="button"
        onClick={handleGoogleSignInClick}
        disabled={loading}
        className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg bg-surface-2 hover:bg-surface-3 border border-border text-sm font-medium text-slate-200 hover:text-white transition-colors shadow-sm disabled:opacity-50"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
          />
        </svg>
        <span>Continue with Google</span>
      </button>

      <div className="relative flex items-center justify-center">
        <div className="border-t border-border w-full" />
        <span className="bg-surface-1 px-3 text-[11px] font-mono text-slate-500 uppercase tracking-wider absolute">
          or email
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="College Email Address"
          type="email"
          placeholder="e.g. yourname@college.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leftIcon={<Mail className="w-4 h-4" />}
          required
        />

        <div className="space-y-1">
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock className="w-4 h-4" />}
            required
          />
          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-xs text-indigo-400 hover:text-indigo-300"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full"
          isLoading={loading}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Sign In
        </Button>
      </form>

      <div className="text-center text-xs text-slate-400 pt-2 border-t border-border/50">
        Don't have an account yet?{' '}
        <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-semibold">
          Create student account
        </Link>
      </div>
    </div>
  );
};
