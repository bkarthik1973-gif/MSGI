import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MsgiCrest, ResilientImage } from '../ui/Shared';

const PUBLIC_DEMO_ACCOUNTS = [
  {
    roleLabel: 'Student',
    name: 'MSGI Student (Computer Science)',
    email: 'student@msgi.edu.in',
    pass: 'Student@123',
  },
  {
    roleLabel: 'Alumni',
    name: 'Vikram R (Deloitte)',
    email: 'alumni@msgi.edu.in',
    pass: 'Alumni@123',
  },
  {
    roleLabel: 'Faculty',
    name: 'Rohit Iyer (CSE)',
    email: 'faculty@msgi.edu.in',
    pass: 'Faculty@123',
  },
];

const REMEMBERED_IDENTIFIER_KEY = 'msgi_one_remembered_identifier_v1';

function getRememberedIdentifier(): string {
  try {
    return localStorage.getItem(REMEMBERED_IDENTIFIER_KEY) || '';
  } catch {
    return '';
  }
}

export const AuthFlow: React.FC = () => {
  const { authenticateWithCredentials } = useApp();

  const initialIdentifier = getRememberedIdentifier();
  const [view, setView] = useState<'login' | 'forgot'>('login');
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(Boolean(initialIdentifier));

  const [fieldErrors, setFieldErrors] = useState<{
    identifier?: string;
    password?: string;
  }>({});
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);

  // Forgot password state
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const nextErrors: { identifier?: string; password?: string } = {};
    if (!identifier.trim()) {
      nextErrors.identifier = 'Username or email address is required.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    }

    if (nextErrors.identifier || nextErrors.password) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    const result = await authenticateWithCredentials(identifier, password, rememberMe);

    setIsSubmitting(false);

    if (!result.ok) {
      setAuthError(result.error || 'Invalid login credentials.');
      return;
    }

    setLoginSuccess(true);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    if (!resetEmail.trim()) {
      setResetError('Please enter your registered institutional or alumni email.');
      return;
    }
    setResetSent(true);
  };

  const fillDemoAccount = (email: string, pass: string) => {
    setIdentifier(email);
    setPassword(pass);
    setFieldErrors({});
    setAuthError(null);
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] flex flex-col lg:flex-row">
      {/* Institutional Branding Panel */}
      <div className="lg:w-1/2 bg-[#0B1F3A] text-white relative overflow-hidden flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="relative z-10 flex items-center gap-3.5">
          <MsgiCrest size={48} />
          <div>
            <p className="font-display font-bold text-xl tracking-tight text-white">MSGI One</p>
            <p className="text-xs text-slate-300">
              Meenakshi Sundararajan Group of Institutions
            </p>
          </div>
        </div>

        <div className="relative z-10 my-8 lg:my-0 max-w-lg">
          <p className="text-xs font-medium text-[#2DD4BF] tracking-wide mb-2">
            Official Institutional Community Platform
          </p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl leading-tight text-balance">
            Connecting Generations. Creating Opportunities. Building Legacies.
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-4 leading-relaxed">
            Sign in with your MSGI account to access alumni mentorship, career opportunities,
            collaborative projects, reunions, and Memory Lane.
          </p>

          <div className="mt-6 rounded-2xl overflow-hidden border border-white/10 h-44 sm:h-52 relative">
            <ResilientImage
              src="/assets/aistudio/meenakshi-sundararajan-engineering-college-kodambakkam-chennai-colleges-om4g8r9wu9_8d8d7991.jpg"
              alt="Meenakshi Sundararajan Group of Institutions Campus"
              fallbackTitle="Meenakshi Sundararajan Campus"
              className="w-full h-full object-[center_45%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/85 via-transparent to-transparent flex items-end p-4">
              <div className="flex items-center gap-4 text-xs text-slate-200 tabular-nums">
                <span>Students</span>
                <span aria-hidden="true">·</span>
                <span>Alumni</span>
                <span aria-hidden="true">·</span>
                <span>Faculty</span>
                <span aria-hidden="true">·</span>
                <span>18 Global Hubs</span>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          Meenakshi Sundararajan Group of Institutions · Unified Portal Sign-In
        </p>
      </div>

      {/* Common Login Card */}
      <div className="lg:w-1/2 flex items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          {/* Top Institution Logo & Identity inside Login Card */}
          <div className="flex flex-col items-center text-center pb-6 border-b border-slate-100">
            <MsgiCrest size={56} className="mb-3" />
            <p className="font-display font-bold text-lg text-[#0B1F3A]">MSGI One</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Connecting Generations. Creating Opportunities. Building Legacies.
            </p>
          </div>

          {view === 'login' ? (
            <div className="mt-6">
              <div className="mb-5">
                <h2 className="font-display font-bold text-2xl text-[#0B1F3A]">
                  Welcome Back to MSGI One
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Connect with your MSGI community.
                </p>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              {loginSuccess && (
                <div
                  role="status"
                  className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[#0D9488]" />
                  <span>Sign-in verified. Redirecting to your workspace...</span>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="login-identifier"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Username or Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-identifier"
                      type="text"
                      autoComplete="username"
                      value={identifier}
                      onChange={(e) => {
                        setIdentifier(e.target.value);
                        if (fieldErrors.identifier) {
                          setFieldErrors((prev) => ({ ...prev, identifier: undefined }));
                        }
                        if (authError) setAuthError(null);
                      }}
                      placeholder="name@msgi.edu.in"
                      aria-invalid={Boolean(fieldErrors.identifier)}
                      className={`w-full pl-10 pr-4 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D9488] transition-colors ${
                        fieldErrors.identifier ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
                      }`}
                    />
                  </div>
                  {fieldErrors.identifier && (
                    <p className="text-xs text-red-600 mt-1">{fieldErrors.identifier}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password) {
                          setFieldErrors((prev) => ({ ...prev, password: undefined }));
                        }
                        if (authError) setAuthError(null);
                      }}
                      placeholder="Enter your password"
                      aria-invalid={Boolean(fieldErrors.password)}
                      className={`w-full pl-10 pr-11 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D9488] transition-colors ${
                        fieldErrors.password ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p className="text-xs text-red-600 mt-1">{fieldErrors.password}</p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 accent-[#0D9488]"
                    />
                    <span>Remember me</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(identifier);
                      setResetError(null);
                      setResetSent(false);
                      setView('forgot');
                    }}
                    className="text-xs font-medium text-[#0D9488] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 bg-[#0B1F3A] text-white rounded-xl text-sm font-semibold hover:bg-[#132f57] disabled:opacity-70 transition-colors flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <span>Log In</span>
                  )}
                </button>
              </form>

              {/* Public Demo Accounts (Student, Alumni, Faculty only — Admin is never exposed) */}
              <div className="mt-6 pt-5 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-600 mb-2.5">
                  Demo Community Accounts (Click to Autofill)
                </p>
                <div className="space-y-2">
                  {PUBLIC_DEMO_ACCOUNTS.map((acct) => (
                    <button
                      key={acct.roleLabel}
                      type="button"
                      onClick={() => fillDemoAccount(acct.email, acct.pass)}
                      className="w-full text-left px-3 py-2 rounded-xl border border-slate-200 hover:border-[#0D9488] hover:bg-slate-50 transition-colors flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#0B1F3A] truncate">
                          {acct.roleLabel} · {acct.name}
                        </p>
                        <p className="text-[11px] text-slate-500 font-mono truncate">
                          {acct.email} / {acct.pass}
                        </p>
                      </div>
                      <span className="text-[11px] font-medium text-[#0D9488] shrink-0">
                        Use
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6">
              <button
                type="button"
                onClick={() => setView('login')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#0B1F3A] mb-4"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Sign In</span>
              </button>

              <h2 className="font-display font-bold text-xl text-[#0B1F3A]">Reset Password</h2>
              <p className="text-sm text-slate-500 mt-1">
                Enter your MSGI One registered email to receive password recovery instructions.
              </p>

              <form onSubmit={handleForgotSubmit} noValidate className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="reset-email"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    value={resetEmail}
                    onChange={(e) => {
                      setResetEmail(e.target.value);
                      if (resetError) setResetError(null);
                    }}
                    placeholder="name@msgi.edu.in"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  />
                  {resetError && <p className="text-xs text-red-600 mt-1">{resetError}</p>}
                </div>

                {resetSent && (
                  <div
                    role="status"
                    className="p-3 rounded-xl bg-[#0D9488]/10 text-[#0B1F3A] text-xs leading-relaxed"
                  >
                    Demo recovery instructions have been prepared for{' '}
                    <span className="font-semibold">{resetEmail}</span>. Return to login to
                    continue.
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#0B1F3A] text-white rounded-xl text-sm font-semibold hover:bg-[#132f57] transition-colors"
                >
                  Send Recovery Link
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
