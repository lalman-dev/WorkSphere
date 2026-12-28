import { useEffect, useState } from 'react';
import { ArrowUpRight, BriefcaseBusiness, FolderKanban, Users, UserRoundCheck, ListChecks } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import type { DashboardSummary } from '../types';

const numberFormatter = new Intl.NumberFormat('en-US');
const dateFormatter = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' });

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get<DashboardSummary>('/api/dashboard/summary')
      .then((result) => {
        if (active) setSummary(result);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Dashboard data could not be loaded.');
      });
    return () => { active = false; };
  }, []);

  if (error) return <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>;
  if (!summary) return <div className="grid min-h-64 place-items-center text-sm text-[#859087]">Loading your workspace…</div>;

  const cards = [
    { label: 'Total people', value: summary.totalEmployees, note: `${summary.activeEmployees} active members`, icon: Users, accent: 'bg-[#e9f1df] text-[#426b43]' },
    { label: 'Active people', value: summary.activeEmployees, note: 'Currently active', icon: UserRoundCheck, accent: 'bg-[#e5f0ed] text-[#397364]' },
    { label: 'Total projects', value: summary.totalProjects, note: 'Across your organization', icon: FolderKanban, accent: 'bg-[#f2ecdf] text-[#927342]' },
    { label: 'Active projects', value: summary.activeProjects, note: 'Currently in progress', icon: BriefcaseBusiness, accent: 'bg-[#eee9f4] text-[#765f91]' },
    { label: 'Open tasks', value: summary.openTasks, note: `${summary.completedTasks} completed`, icon: ListChecks, accent: 'bg-[#e9edf5] text-[#536a91]' },
  ];

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[26px] bg-[#1c3a2e] px-7 py-8 text-white sm:px-9 sm:py-10">
        <div className="absolute -right-12 -top-28 size-80 rounded-full border border-white/[0.08]" />
        <div className="absolute -right-2 -top-12 size-56 rounded-full border border-white/[0.08]" />
        <div className="relative max-w-xl">
          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#c7e7a4]">Your organization at a glance</div>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">Make space for better work.</h2>
          <p className="mt-3 max-w-lg text-sm leading-6 text-white/60">A practical overview of your people and projects, so you can focus on what needs attention next.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/employees" className="inline-flex items-center gap-2 rounded-xl bg-[#c7e7a4] px-4 py-2.5 text-xs font-bold text-[#203b2c] transition hover:bg-white">Manage people <ArrowUpRight size={14} /></Link>
            <Link to="/projects" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-xs font-semibold text-white/85 transition hover:bg-white/10">View projects</Link>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <div><div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#87948b]">Workspace pulse</div><h3 className="mt-1 text-lg font-semibold tracking-tight">The essentials</h3></div>
          <span className="text-[11px] text-[#9aa49c]">Live from your workspace</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {cards.map(({ label, value, note, icon: Icon, accent }) => (
            <article key={label} className="rounded-2xl border border-[#e6e9e3] bg-white p-5 shadow-[0_3px_14px_rgba(23,34,29,0.025)]">
              <div className="flex items-center justify-between"><span className="text-xs font-medium text-[#859087]">{label}</span><div className={`grid size-9 place-items-center rounded-xl ${accent}`}><Icon size={17} /></div></div>
              <div className="mt-5 text-3xl font-semibold tracking-[-0.04em]">{numberFormatter.format(value)}</div>
              <div className="mt-1 text-[11px] text-[#9aa49c]">{note}</div>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="rounded-2xl border border-[#e6e9e3] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between"><div><div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#87948b]">Delivery</div><h3 className="mt-1 text-lg font-semibold">Recent projects</h3></div><Link to="/projects" className="text-xs font-semibold text-[#426b43] hover:underline">All projects <ArrowUpRight size={13} className="inline" /></Link></div>
          {summary.recentProjects.length === 0 ? (
            <div className="mt-8 rounded-xl bg-[#f7f8f5] px-5 py-8 text-center"><FolderKanban className="mx-auto text-[#a4b09f]" size={24} /><p className="mt-3 text-sm font-semibold">No projects yet</p><p className="mt-1 text-xs text-[#89948c]">Create your first project to start tracking delivery.</p><Link to="/projects" className="mt-4 inline-flex text-xs font-bold text-[#426b43]">Create a project <ArrowUpRight size={13} className="ml-1" /></Link></div>
          ) : (
            <div className="mt-5 divide-y divide-[#edf0ea]">
              {summary.recentProjects.map((project) => (
                <div key={project.id} className="flex items-center justify-between gap-4 py-4 first:pt-1 last:pb-0">
                  <div className="flex min-w-0 items-center gap-3"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eff3eb] text-[#527452]"><FolderKanban size={17} /></div><div className="min-w-0"><div className="truncate text-sm font-semibold">{project.name}</div><div className="mt-0.5 text-[11px] text-[#929c94]">{project.code} · Due {dateFormatter.format(new Date(project.dueDate))}</div></div></div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${project.status === 'Active' ? 'bg-[#eaf3e5] text-[#4b7447]' : 'bg-[#f1f2ee] text-[#778278]'}`}>{project.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#e6e9e3] bg-white p-5 sm:p-6">
          <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#87948b]">A good next step</div>
          <h3 className="mt-1 text-lg font-semibold">Keep the workspace current</h3>
          <p className="mt-2 text-xs leading-5 text-[#8a958d]">A little structure makes it easier for everyone to understand who is doing what.</p>
          <div className="mt-6 space-y-3">
            <Link to="/employees" className="group flex items-center justify-between rounded-xl border border-[#edf0ea] p-4 transition hover:border-[#cbd9c5] hover:bg-[#fafbf8]"><div className="flex items-center gap-3"><div className="grid size-9 place-items-center rounded-lg bg-[#e9f1df] text-[#426b43]"><Users size={16} /></div><div><div className="text-xs font-semibold">Review your people</div><div className="mt-0.5 text-[10px] text-[#98a198]">Keep employee records up to date</div></div></div><ArrowUpRight size={15} className="text-[#9da79e] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></Link>
            <Link to="/projects" className="group flex items-center justify-between rounded-xl border border-[#edf0ea] p-4 transition hover:border-[#cbd9c5] hover:bg-[#fafbf8]"><div className="flex items-center gap-3"><div className="grid size-9 place-items-center rounded-lg bg-[#f2ecdf] text-[#927342]"><BriefcaseBusiness size={16} /></div><div><div className="text-xs font-semibold">Update project status</div><div className="mt-0.5 text-[10px] text-[#98a198]">Make delivery progress visible</div></div></div><ArrowUpRight size={15} className="text-[#9da79e] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
