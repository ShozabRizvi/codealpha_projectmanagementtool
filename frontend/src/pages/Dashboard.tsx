import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  FolderIcon,
  UsersIcon,
  ClipboardDocumentCheckIcon,
  CheckCircleIcon,
  PlusIcon,
  ArrowUpRightIcon,
  ClockIcon,
  EllipsisHorizontalIcon,
} from '@heroicons/react/24/outline';
import { apiFetch } from '../api';
import CreateModal from '../components/CreateModal';

type Workspace = {
  id: string;
  name: string;
  projects?: Array<{ id: string; title: string; description?: string; status?: string }>;
  members?: Array<{ id: string; name: string; email?: string; role?: string }>;
  auditLogs?: Array<{ id: string; action: string; timestamp: string; user?: { name: string } }>;
};

const StatCard = ({ label, value, helper, icon: Icon, tone, loading }: any) => (
  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft">
    <div className="mb-5 flex items-center justify-between">
      <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}><Icon className="h-5 w-5" /></span>
      <EllipsisHorizontalIcon className="h-5 w-5 text-slate-300" />
    </div>
    <div className="font-display text-3xl font-extrabold tracking-tight text-navy">{loading ? <span className="inline-block h-8 w-14 animate-pulse rounded-lg bg-slate-100" /> : value}</div>
    <div className="mt-1 text-xs font-extrabold text-slate-600">{label}</div>
    <div className="mt-1 text-[11px] font-medium text-slate-400">{helper}</div>
  </div>
);

const relativeTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const minutes = Math.max(0, Math.round((Date.now() - date.getTime()) / 60000));
  if (minutes < 60) return minutes <= 1 ? 'Just now' : `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
};

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [taskStats, setTaskStats] = useState({ total: 0, completed: 0 });
  const [showWorkspaceModal, setShowWorkspaceModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      try {
        const workspaces = await apiFetch('/workspaces');
        if (!active) return;
        if (workspaces.length > 0) {
          const fullWorkspace = await apiFetch(`/workspaces/${workspaces[0].id}`);
          if (!active) return;
          setWorkspace(fullWorkspace);
          const projectList = fullWorkspace.projects || [];
          const taskLists = await Promise.all(projectList.map((project: any) => apiFetch(`/tasks/project/${project.id}`)));
          const allTasks = taskLists.flat();
          if (active) {
            setTaskStats({
              total: allTasks.length,
              completed: allTasks.filter((task: any) => task.status === 'COMPLETED').length,
            });
          }
        }
      } catch (error) {
        if (import.meta.env.DEV) console.error(error);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchData();
    return () => { active = false; };
  }, []);

  const projects = workspace?.projects || [];
  const members = workspace?.members || [];
  const auditLogs = workspace?.auditLogs || [];
  const completion = taskStats.total ? Math.round((taskStats.completed / taskStats.total) * 100) : 0;

  const statItems = useMemo(() => [
    { label: 'Active projects', value: projects.length, helper: 'In this workspace', icon: FolderIcon, tone: 'bg-[#eef1ff] text-[#526cf5]' },
    { label: 'Team members', value: members.length, helper: 'People in your space', icon: UsersIcon, tone: 'bg-[#eaf7f3] text-[#18866a]' },
    { label: 'Tasks tracked', value: taskStats.total, helper: 'Across all projects', icon: ClipboardDocumentCheckIcon, tone: 'bg-[#fff4e8] text-[#d58a36]' },
    { label: 'Tasks completed', value: taskStats.completed, helper: `${completion}% completion rate`, icon: CheckCircleIcon, tone: 'bg-[#f1edff] text-[#8563d8]' },
  ], [projects.length, members.length, taskStats.total, taskStats.completed, completion]);

  return (
    <div className="space-y-7">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[26px] bg-[#18263b] px-6 py-7 text-white shadow-panel sm:px-8 sm:py-8"
      >
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[#526cf5]/35 blur-3xl" />
        <div className="absolute -bottom-28 right-1/3 h-56 w-56 rounded-full bg-[#20a58e]/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="mb-3 text-[10px] font-extrabold uppercase tracking-[0.2em] text-blue-200">Your work, in one place</p>
            <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">Make progress visible.</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">Keep your projects moving, make priorities clear and give your team a shared view of what comes next.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setShowProjectModal(true)} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-extrabold text-[#18263b] shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-100">
              <PlusIcon className="h-4 w-4" /> New project
            </button>
            <button type="button" onClick={() => setShowWorkspaceModal(true)} className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-extrabold text-white transition hover:bg-white/15">
              New workspace
            </button>
          </div>
        </div>
      </motion.section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statItems.map((item, index) => (
          <motion.div key={item.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
            <StatCard {...item} loading={loading} />
          </motion.div>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.8fr)]">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="page-eyebrow mb-1">Workspace portfolio</p>
              <h3 className="font-display text-xl font-extrabold tracking-tight text-navy">Your projects</h3>
            </div>
            <button type="button" onClick={() => setShowProjectModal(true)} className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-extrabold text-[#526cf5] transition hover:bg-[#eef1ff]">
              <PlusIcon className="h-4 w-4" /> Add project
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">{[1, 2].map((item) => <div key={item} className="h-[92px] animate-pulse rounded-xl bg-slate-50" />)}</div>
          ) : projects.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {projects.map((project, index) => (
                <div key={project.id} className="flex items-center gap-4 py-4 first:pt-1 last:pb-1">
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${index % 2 === 0 ? 'bg-[#eef1ff] text-[#526cf5]' : 'bg-[#eaf7f3] text-[#18866a]'}`}>
                    <FolderIcon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate text-sm font-extrabold text-navy">{project.title}</h4>
                    <p className="mt-1 truncate text-xs font-medium text-slate-400">{project.description || 'No project description added yet.'}</p>
                  </div>
                  <span className="hidden rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-emerald-700 sm:inline-flex">{project.status || 'Active'}</span>
                  <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-slate-300" />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
              <FolderIcon className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm font-extrabold text-slate-600">No projects yet</p>
              <p className="mt-1 text-xs text-slate-400">Create a project to start organizing your team's work.</p>
              <button type="button" onClick={() => setShowProjectModal(true)} className="mt-4 rounded-lg bg-navy px-4 py-2.5 text-xs font-extrabold text-white">Create project</button>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5">
            <p className="page-eyebrow mb-1">Team space</p>
            <h3 className="font-display text-xl font-extrabold tracking-tight text-navy">People involved</h3>
            <p className="mt-1 text-xs font-medium text-slate-400">Workspace collaborators</p>
          </div>
          {loading ? (
            <div className="space-y-4">{[1, 2, 3].map((item) => <div key={item} className="h-11 animate-pulse rounded-xl bg-slate-50" />)}</div>
          ) : members.length > 0 ? (
            <div className="space-y-3">
              {members.slice(0, 5).map((member, index) => (
                <div key={member.id} className="flex items-center gap-3">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-extrabold ${['bg-[#e9edff] text-[#526cf5]', 'bg-[#e8f6f2] text-[#18866a]', 'bg-[#fff2e5] text-[#c37a2f]'][index % 3]}`}>
                    {member.name?.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-extrabold text-navy">{member.name}</p>
                    <p className="truncate text-[10px] font-medium text-slate-400">{member.email || 'Workspace member'}</p>
                  </div>
                  <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-300">{member.role || 'Member'}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-slate-50 p-4 text-xs font-medium text-slate-400">No members to show yet.</p>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef1ff] text-[#526cf5]"><ClockIcon className="h-4 w-4" /></span>
          <div>
            <p className="page-eyebrow mb-0.5">What's been happening</p>
            <h3 className="font-display text-lg font-extrabold text-navy">Recent activity</h3>
          </div>
        </div>
        {loading ? (
          <div className="space-y-3">{[1, 2, 3].map((item) => <div key={item} className="h-12 animate-pulse rounded-xl bg-slate-50" />)}</div>
        ) : auditLogs.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="flex items-center gap-3 py-3 first:pt-1 last:pb-1">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#526cf5]" />
                <p className="min-w-0 flex-1 text-xs leading-5 text-slate-500"><strong className="font-extrabold text-navy">{log.user?.name || 'Team member'}</strong> {log.action}</p>
                <span className="shrink-0 text-[10px] font-semibold text-slate-400">{relativeTime(log.timestamp)}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-4 text-center text-xs font-semibold text-slate-400">Your workspace activity will appear here.</p>
        )}
      </section>

      {showWorkspaceModal && (
        <CreateModal
          type="workspace"
          onClose={() => setShowWorkspaceModal(false)}
          onSuccess={(newWorkspace) => {
            setShowWorkspaceModal(false);
            setWorkspace({ ...newWorkspace, projects: [], members: [], auditLogs: [] });
          }}
        />
      )}

      {showProjectModal && (
        <CreateModal
          type="project"
          workspaceId={workspace?.id}
          onClose={() => setShowProjectModal(false)}
          onSuccess={(newProject) => {
            setShowProjectModal(false);
            if (workspace) setWorkspace({ ...workspace, projects: [...(workspace.projects || []), newProject] });
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;
