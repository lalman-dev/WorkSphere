import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CalendarDays, CheckCircle2, Circle, ListChecks, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import type { Employee, PagedResult, Project, TaskPriority, WorkTask, WorkTaskStatus } from '../types';

type TaskForm = {
  projectId: string;
  title: string;
  description: string;
  assigneeEmployeeId: string;
  dueDate: string;
  priority: TaskPriority;
};

const dateInput = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
const emptyForm = (): TaskForm => ({
  projectId: '', title: '', description: '', assigneeEmployeeId: '',
  dueDate: dateInput(new Date(Date.now() + 7 * 86400000)), priority: 'medium',
});
const statusLabels: Record<WorkTaskStatus, string> = {
  todo: 'To do', inProgress: 'In progress', blocked: 'Blocked', done: 'Done',
};
const priorityLabels: Record<TaskPriority, string> = {
  low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent',
};
const dateFormatter = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export function TasksPage() {
  const { user } = useAuth();
  const canManage = user?.roles.some((role) => role === 'Admin' || role === 'Manager') ?? false;
  const [tasks, setTasks] = useState<WorkTask[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | WorkTaskStatus>('all');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TaskForm>(emptyForm());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    const query = new URLSearchParams({ page: '1', pageSize: '100' });
    if (search.trim()) query.set('search', search.trim());
    const [taskResult, projectResult, employeeResult] = await Promise.all([
      api.get<PagedResult<WorkTask>>(`/api/tasks?${query.toString()}`),
      api.get<PagedResult<Project>>('/api/projects?page=1&pageSize=100'),
      api.get<PagedResult<Employee>>('/api/employees?page=1&pageSize=100'),
    ]);
    setTasks(taskResult.items);
    setProjects(projectResult.items);
    setEmployees(employeeResult.items);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const query = new URLSearchParams({ page: '1', pageSize: '100' });
    if (search.trim()) query.set('search', search.trim());
    Promise.all([
      api.get<PagedResult<WorkTask>>(`/api/tasks?${query.toString()}`),
      api.get<PagedResult<Project>>('/api/projects?page=1&pageSize=100'),
      api.get<PagedResult<Employee>>('/api/employees?page=1&pageSize=100'),
    ]).then(([taskResult, projectResult, employeeResult]) => {
      if (!active) return;
      setTasks(taskResult.items);
      setProjects(projectResult.items);
      setEmployees(employeeResult.items);
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : 'Tasks could not be loaded.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search]);

  const visibleTasks = useMemo(() => statusFilter === 'all'
    ? tasks
    : tasks.filter((task) => task.status === statusFilter), [tasks, statusFilter]);

  const counts = {
    todo: tasks.filter((task) => task.status === 'todo').length,
    inProgress: tasks.filter((task) => task.status === 'inProgress').length,
    blocked: tasks.filter((task) => task.status === 'blocked').length,
    done: tasks.filter((task) => task.status === 'done').length,
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...form, assigneeEmployeeId: form.assigneeEmployeeId || null };
      if (editingId) await api.put<WorkTask>(`/api/tasks/${editingId}`, payload);
      else await api.post<WorkTask>('/api/tasks', payload);
      setOpen(false);
      setForm(emptyForm());
      setEditingId(null);
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The task could not be created.');
    } finally {
      setSaving(false);
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm(), projectId: projects[0]?.id ?? '' });
    setError('');
    setOpen(true);
  };

  const openEdit = (task: WorkTask) => {
    setEditingId(task.id);
    setForm({
      projectId: task.projectId,
      title: task.title,
      description: task.description ?? '',
      assigneeEmployeeId: task.assigneeEmployeeId ?? '',
      dueDate: task.dueDate,
      priority: task.priority,
    });
    setError('');
    setOpen(true);
  };

  const changeStatus = async (task: WorkTask, status: WorkTaskStatus) => {
    const previous = tasks;
    setTasks((current) => current.map((item) => item.id === task.id ? { ...item, status } : item));
    try {
      const updated = await api.patch<WorkTask>(`/api/tasks/${task.id}/status`, { status });
      setTasks((current) => current.map((item) => item.id === task.id ? updated : item));
    } catch (reason) {
      setTasks(previous);
      setError(reason instanceof Error ? reason.message : 'The task status could not be updated.');
    }
  };

  const remove = async (task: WorkTask) => {
    if (!window.confirm(`Delete task “${task.title}”?`)) return;
    try {
      await api.delete<void>(`/api/tasks/${task.id}`);
      setTasks((current) => current.filter((item) => item.id !== task.id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The task could not be deleted.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#87948b]">Execution and follow-through</div>
          <h2 className="mt-1 text-2xl font-semibold tracking-[-0.035em]">Tasks</h2>
          <p className="mt-1 text-sm text-[#8a958d]">Turn project plans into clear, owned work.</p>
        </div>
        {canManage && <button type="button" onClick={openCreate} disabled={projects.length === 0} className="btn-primary inline-flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50">
          <Plus size={16} /> Add task
        </button>}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {(['todo', 'inProgress', 'blocked', 'done'] as const).map((status) => (
          <button key={status} type="button" onClick={() => setStatusFilter(statusFilter === status ? 'all' : status)} className={`rounded-2xl border bg-white p-4 text-left transition ${statusFilter === status ? 'border-[#9eb493] shadow-[0_0_0_2px_rgba(158,180,147,.16)]' : 'border-[#e6e9e3]'}`}>
            <div className="text-xs font-medium text-[#839086]">{statusLabels[status]}</div>
            <div className="mt-2 text-2xl font-semibold tracking-tight">{counts[status]}</div>
          </button>
        ))}
      </div>

      <section className="rounded-2xl border border-[#e6e9e3] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold"><div className="grid size-9 place-items-center rounded-xl bg-[#e9edf5] text-[#536a91]"><ListChecks size={17} /></div>Work queue <span className="rounded-full bg-[#f1f4ee] px-2 py-0.5 text-[10px] font-semibold text-[#718071]">{visibleTasks.length}</span></div>
          <div className="relative w-full sm:max-w-[300px]"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a0aaa2]" /><input className="field pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks…" /></div>
        </div>
        {error && <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div>}
        {loading ? <div className="grid min-h-48 place-items-center text-xs text-[#8c988e]">Loading tasks…</div> : visibleTasks.length === 0 ? (
          <div className="py-16 text-center"><CheckCircle2 className="mx-auto text-[#b0b9b0]" size={25} /><div className="mt-3 text-sm font-semibold">Nothing in this view</div><div className="mt-1 text-xs text-[#9aa49c]">Create a task or change the current filter.</div></div>
        ) : (
          <div className="mt-5 divide-y divide-[#edf0ea]">
            {visibleTasks.map((task) => (
              <article key={task.id} className="grid gap-3 py-4 first:pt-1 md:grid-cols-[minmax(0,1fr)_150px_130px_38px] md:items-center">
                <div className="flex min-w-0 items-start gap-3">
                  <div className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg ${task.status === 'done' ? 'bg-[#e8f1ee] text-[#397364]' : 'bg-[#f3f5f1] text-[#7d8c7e]'}`}><Circle size={15} /></div>
                  <div className="min-w-0"><div className={`truncate text-sm font-semibold ${task.status === 'done' ? 'text-[#8a968d] line-through' : 'text-[#2f3d33]'}`}>{task.title}</div><div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#9aa49c]"><span>{task.projectName}</span><span>·</span><span>{task.assigneeName || 'Unassigned'}</span><span>·</span><span className="inline-flex items-center gap-1"><CalendarDays size={11} />{dateFormatter.format(new Date(`${task.dueDate}T00:00:00Z`))}</span></div></div>
                </div>
                <div className="flex items-center gap-2 md:justify-start"><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${task.priority === 'urgent' ? 'bg-red-50 text-red-700' : task.priority === 'high' ? 'bg-[#fff2e7] text-[#a56836]' : task.priority === 'medium' ? 'bg-[#f3f1e9] text-[#82775e]' : 'bg-[#eef3ed] text-[#687d69]'}`}>{priorityLabels[task.priority]}</span></div>
                {canManage ? <label className="block"><span className="sr-only">Status for {task.title}</span><select className="field py-2" value={task.status} onChange={(event) => void changeStatus(task, event.target.value as WorkTaskStatus)}>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label> : <span className="text-xs font-medium text-[#7d8c7e]">{statusLabels[task.status]}</span>}
                <div className="flex items-center justify-end gap-1">{canManage && <button type="button" onClick={() => openEdit(task)} aria-label={`Edit ${task.title}`} className="grid size-8 place-items-center rounded-lg text-[#869188] transition hover:bg-[#edf2e9] hover:text-[#355b3d]"><Pencil size={14} /></button>}{canManage && <button type="button" onClick={() => void remove(task)} aria-label={`Delete ${task.title}`} className="grid size-8 place-items-center rounded-lg text-[#a1aaa2] transition hover:bg-red-50 hover:text-red-600"><Trash2 size={14} /></button>}</div>
              </article>
            ))}
          </div>
        )}
      </section>

      {open && <div className="fixed inset-0 z-50 grid place-items-center bg-[#0e1d16]/45 p-4 backdrop-blur-sm"><div className="max-h-[92vh] w-full max-w-[560px] overflow-y-auto rounded-2xl border border-[#e7ebe3] bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between"><div><div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#81917c]">Work planning</div><h3 className="mt-1 text-xl font-semibold">{editingId ? 'Edit task' : 'Create a task'}</h3></div><button type="button" onClick={() => { setOpen(false); setEditingId(null); }} className="grid size-8 place-items-center rounded-lg text-[#879188] hover:bg-[#f1f3ef]" aria-label="Close"><X size={17} /></button></div>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#56635a]">Project</span><select className="field" required disabled={Boolean(editingId)} value={form.projectId} onChange={(event) => setForm({ ...form, projectId: event.target.value })}><option value="">Select a project</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.code} · {project.name}</option>)}</select></label>
          <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#56635a]">Task title</span><input className="field" required minLength={2} maxLength={180} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g. Review the first design concept" /></label>
          <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#56635a]">Description</span><textarea className="field min-h-20 resize-y" maxLength={2000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Add context or acceptance criteria (optional)" /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#56635a]">Assignee</span><select className="field" value={form.assigneeEmployeeId} onChange={(event) => setForm({ ...form, assigneeEmployeeId: event.target.value })}><option value="">Unassigned</option>{employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.fullName}</option>)}</select></label>
            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#56635a]">Due date</span><input className="field" type="date" required value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} /></label>
          </div>
          <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#56635a]">Priority</span><select className="field" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value as TaskPriority })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></label>
          {error && <div role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</div>}
          <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => { setOpen(false); setEditingId(null); }} className="btn-secondary">Cancel</button><button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">{saving ? 'Saving…' : editingId ? 'Save changes' : 'Create task'}</button></div>
        </form>
      </div></div>}
    </div>
  );
}
