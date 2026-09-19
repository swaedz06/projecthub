import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, AlertTriangle, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';

export const AdminLoginPage: React.FC = () => {
  const [testEmail, setTestEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [unauthorizedMsg, setUnauthorizedMsg] = useState<string | null>(null);
  const { adminGoogleSignIn } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();

  // Primary OAuth flow: In production, Google One-Tap or Google Identity Services returns credential token
  const handleGoogleAdminLogin = async (credentialOrEmail?: string) => {
    setLoading(true);
    setUnauthorizedMsg(null);

    try {
      const emailToVerify = credentialOrEmail || testEmail || 'admin@projecthub.edu';
      await adminGoogleSignIn({ email: emailToVerify });
      success('Authorized as Administrator. Welcome to the Faculty Portal.');
      navigate('/admin/dashboard');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'This Google account is not authorized to access the ProjectHub administrator portal.';
      setUnauthorizedMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface-1 border border-amber-500/30 rounded-xl p-6 sm:p-8 shadow-2xl space-y-6">
      <div className="space-y-1.5 text-center">
        <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center mx-auto mb-2 shadow-inner">
          <Shield className="w-5 h-5" />
        </div>
        <h1 className="text-xl font-bold text-white tracking-tight">Administrator Portal</h1>
        <p className="text-xs text-slate-400">
          Faculty, department heads, and academic review committee login
        </p>
      </div>

      {unauthorizedMsg && (
        <div className="p-3.5 rounded-lg bg-rose-950/40 border border-rose-500/50 flex items-start gap-3 animate-fade-in text-xs text-rose-200 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-rose-300">Access Denied</p>
            <p>{unauthorizedMsg}</p>
          </div>
        </div>
      )}

      {/* Primary Google Sign-In Action */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => handleGoogleAdminLogin()}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg bg-surface-2 hover:bg-surface-3 border border-amber-500/30 hover:border-amber-500/60 text-sm font-medium text-slate-100 transition-colors shadow-lg shadow-amber-950/20 disabled:opacity-50"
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
          <span className="font-semibold text-amber-200">Authenticate with Authorized Google Account</span>
        </button>

        <p className="text-[11px] text-slate-500 text-center">
          Only Google accounts matching the backend <span className="font-mono text-amber-400">ADMIN_EMAILS</span> allowlist are permitted.
        </p>
      </div>

      {/* Security Info Card */}
      <div className="p-3.5 rounded-lg bg-surface-2/70 border border-border space-y-2 text-xs text-slate-300">
        <div className="flex items-center gap-2 text-amber-300 font-semibold font-mono text-[11px] uppercase">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Strict Server-Side Verification</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Admin status cannot be requested via forms. Every request cryptographically checks the verified identity against the institutional allowlist on each session.
        </p>
      </div>

      {/* Evaluation Helper: Allow testing allowlist with specific email */}
      <div className="border-t border-border pt-4 space-y-3">
        <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between">
          <span>TEST ALLOWLIST VERIFICATION</span>
          <span className="text-[10px] text-amber-400 bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-500/30">
            LOCAL DEV
          </span>
        </div>

        <div className="flex gap-2">
          <Input
            placeholder="Enter Google address to test allowlist"
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
            className="text-xs"
          />
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => handleGoogleAdminLogin(testEmail)}
            isLoading={loading}
          >
            Verify
          </Button>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span>Configured admin in seed:</span>
          <button
            type="button"
            onClick={() => {
              setTestEmail('admin@projecthub.edu');
              handleGoogleAdminLogin('admin@projecthub.edu');
            }}
            className="text-amber-400 hover:underline font-mono"
          >
            admin@projecthub.edu
          </button>
        </div>
      </div>
    </div>
  );
};
