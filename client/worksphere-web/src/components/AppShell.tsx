import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Users,
  ListChecks,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';

const navigation = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/employees', label: 'People', icon: Users },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/tasks', label: 'Tasks', icon: ListChecks },
];

const pageTitles: Record<string, string> = {
  '/dashboard': 'Overview',
  '/employees': 'People',
  '/projects': 'Projects',
  '/tasks': 'Tasks',
};

export function AppShell() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const title = pageTitles[location.pathname] ?? 'Workspace';
  const initials = user?.fullName.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase() ?? 'WS';

  const handleSignOut = () => {
    signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#f4f5f1] text-[#17221d]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[258px] flex-col bg-[#142820] px-5 py-6 text-white lg:flex">
        <div className="flex items-center gap-3 px-2">
          <div className="grid size-10 place-items-center rounded-xl bg-[#c7e7a4] text-[#173528]">
            <Building2 size={21} strokeWidth={2.2} />
          </div>
          <div>
            <div className="text-[17px] font-semibold tracking-tight">WorkSphere</div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/45">Business workspace</div>
          </div>
        </div>

        <div className="mt-12 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">Workspace</div>
        <nav className="mt-3 space-y-1">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition ${
                  isActive ? 'bg-white/10 text-white shadow-inner' : 'text-white/60 hover:bg-white/[0.06] hover:text-white'
                }`
              }
            >
              <Icon size={17} className="text-[#c7e7a4]" />
              {label}
              {to === '/dashboard' && <span className="ml-auto size-1.5 rounded-full bg-[#c7e7a4]" />}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.055] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-white/80">
            <BriefcaseBusiness size={15} className="text-[#c7e7a4]" />
            Your workspace
          </div>
          <p className="mt-2 text-xs leading-5 text-white/45">A clear view of your people, projects and day-to-day operations.</p>
          <a href="https://github.com/lalman-dev/WorkSphere" target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#c7e7a4] hover:text-white">
            Project repository <ArrowUpRight size={13} />
          </a>
        </div>
      </aside>

      <div className="lg:pl-[258px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-[#e5e8e1] bg-[#f8f9f6]/90 px-5 backdrop-blur-xl sm:px-8">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#829087]">Your workspace</div>
            <h1 className="mt-0.5 text-xl font-semibold tracking-tight">{title}</h1>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden h-8 w-px bg-[#e1e6df] sm:block" />
            <div className="flex items-center gap-2.5">
              <div className="grid size-9 place-items-center rounded-full bg-[#dcebd0] text-xs font-bold text-[#31583c]">{initials}</div>
              <div className="hidden min-w-0 sm:block">
                <div className="max-w-36 truncate text-xs font-semibold">{user?.fullName}</div>
                <div className="text-[10px] text-[#87928a]">{user?.roles[0] ?? 'Member'}</div>
              </div>
              <button type="button" onClick={handleSignOut} title="Sign out" className="ml-1 grid size-8 place-items-center rounded-lg text-[#829087] transition hover:bg-[#edf1e9] hover:text-[#17221d]">
                <LogOut size={16} />
              </button>
              <ChevronDown size={13} className="hidden text-[#a1aaa3] sm:block" />
            </div>
          </div>
        </header>
        <nav aria-label="Primary navigation" className="flex gap-2 overflow-x-auto border-b border-[#e5e8e1] bg-[#f8f9f6] px-5 py-2 lg:hidden">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${isActive ? 'bg-[#e7eee2] text-[#31583c]' : 'text-[#7a877d]'}`}>
              <Icon size={14} />{label}
            </NavLink>
          ))}
        </nav>
        <main className="mx-auto max-w-[1480px] px-5 py-7 sm:px-8 sm:py-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
