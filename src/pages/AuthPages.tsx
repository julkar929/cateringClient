import { authClient, GoogleButton } from '../lib/auth-client.tsx';
import { useState, type FormEvent } from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';
import { Link, useRouter } from '../lib/router.tsx';
import { apiRequest } from '../lib/api.ts';
import { useAuth, getDashboardPathForRole } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { BrandMark } from '../components/ui/Primitives.tsx';
import type { User } from '../../shared/types.ts';

export function LoginPage() {
  const { setUser, adminSetupRequired, refreshAuth } = useAuth();
  const { showToast } = useToast();
  const { navigate } = useRouter();

  const [mode, setMode] = useState<'login' | 'admin-setup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminName, setAdminName] = useState('Platform Administrator');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const signed = await authClient.signIn.email({ email, password });
      if (signed.error) throw new Error(signed.error.message || 'Invalid email or password.');
      const res = await apiRequest<{ user: User | null }>('/api/auth/me');
      if (!res.user) throw new Error('Please use Continue with Google for this account.');
      setUser(res.user);
      showToast(`Welcome back, ${res.user.name}.`, 'success');
      navigate(getDashboardPathForRole(res.user.role));
    } catch (err) {
      setError((err as Error).message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminClaim = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ user: User }>('/api/auth/admin-setup', {
        method: 'POST',
        body: JSON.stringify({ name: adminName, email, password }),
      });
      await refreshAuth();
      setUser(res.user);
      showToast('Administrator account created and locked.', 'success');
      navigate('/dashboard/admin');
    } catch (err) {
      setError((err as Error).message || 'Could not initialize administrator account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#F6F7F5] px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-[#E2E6E3] bg-white p-7 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2.5">
          <BrandMark className="h-7 w-7" />
          <span className="font-display text-xl font-semibold text-[#141917]">CaterPro</span>
        </div>

        <h1 className="mt-6 font-display text-2xl font-semibold text-[#141917]">
          {mode === 'admin-setup' ? 'First-Run Admin Setup' : 'Sign in to your account'}
        </h1>
        <p className="mt-1.5 text-sm text-[#5F6B66]">
          {mode === 'admin-setup'
            ? 'Claim the initial administrator account. This setup locks immediately after submission.'
            : 'Access your bookings, catering packages, or platform workspace.'}
        </p>

        {adminSetupRequired && (
          <div className="mt-4 flex gap-1 rounded-md bg-[#F6F7F5] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex-1 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === 'login' ? 'bg-white text-[#141917] shadow-sm' : 'text-[#5F6B66]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('admin-setup');
                setError(null);
              }}
              className={`flex-1 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === 'admin-setup' ? 'bg-white text-[#0F5132] shadow-sm' : 'text-[#5F6B66]'
              }`}
            >
              Claim Admin Access
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-md border border-[#B91C1C]/30 bg-[#FDF2F2] px-3.5 py-2.5 text-xs text-[#B91C1C]">
            {error}
          </div>
        )}

        <GoogleButton />
        <form onSubmit={mode === 'admin-setup' ? handleAdminClaim : handleLogin} className="mt-6 space-y-4">
          {mode === 'admin-setup' && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#141917]">Administrator Name</label>
              <input
                type="text"
                required
                minLength={2}
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                className="w-full rounded-md border border-[#CDD4CF] px-3.5 py-2.5 text-sm focus:border-[#0F5132] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#141917]">Email Address</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-md border border-[#CDD4CF] px-3.5 py-2.5 text-sm focus:border-[#0F5132] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#141917]">Password</label>
            <input
              type="password"
              required
              minLength={mode === 'admin-setup' ? 8 : 1}
              autoComplete={mode === 'admin-setup' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'admin-setup' ? 'Minimum 8 characters' : 'Enter your password'}
              className="w-full rounded-md border border-[#CDD4CF] px-3.5 py-2.5 text-sm focus:border-[#0F5132] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0F5132] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0A3C25] disabled:opacity-60 transition-colors"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === 'admin-setup' ? 'Initialize Admin Account' : 'Sign In'}
          </button>
        </form>

        {mode === 'admin-setup' && (
          <p className="mt-4 flex items-start gap-2 text-xs text-[#5F6B66]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5132]" />
            <span>Once initialized, the Admin can authorize Catering Manager accounts directly from the Admin Dashboard.</span>
          </p>
        )}

        <p className="mt-6 text-center text-sm text-[#5F6B66]">
          New customer?{' '}
          <Link to="/register" className="font-medium text-[#0F5132] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { setUser } = useAuth();
  const { showToast } = useToast();
  const { navigate } = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    setLoading(true);
    try {
      const signed = await authClient.signUp.email({ name, email, password });
      if (signed.error) throw new Error(signed.error.message || 'Could not complete registration.');
      const res = await apiRequest<{ user: User | null }>('/api/auth/me');
      if (!res.user) throw new Error('Please use Continue with Google for this email.');
      if (phone) await apiRequest('/api/auth/profile', { method: 'PATCH', body: JSON.stringify({ name, phone }) });
      setUser(res.user);
      showToast('Account created. Welcome to CaterPro!', 'success');
      navigate('/dashboard/customer');
    } catch (err) {
      setError((err as Error).message || 'Could not complete registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#F6F7F5] px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-[#E2E6E3] bg-white p-7 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2.5">
          <BrandMark className="h-7 w-7" />
          <span className="font-display text-xl font-semibold text-[#141917]">CaterPro</span>
        </div>

        <h1 className="mt-6 font-display text-2xl font-semibold text-[#141917]">
          Create your customer account
        </h1>
        <p className="mt-1.5 text-sm text-[#5F6B66]">
          New accounts receive the Customer role automatically. Catering partners are onboarded by platform administrators.
        </p>

        {error && (
          <div className="mt-4 rounded-md border border-[#B91C1C]/30 bg-[#FDF2F2] px-3.5 py-2.5 text-xs text-[#B91C1C]">
            {error}
          </div>
        )}

        <GoogleButton />
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#141917]">Full Name</label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Ayesha Siddique"
              className="w-full rounded-md border border-[#CDD4CF] px-3.5 py-2.5 text-sm focus:border-[#0F5132] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#141917]">Email Address</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-md border border-[#CDD4CF] px-3.5 py-2.5 text-sm focus:border-[#0F5132] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#141917]">Phone Number (optional)</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 17XX-XXXXXX"
              className="w-full rounded-md border border-[#CDD4CF] px-3.5 py-2.5 text-sm focus:border-[#0F5132] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#141917]">Password</label>
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full rounded-md border border-[#CDD4CF] px-3.5 py-2.5 text-sm focus:border-[#0F5132] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0F5132] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0A3C25] disabled:opacity-60 transition-colors"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Create Account
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#5F6B66]">
          Already registered?{' '}
          <Link to="/login" className="font-medium text-[#0F5132] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
