import { useEffect, useState, type FormEvent } from 'react';
import { CalendarDays, FolderKanban, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import type { PagedResult, Project, ProjectStatus } from '../types';

type ProjectForm = {
  name: string;
  code: string;
  description: string;
  startDate: string;
  dueDate: string;
  budget: string;
  status: ProjectStatus;
};

const today = new Date().toISOString().slice(0, 10);
const inThirtyDays = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const emptyForm = (): ProjectForm => ({ name: '', code: '', description: '', startDate: today, dueDate: inThirtyDays, budget: '', status: 'planning' });
const statusLabels: Record<ProjectStatus, string> = { planning: 'Planning', active: 'Active', onHold: 'On hold', completed: 'Completed', cancelled: 'Cancelled' };
const currency = new Intl.NumberFormat('en-AE', { style: 'currency', currency: 'AED', maximumFractionDigits: 0 });
const dateFormatter = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export function ProjectsPage() {
  const { user } = useAuth();
  const canManage = user?.roles.some((role) => role === 'Admin' || role === 'Manager') ?? false;
  const isAdmin = user?.roles.includes('Admin') ?? false;
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectForm>(emptyForm());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const query = new URLSearchParams({ page: '1', pageSize: '100' });
    if (search.trim()) query.set('search', search.trim());
    api.get<PagedResult<Project>>(`/api/projects?${query.toString()}`)
      .then((result) => { if (active) setProjects(result.items); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : 'Projects could not be loaded.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search]);

  const openCreate = () => { setEditingId(null); setForm(emptyForm()); setError(''); setOpen(true); };
  const openEdit = (project: Project) => {
    setEditingId(project.id);
    setForm({
      name: project.name,
      code: project.code,
      description: project.description ?? '',
      startDate: project.startDate,
      dueDate: project.dueDate,
      budget: project.budget?.toString() ?? '',
      status: project.status,
    });
    setError('');
    setOpen(true);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    const payload = { ...form, budget: form.budget.trim() ? Number(form.budget) : null };
    try {
      if (editingId) await api.put<Project>(`/api/projects/${editingId}`, payload);
      else await api.post<Project>('/api/projects', payload);
      setOpen(false);
      const query = new URLSearchParams({ page: '1', pageSize: '100' });
      if (search.trim()) query.set('search', search.trim());
      const result = await api.get<PagedResult<Project>>(`/api/projects?${query.toString()}`);
      setProjects(result.items);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The project could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (project: Project) => {
    if (!window.confirm(`Delete project ${project.code} — ${project.name}?`)) return;
    try {
      await api.delete<void>(`/api/projects/${project.id}`);
      setProjects((current) => current.filter((item) => item.id !== project.id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The project could not be deleted.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#87948b]">Delivery and planning</div><h2 className="mt-1 text-2xl font-semibold tracking-[-0.035em]">Projects</h2><p className="mt-1 text-sm text-[#8a958d]">Keep initiatives, dates and delivery status visible to your team.</p></div>{canManage && <button type="button" onClick={openCreate} className="btn-primary inline-flex items-center justify-center gap-2"><Plus size={16} /> New project</button>}</div>

      <div className="rounded-2xl border border-[#e6e9e3] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-2 text-sm font-semibold"><div className="grid size-9 place-items-center rounded-xl bg-[#f2ecdf] text-[#927342]"><FolderKanban size={17} /></div>Project register <span className="rounded-full bg-[#f3f1e9] px-2 py-0.5 text-[10px] font-semibold text-[#8b7956]">{projects.length}</span></div><div className="relative w-full sm:max-w-[280px]"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a0aaa2]" /><input className="field pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search projects…" /></div></div>
        {error && <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div>}
        {loading ? <div className="grid min-h-48 place-items-center text-xs text-[#8c988e]">Loading projects…</div> : projects.length === 0 ? <div className="py-16 text-center"><FolderKanban className="mx-auto text-[#b0b9b0]" size={25} /><div className="mt-3 text-sm font-semibold">No projects found</div><div className="mt-1 text-xs text-[#9aa49c]">Create your first project or adjust the search.</div></div> : <div className="mt-5 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{projects.map((project) => <article key={project.id} className="rounded-2xl border border-[#edf0ea] p-5 transition hover:border-[#d7e0d1] hover:shadow-[0_8px_24px_rgba(23,34,29,0.045)]"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><div className="text-[10px] font-bold tracking-[0.15em] text-[#98a299]">{project.code}</div><h3 className="mt-1 truncate text-base font-semibold tracking-tight">{project.name}</h3></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${project.status === 'active' ? 'bg-[#eaf3e5] text-[#4c7549]' : project.status === 'completed' ? 'bg-[#e8f1ee] text-[#397364]' : 'bg-[#f2f1eb] text-[#82775e]'}`}>{statusLabels[project.status]}</span></div><p className="mt-3 line-clamp-2 min-h-10 text-xs leading-5 text-[#87938a]">{project.description || 'No project description added.'}</p><div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-[#f7f8f5] p-3"><div><div className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#a0aaa2]">Due date</div><div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#536257]"><CalendarDays size={13} />{dateFormatter.format(new Date(`${project.dueDate}T00:00:00Z`))}</div></div><div><div className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#a0aaa2]">Budget</div><div className="mt-1 text-xs font-semibold text-[#536257]">{project.budget === null ? 'Not set' : currency.format(project.budget)}</div></div></div><div className="mt-4 flex justify-end gap-1">{canManage && <button type="button" onClick={() => openEdit(project)} aria-label={`Edit ${project.name}`} className="grid size-8 place-items-center rounded-lg text-[#869188] transition hover:bg-[#edf2e9] hover:text-[#355b3d]"><Pencil size={14} /></button>}{isAdmin && <button type="button" onClick={() => void remove(project)} aria-label={`Delete ${project.name}`} className="grid size-8 place-items-center rounded-lg text-[#a1aaa2] transition hover:bg-red-50 hover:text-red-600"><Trash2 size={14} /></button>}</div></article>)}</div>}
      </div>

      {open && <div className="fixed inset-0 z-50 grid place-items-center bg-[#0e1d16]/45 p-4 backdrop-blur-sm"><div className="max-h-[92vh] w-full max-w-[560px] overflow-y-auto rounded-2xl border border-[#e7ebe3] bg-white p-6 shadow-2xl"><div className="flex items-start justify-between"><div><div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#81917c]">Delivery planning</div><h3 className="mt-1 text-xl font-semibold">{editingId ? 'Edit project' : 'Create project'}</h3></div><button type="button" onClick={() => setOpen(false)} className="grid size-8 place-items-center rounded-lg text-[#879188] hover:bg-[#f1f3ef]" aria-label="Close"><X size={17} /></button></div><form onSubmit={submit} className="mt-6 space-y-4"><div className="grid gap-4 sm:grid-cols-[1fr_150px]"><label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#56635a]">Project name</span><input className="field" required minLength={2} maxLength={160} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label><label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#56635a]">Project code</span><input className="field uppercase" required pattern="[A-Za-z0-9-]{2,24}" maxLength={24} value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value.toUpperCase() })} placeholder="WS-001" /></label></div><label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#56635a]">Description</span><textarea className="field min-h-20 resize-y" maxLength={2000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label><div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#56635a]">Start date</span><input className="field" type="date" required value={form.startDate} onChange={(event) => setForm({ ...form, startDate: event.target.value })} /></label><label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#56635a]">Due date</span><input className="field" type="date" required min={form.startDate} value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} /></label></div><div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#56635a]">Budget (AED)</span><input className="field" type="number" min="0" step="0.01" value={form.budget} onChange={(event) => setForm({ ...form, budget: event.target.value })} placeholder="Optional" /></label><label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#56635a]">Status</span><select className="field" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as ProjectStatus })}><option value="planning">Planning</option><option value="active">Active</option><option value="onHold">On hold</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label></div>{error && <div role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</div>}<div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => setOpen(false)} className="btn-secondary">Cancel</button><button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">{saving ? 'Saving…' : editingId ? 'Save changes' : 'Create project'}</button></div></form></div></div>}
    </div>
  );
}
