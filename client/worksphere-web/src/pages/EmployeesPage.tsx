import { useEffect, useState, type FormEvent } from 'react';
import { Mail, Pencil, Plus, Search, Trash2, Users, X } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import type { Employee, PagedResult } from '../types';

type EmployeeForm = { fullName: string; email: string; jobTitle: string; department: string };
const emptyForm: EmployeeForm = { fullName: '', email: '', jobTitle: '', department: '' };

export function EmployeesPage() {
  const { user } = useAuth();
  const canManage = user?.roles.some((role) => role === 'Admin' || role === 'Manager') ?? false;
  const isAdmin = user?.roles.includes('Admin') ?? false;
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EmployeeForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const query = new URLSearchParams({ page: '1', pageSize: '100' });
    if (search.trim()) query.set('search', search.trim());
    api.get<PagedResult<Employee>>(`/api/employees?${query.toString()}`)
      .then((result) => { if (active) setEmployees(result.items); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : 'Employees could not be loaded.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search]);

  const openCreate = () => { setEditingId(null); setForm(emptyForm); setError(''); setOpen(true); };
  const openEdit = (employee: Employee) => {
    setEditingId(employee.id);
    setForm({ fullName: employee.fullName, email: employee.email, jobTitle: employee.jobTitle, department: employee.department ?? '' });
    setError('');
    setOpen(true);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        await api.put<Employee>(`/api/employees/${editingId}`, form);
      } else {
        await api.post<Employee>('/api/employees', form);
      }
      setOpen(false);
      setForm(emptyForm);
      setEditingId(null);
      const query = new URLSearchParams({ page: '1', pageSize: '100' });
      if (search.trim()) query.set('search', search.trim());
      const result = await api.get<PagedResult<Employee>>(`/api/employees?${query.toString()}`);
      setEmployees(result.items);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The employee could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (employee: Employee) => {
    if (!window.confirm(`Remove ${employee.fullName} from this organization?`)) return;
    try {
      await api.delete<void>(`/api/employees/${employee.id}`);
      setEmployees((current) => current.filter((item) => item.id !== employee.id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The employee could not be removed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#87948b]">Your organization</div><h2 className="mt-1 text-2xl font-semibold tracking-[-0.035em]">People</h2><p className="mt-1 text-sm text-[#8a958d]">Manage employee details and keep your team directory organized.</p></div>{canManage && <button type="button" onClick={openCreate} className="btn-primary inline-flex items-center justify-center gap-2"><Plus size={16} /> Add employee</button>}</div>

      <div className="rounded-2xl border border-[#e6e9e3] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-2 text-sm font-semibold"><div className="grid size-9 place-items-center rounded-xl bg-[#e9f1df] text-[#426b43]"><Users size={17} /></div>Team directory <span className="rounded-full bg-[#f1f4ee] px-2 py-0.5 text-[10px] font-semibold text-[#718071]">{employees.length}</span></div><div className="relative w-full sm:max-w-[280px]"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a0aaa2]" /><input className="field pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search people…" /></div></div>
        {error && <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div>}
        <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[680px] text-left"><thead><tr className="border-b border-[#edf0ea] text-[10px] font-bold uppercase tracking-[0.14em] text-[#9aa49c]"><th className="pb-3 pl-2">Employee</th><th className="pb-3">Role</th><th className="pb-3">Department</th><th className="pb-3">Status</th><th className="pb-3 pr-2 text-right">Actions</th></tr></thead><tbody>
          {loading ? <tr><td colSpan={5} className="py-12 text-center text-xs text-[#8c988e]">Loading employees…</td></tr> : employees.length === 0 ? <tr><td colSpan={5} className="py-14 text-center"><Users className="mx-auto text-[#b0b9b0]" size={25} /><div className="mt-3 text-sm font-semibold">No employees found</div><div className="mt-1 text-xs text-[#9aa49c]">Add a team member or change your search.</div></td></tr> : employees.map((employee) => <tr key={employee.id} className="border-b border-[#f0f2ee] last:border-0"><td className="py-4 pl-2"><div className="flex items-center gap-3"><div className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e8efe3] text-[11px] font-bold text-[#53704f]">{employee.fullName.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</div><div><div className="text-xs font-semibold">{employee.fullName}</div><div className="mt-1 flex items-center gap-1 text-[10px] text-[#939e95]"><Mail size={11} />{employee.email}</div></div></div></td><td className="py-4 text-xs text-[#5d6a61]">{employee.jobTitle}</td><td className="py-4 text-xs text-[#7f8b82]">{employee.department || '—'}</td><td className="py-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${employee.status === 'active' ? 'bg-[#eaf3e5] text-[#4c7549]' : 'bg-[#f2f0e9] text-[#8b7956]'}`}>{employee.status.replace(/([A-Z])/g, ' $1')}</span></td><td className="py-4 pr-2"><div className="flex justify-end gap-1">{canManage && <button type="button" onClick={() => openEdit(employee)} aria-label={`Edit ${employee.fullName}`} className="grid size-8 place-items-center rounded-lg text-[#869188] transition hover:bg-[#edf2e9] hover:text-[#355b3d]"><Pencil size={14} /></button>}{isAdmin && <button type="button" onClick={() => void remove(employee)} aria-label={`Delete ${employee.fullName}`} className="grid size-8 place-items-center rounded-lg text-[#a1aaa2] transition hover:bg-red-50 hover:text-red-600"><Trash2 size={14} /></button>}</div></td></tr>) }
        </tbody></table></div>
      </div>

      {open && <div className="fixed inset-0 z-50 grid place-items-center bg-[#0e1d16]/45 p-4 backdrop-blur-sm"><div className="w-full max-w-[480px] rounded-2xl border border-[#e7ebe3] bg-white p-6 shadow-2xl"><div className="flex items-start justify-between"><div><div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#81917c]">Team directory</div><h3 className="mt-1 text-xl font-semibold">{editingId ? 'Edit employee' : 'Add employee'}</h3><p className="mt-1 text-xs text-[#8b968d]">Employee details are private to your organization.</p></div><button type="button" onClick={() => setOpen(false)} className="grid size-8 place-items-center rounded-lg text-[#879188] hover:bg-[#f1f3ef]" aria-label="Close"><X size={17} /></button></div><form onSubmit={submit} className="mt-6 space-y-4"><label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#56635a]">Full name</span><input className="field" required minLength={2} maxLength={120} value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} /></label><label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#56635a]">Email</span><input className="field" required type="email" maxLength={254} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label><div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#56635a]">Job title</span><input className="field" required value={form.jobTitle} onChange={(event) => setForm({ ...form, jobTitle: event.target.value })} /></label><label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#56635a]">Department</span><input className="field" value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} /></label></div>{error && <div role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</div>}<div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => setOpen(false)} className="btn-secondary">Cancel</button><button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">{saving ? 'Saving…' : editingId ? 'Save changes' : 'Add employee'}</button></div></form></div></div>}
    </div>
  );
}
