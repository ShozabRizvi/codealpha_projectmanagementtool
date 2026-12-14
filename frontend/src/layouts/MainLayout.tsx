import React, { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'sonner';
import {
  HomeIcon,
  RectangleGroupIcon,
  ChartBarIcon,
  BookOpenIcon,
  MagnifyingGlassIcon,
  UsersIcon,
  SparklesIcon,
  ArrowRightOnRectangleIcon,
  ChevronDownIcon,
  CommandLineIcon,
} from '@heroicons/react/24/outline';
import CommandPalette from '../components/CommandPalette';
import TaskModal from '../components/TaskModal';
import Footer from '../components/Footer';
import TesselaLogo from '../components/TesselaLogo';
import { useAuth } from '../context/AuthContext';
import WorkspaceInviteModal from '../components/WorkspaceInviteModal';
import { isShowcaseMode } from '../api';

const navItems = [
  { to: '/', label: 'Overview', icon: HomeIcon, end: true },
  { to: '/board', label: 'Task board', icon: RectangleGroupIcon },
  { to: '/progress', label: 'Progress', icon: ChartBarIcon },
  { to: '/guide', label: 'Getting started', icon: BookOpenIcon },
];

const pageDetails: Record<string, { title: string; description: string }> = {
  '/': { title: 'Workspace overview', description: 'A clear view of your projects, team and recent activity.' },
  '/board': { title: 'Task board', description: 'Move work forward and keep every task in view.' },
  '/progress': { title: 'Progress insights', description: 'Understand momentum and keep weekly work on track.' },
  '/guide': { title: 'Getting started', description: 'A short guide to the core Tessela workflow.' },
};

const ProfileMenu = ({ user, logout }: { user: any; logout: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const initials = user?.name
    ? user.name.split(' ').map((part: string) => part[0]).join('').slice(0, 2).toUpperCase()
    : 'DV';

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        aria-label="Open profile menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1.5 pr-3 transition hover:border-slate-300 hover:shadow-sm"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e9edff] text-xs font-extrabold text-[#526cf5]">{initials}</span>
        <span className="hidden max-w-[110px] text-left sm:block">
          <span className="block truncate text-xs font-extrabold text-navy">{user?.name || 'Visitor'}</span>
          <span className="block text-[10px] font-semibold text-slate-400">{isShowcaseMode ? 'Showcase mode' : 'Workspace member'}</span>
        </span>
        <ChevronDownIcon className="h-3.5 w-3.5 text-slate-400" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute right-0 top-full z-[80] mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-3 shadow-panel"
          >
            <div className="rounded-xl bg-slate-50 px-3 py-3">
              <p className="truncate text-sm font-extrabold text-navy">{user?.name || 'Demo Visitor'}</p>
              <p className="mt-0.5 truncate text-xs font-medium text-slate-500">{user?.email || 'visitor@tessela.demo'}</p>
            </div>
            {isShowcaseMode && <p className="px-3 pt-3 text-[11px] leading-5 text-slate-400">Your changes are saved in this browser only.</p>}
            <button
              type="button"
              onClick={() => { setIsOpen(false); logout(); }}
              className="mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-rose-600 transition hover:bg-rose-50"
            >
              <ArrowRightOnRectangleIcon className="h-4 w-4" /> Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MainLayout = () => {
  const [cmdOpen, setCmdOpen] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [globalSelectedTask, setGlobalSelectedTask] = useState<any>(null);
  const { user, logout } = useAuth();
  const location = useLocation();
  const page = pageDetails[location.pathname] || pageDetails['/'];

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCmdOpen((previous) => !previous);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `group flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-bold transition-all duration-150 ${isActive
      ? 'bg-[#eef1ff] text-[#485fe0] shadow-[inset_3px_0_0_#526cf5]'
      : 'text-slate-500 hover:bg-slate-50 hover:text-navy'}`;

  return (
    <div className="min-h-screen bg-[#f5f7fb] font-sans text-navy selection:bg-[#dfe5ff] selection:text-navy">
      <Toaster position="bottom-right" richColors toastOptions={{ style: { borderRadius: '14px', fontWeight: 600 } }} />

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[258px] flex-col border-r border-slate-200/80 bg-white lg:flex">
        <div className="flex h-[82px] items-center gap-3 border-b border-slate-100 px-7">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#18263b] shadow-sm">
            <TesselaLogo className="h-8 w-8" />
          </div>
          <div>
            <span className="block font-display text-[21px] font-extrabold tracking-tight text-navy">Tessela</span>
            <span className="block text-[9px] font-extrabold uppercase tracking-[0.2em] text-slate-400">Project workspace</span>
          </div>
        </div>

        <div className="px-5 pt-6">
          <button type="button" className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 text-left transition hover:border-slate-300 hover:bg-slate-50">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e9edff] text-[#526cf5]"><SparklesIcon className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-extrabold text-navy">Studio workspace</span>
              <span className="mt-0.5 block text-[10px] font-semibold text-slate-400">Personal team</span>
            </span>
            <ChevronDownIcon className="h-4 w-4 text-slate-400" />
          </button>
        </div>

        <div className="px-5 pt-8">
          <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-400">Workspace</p>
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto px-5 pb-6">
          <div className="rounded-2xl bg-[#f7f8fc] p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-extrabold text-navy">Team space</span>
              <span className="h-2 w-2 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
            </div>
            <p className="text-[11px] leading-5 text-slate-500">Keep projects, tasks and team activity organized in one place.</p>
            <button type="button" onClick={() => setShowInviteModal(true)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-extrabold text-slate-600 transition hover:border-[#cfd6ff] hover:text-[#526cf5]">
              <UsersIcon className="h-4 w-4" /> Invite teammates
            </button>
          </div>
          <p className="mt-4 text-center text-[9px] font-semibold tracking-wide text-slate-300">Tessela · Clear work, together</p>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[258px]">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
          <div className="flex min-h-[82px] items-center justify-between gap-4 px-5 sm:px-8 xl:px-10">
            <div className="min-w-0">
              <div className="mb-1 hidden items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400 sm:flex">
                <span>Studio workspace</span><span className="text-slate-300">/</span><span>Tessela</span>
              </div>
              <h1 className="truncate font-display text-lg font-extrabold tracking-tight text-navy sm:text-xl">{page.title}</h1>
              <p className="hidden text-[11px] font-medium text-slate-400 sm:block">{page.description}</p>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-400 transition hover:border-slate-300 hover:bg-white hover:text-navy sm:px-3.5"
              >
                <MagnifyingGlassIcon className="h-4 w-4" />
                <span className="hidden sm:inline">Search anything</span>
                <kbd className="hidden rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[9px] font-extrabold text-slate-400 md:inline">⌘ K</kbd>
              </button>
              <button
                type="button"
                aria-label="Invite team members"
                onClick={() => setShowInviteModal(true)}
                className="hidden h-10 items-center gap-2 rounded-xl bg-[#526cf5] px-3.5 text-xs font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#455de0] sm:flex"
              >
                <UsersIcon className="h-4 w-4" /> Invite
              </button>
              {user ? (
                <ProfileMenu user={user} logout={logout} />
              ) : (
                <NavLink to="/login" className="rounded-xl bg-navy px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-slate-700">Sign in</NavLink>
              )}
            </div>
          </div>

          <nav className="flex gap-1 overflow-x-auto border-t border-slate-100 px-5 py-2.5 lg:hidden sm:px-8">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.to} to={item.to} end={item.end} className={({isActive}) => `flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-extrabold transition ${isActive ? 'bg-[#eef1ff] text-[#485fe0]' : 'text-slate-500 hover:bg-slate-50'}`}>
                  <Icon className="h-4 w-4" />{item.label}
                </NavLink>
              );
            })}
          </nav>
        </header>

        <main className="mx-auto flex min-h-[calc(100vh-82px)] w-full max-w-[1500px] flex-col px-5 pb-10 pt-7 sm:px-8 sm:pt-9 xl:px-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="flex-1"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
          <Footer />
        </main>
      </div>

      <AnimatePresence>
        {cmdOpen && (
          <CommandPalette
            onClose={() => setCmdOpen(false)}
            onSelectTask={(task) => {
              setGlobalSelectedTask(task);
              setCmdOpen(false);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {globalSelectedTask && (
          <TaskModal
            task={globalSelectedTask}
            onClose={() => setGlobalSelectedTask(null)}
            onDelete={() => setGlobalSelectedTask(null)}
            onImageUploaded={(_id, imageUrl) => {
              setGlobalSelectedTask((previous: any) => previous ? { ...previous, imageUrl } : null);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showInviteModal && <WorkspaceInviteModal onClose={() => setShowInviteModal(false)} />}
      </AnimatePresence>
    </div>
  );
};

export default MainLayout;
