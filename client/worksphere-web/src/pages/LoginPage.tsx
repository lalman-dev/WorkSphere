import { useState, type FormEvent } from 'react';
import { ArrowRight, Building2, ShieldCheck } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function LoginPage() {
  const { signIn, user, ready } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(import.meta.env.DEV ? 'demo@worksphere.local' : '');
  const [password, setPassword] = useState(import.meta.env.DEV ? 'WorkSphere!2026' : '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (ready && user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signIn(email, password);
      navigate('/dashboard', { replace: true });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-[#f4f5f1] lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-[#142820] px-14 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div className="absolute -right-28 top-20 size-[500px] rounded-full border border-white/[0.08]" />
        <div className="absolute -right-4 top-44 size-[330px] rounded-full border border-white/[0.08]" />
        <div className="absolute bottom-[-180px] left-[-100px] size-[450px] rounded-full bg-[#c7e7a4]/[0.06] blur-3xl" />
        <div className="relative flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-[#c7e7a4] text-[#173528]"><Building2 size={21} /></div>
          <div className="text-lg font-semibold tracking-tight">WorkSphere</div>
        </div>
        <div className="relative max-w-xl pb-14">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c7e7a4]"><span className="size-1.5 rounded-full bg-[#c7e7a4]" /> Calm, connected operations</div>
          <h1 className="text-5xl font-semibold leading-[1.08] tracking-[-0.045em] xl:text-6xl">Bring your work together<span className="text-[#c7e7a4]">.</span></h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-white/55">A clearer way to manage your people and projects. Less scattered information, more room for meaningful work.</p>
          <div className="mt-12 flex items-center gap-4 border-t border-white/10 pt-6 text-xs text-white/45"><ShieldCheck size={17} className="text-[#c7e7a4]" /> Organization-scoped access and role-based permissions</div>
        </div>
        <div className="relative text-[10px] tracking-[0.12em] text-white/30">WORKSPHERE · BUSINESS MANAGEMENT PLATFORM</div>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-[420px]">
          <div className="mb-9 flex items-center gap-3 lg:hidden">
            <div className="grid size-10 place-items-center rounded-xl bg-[#c7e7a4] text-[#173528]"><Building2 size={21} /></div>
            <span className="text-lg font-semibold">WorkSphere</span>
          </div>
          <div className="mb-8">
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#78906e]">Welcome back</div>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">Sign in to your workspace</h2>
            <p className="mt-2 text-sm text-[#7d8980]">Enter your account details to continue.</p>
          </div>
          {import.meta.env.DEV && (
            <div className="mb-6 rounded-xl border border-[#dfe8d9] bg-[#edf3e8] px-4 py-3 text-[11px] leading-5 text-[#486448]">
              <div className="font-bold">Demo workspace · Northstar Studio</div>
              <div>demo@worksphere.local · WorkSphere!2026</div>
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block"><span className="mb-2 block text-xs font-semibold text-[#536257]">Email address</span><input className="field" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" /></label>
            <label className="block"><span className="mb-2 block text-xs font-semibold text-[#536257]">Password</span><input className="field" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" /></label>
            {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-700">{error}</div>}
            <button disabled={submitting} className="btn-primary flex w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-60" type="submit">{submitting ? 'Signing in…' : 'Sign in'} <ArrowRight size={16} /></button>
          </form>
          <p className="mt-7 text-center text-sm text-[#849087]">New to WorkSphere? <Link className="font-semibold text-[#2e5940] hover:underline" to="/register">Create an organization</Link></p>
          <p className="mt-12 text-center text-[10px] text-[#a1aaa3]">By continuing, you agree to use this demonstration application responsibly.</p>
        </div>
      </section>
    </div>
  );
}
