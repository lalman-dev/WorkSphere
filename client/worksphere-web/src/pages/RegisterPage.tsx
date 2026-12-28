import { useState, type FormEvent } from 'react';
import { ArrowRight, Building2, CheckCircle2 } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function RegisterPage() {
  const { signUp, user, ready } = useAuth();
  const navigate = useNavigate();
  const [organizationName, setOrganizationName] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (ready && user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signUp({ organizationName, fullName, email, password });
      navigate('/dashboard', { replace: true });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to create your workspace.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-[#f4f5f1] lg:grid-cols-[0.9fr_1.1fr]">
      <section className="relative hidden overflow-hidden bg-[#142820] px-14 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div className="relative flex items-center gap-3"><div className="grid size-10 place-items-center rounded-xl bg-[#c7e7a4] text-[#173528]"><Building2 size={21} /></div><span className="text-lg font-semibold">WorkSphere</span></div>
        <div className="relative max-w-lg pb-12">
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#c7e7a4]">A better way to work</div>
          <h1 className="mt-5 text-5xl font-semibold leading-[1.08] tracking-[-0.045em]">Your team’s work, in one place.</h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-white/55">Create your organization workspace and bring your people and projects into focus.</p>
          <div className="mt-10 space-y-4 text-sm text-white/65">
            {['Private organization workspace', 'People and project management', 'Role-based access controls'].map((item) => <div key={item} className="flex items-center gap-3"><CheckCircle2 size={17} className="text-[#c7e7a4]" />{item}</div>)}
          </div>
        </div>
        <div className="text-[10px] tracking-[0.12em] text-white/30">WORKSPHERE · BUSINESS MANAGEMENT PLATFORM</div>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-[460px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden"><div className="grid size-10 place-items-center rounded-xl bg-[#c7e7a4] text-[#173528]"><Building2 size={21} /></div><span className="text-lg font-semibold">WorkSphere</span></div>
          <div className="mb-7"><div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#78906e]">Get started</div><h2 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">Create your workspace</h2><p className="mt-2 text-sm text-[#7d8980]">You’ll become the first administrator.</p></div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block"><span className="mb-2 block text-xs font-semibold text-[#536257]">Organization name</span><input className="field" required minLength={2} maxLength={160} value={organizationName} onChange={(event) => setOrganizationName(event.target.value)} placeholder="Northstar Studio" /></label>
            <label className="block"><span className="mb-2 block text-xs font-semibold text-[#536257]">Your full name</span><input className="field" required minLength={2} maxLength={160} autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Alex Morgan" /></label>
            <label className="block"><span className="mb-2 block text-xs font-semibold text-[#536257]">Work email</span><input className="field" type="email" required maxLength={254} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" /></label>
            <label className="block"><span className="mb-2 block text-xs font-semibold text-[#536257]">Password</span><input className="field" type="password" required minLength={10} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 10 characters" /><span className="mt-1.5 block text-[10px] text-[#8b968d]">Use 10+ characters with upper/lowercase, a number and a symbol.</span></label>
            {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-700">{error}</div>}
            <button disabled={submitting} className="btn-primary flex w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-60" type="submit">{submitting ? 'Creating workspace…' : 'Create workspace'} <ArrowRight size={16} /></button>
          </form>
          <p className="mt-6 text-center text-sm text-[#849087]">Already have an account? <Link className="font-semibold text-[#2e5940] hover:underline" to="/login">Sign in</Link></p>
        </div>
      </section>
    </div>
  );
}
