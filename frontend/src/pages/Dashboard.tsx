import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChartBarIcon, UsersIcon, ClockIcon } from '@heroicons/react/24/outline';
import { apiFetch } from '../api';
import HeroGraphic from '../components/HeroGraphic';

const StatWidget = React.memo(({ icon: Icon, value, label, colorClass, loading }: any) => (
  <div className="p-5 bg-gray-50 rounded-2xl flex flex-col items-start transition-all duration-200 hover:bg-gray-100">
    <div className={`p-2 rounded-xl bg-white shadow-sm mb-3 ${colorClass}`}>
      <Icon className="w-5 h-5" strokeWidth={2.5} />
    </div>
    {loading ? (
      <div className="animate-pulse bg-gray-200 h-8 w-16 rounded-md mb-2"></div>
    ) : (
      <div className="text-3xl font-display font-bold text-navy mb-1">{value}</div>
    )}
    <div className="text-sm font-bold text-gray-400">{label}</div>
  </div>
));

const getRelativeTime = (date: Date) => {
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  const diffInMinutes = Math.round((date.getTime() - Date.now()) / (1000 * 60));
  if (Math.abs(diffInMinutes) < 60) return rtf.format(diffInMinutes, 'minute');
  const diffInHours = Math.round(diffInMinutes / 60);
  if (Math.abs(diffInHours) < 24) return rtf.format(diffInHours, 'hour');
  const diffInDays = Math.round(diffInHours / 24);
  return rtf.format(diffInDays, 'day');
};

const LogWidget = React.memo(({ log }: any) => {
  const date = new Date(log.timestamp);
  const formattedTime = getRelativeTime(date);
  
  return (
    <div className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-2xl transition-colors duration-200 ease-out cursor-default">
      <div className={`p-2 rounded-xl bg-white shadow-sm text-blue-500`}>
        <ClockIcon className="w-4 h-4" strokeWidth={2.5} />
      </div>
      <div className="flex-1 text-sm">
        <span className="font-bold text-navy">{log.user?.name || 'System'}</span>
        <span className="text-gray-500 mx-1 font-semibold">{log.action}</span>
      </div>
      <span className="text-xs font-bold text-gray-400 capitalize">{formattedTime}</span>
    </div>
  );
});

import CreateModal from '../components/CreateModal';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [auditLogs, setAuditLogs] = useState([]);
  const [workspace, setWorkspace] = useState<any>(null);
  const [taskStats, setTaskStats] = useState({ total: 0, completed: 0 });
  
  const [showWorkspaceModal, setShowWorkspaceModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const wRes = await apiFetch('/workspaces');
        if (wRes.length > 0) {
          const workspaceId = wRes[0].id;
          const fullWorkspace = await apiFetch(`/workspaces/${workspaceId}`);
          setWorkspace(fullWorkspace);
          setAuditLogs(fullWorkspace.auditLogs || []);

          let tTasks = 0;
          let cTasks = 0;
          if (fullWorkspace.projects) {
            for (const p of fullWorkspace.projects) {
              const tasks = await apiFetch(`/tasks/project/${p.id}`);
              tTasks += tasks.length;
              cTasks += tasks.filter((t: any) => t.status === 'COMPLETED').length;
            }
          }
          setTaskStats({ total: tTasks, completed: cTasks });
        }
      } catch (err) {
        if (import.meta.env.DEV) console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="h-full relative">
      <section className="flex flex-col md:flex-row items-center justify-between mb-16 gap-8">
        <div className="flex-1 max-w-xl">
          <motion.h1 
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} 
            className="font-display text-5xl md:text-[5.5rem] font-bold text-navy leading-[1.05] tracking-tight mb-6 transform-gpu will-change-transform"
          >
            Manage your<br />projects easily.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-lg text-gray-500 font-semibold leading-relaxed mb-8"
          >
            With Tessela, your team can plan, track, and release great software in a streamlined, beautiful environment.
          </motion.p>
          
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="flex gap-3 flex-wrap">
            <button onClick={() => setShowProjectModal(true)} className="bg-navy text-white px-6 py-3 rounded-full font-bold shadow-md hover:bg-navy/90 transition-colors transform-gpu hover:-translate-y-0.5">
              New Project
            </button>
            <button onClick={() => setShowWorkspaceModal(true)} className="bg-white text-navy border border-gray-200 px-6 py-3 rounded-full font-bold shadow-sm hover:bg-gray-50 transition-colors transform-gpu hover:-translate-y-0.5">
              New Workspace
            </button>
          </motion.div>
        </div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
          className="flex-1 w-full flex items-center justify-center transform-gpu will-change-transform"
        >
          <HeroGraphic />
        </motion.div>
      </section>

      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <motion.div variants={itemVariants} className="md:col-span-2 bg-white rounded-3xl p-8 shadow-soft transform-gpu will-change-transform border border-gray-100">
          <h2 className="text-xl font-display font-bold text-navy mb-6">Workspace Activity</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatWidget loading={loading} icon={ChartBarIcon} value={workspace?.projects?.length || 0} label="Active Projects" colorClass="text-purple-500" />
            <StatWidget loading={loading} icon={UsersIcon} value={workspace?.members?.length || 0} label="Active Members" colorClass="text-blue-500" />
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="bg-white rounded-3xl p-8 shadow-soft flex flex-col justify-center transform-gpu will-change-transform border border-gray-100">
          <div className="mb-6">
            <h2 className="text-xl font-display font-bold mb-1 text-navy">Project Health</h2>
            <p className="text-sm font-bold text-gray-400">
              {loading ? 'Calculating...' : `${taskStats.completed} of ${taskStats.total} tasks completed`}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="h-3 flex-1 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-navy rounded-full transition-all duration-1000 ease-out" 
                style={{ width: `${taskStats.total > 0 ? Math.round((taskStats.completed / taskStats.total) * 100) : 0}%` }}
              ></div>
            </div>
            <span className="text-lg font-bold text-navy">
              {taskStats.total > 0 ? Math.round((taskStats.completed / taskStats.total) * 100) : 0}%
            </span>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="md:col-span-3 bg-white rounded-3xl p-8 shadow-soft transform-gpu will-change-transform border border-gray-100 min-h-[300px]">
          <h2 className="text-xl font-display font-bold text-navy mb-6">Recent Audit Log</h2>
          <div className="space-y-2">
            {loading ? (
              [1,2,3].map(i => <div key={i} className="animate-pulse bg-gray-50 h-14 rounded-2xl w-full"></div>)
            ) : auditLogs.length > 0 ? (
              (auditLogs ?? []).map((log: any) => (
                <LogWidget key={log.id} log={log} />
              ))
            ) : (
              <div className="text-sm font-bold text-gray-400 py-4 text-center">No recent activity found in this workspace.</div>
            )}
          </div>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {showWorkspaceModal && (
          <CreateModal 
            type="workspace" 
            onClose={() => setShowWorkspaceModal(false)} 
            onSuccess={(newWorkspace) => {
              setShowWorkspaceModal(false);
              setWorkspace(newWorkspace);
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
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;
