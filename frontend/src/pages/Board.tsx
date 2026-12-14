import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { PanInfo } from 'framer-motion';
import { EllipsisHorizontalIcon, PlusIcon } from '@heroicons/react/24/outline';
import { toast } from 'sonner';
import { apiFetch } from '../api';
import TaskModal from '../components/TaskModal';
import CreateTaskModal from '../components/CreateTaskModal';
import { useAuth } from '../context/AuthContext';

type Column = { id: string; title: string; color: string; };
interface Task {
  id: string;
  title: string;
  description?: string | null;
  status: string;
  priority?: string;
  assigneeId?: string | null;
  imageUrl?: string | null;
  createdAt?: string;
}

const COLUMNS: Column[] = [
  { id: 'TODO', title: 'To-Do', color: 'bg-gray-300' },
  { id: 'IN_PROGRESS', title: 'In Progress', color: 'bg-blue-500' },
  { id: 'REVIEW', title: 'Review', color: 'bg-purple-500' },
  { id: 'COMPLETED', title: 'Completed', color: 'bg-green-500' },
];

const isStale = (createdAt?: string, status?: string) => {
  if (status === 'COMPLETED' || !createdAt) return false;
  const threeDaysAgo = new Date();
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
  return new Date(createdAt) < threeDaysAgo;
};

const TaskCard = React.memo(({ task, onDragEnd, onClick }: { task: Task, onDragEnd: (e: any, info: PanInfo, task: Task) => void, onClick: (t: Task) => void }) => {
  const stale = isStale(task.createdAt, task.status);
  const completed = task.status === 'COMPLETED';

  return (
    <motion.div
      layout
      layoutId={task.id}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      drag
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.8}
      whileDrag={{ scale: 1.05, zIndex: 50 }}
      onDragEnd={(e, info) => onDragEnd(e, info, task)}
      onClick={() => onClick(task)}
      className={`bg-white p-4 rounded-2xl cursor-grab active:cursor-grabbing transition-shadow duration-200 ease-out transform-gpu will-change-transform relative z-10 ${stale ? 'border-2 border-amber-200 shadow-[0_0_15px_rgba(251,191,36,0.3)] animate-pulse hover:animate-none' : 'border border-slate-200/80 shadow-sm hover:border-slate-300 hover:shadow-soft'}`}
    >
      <div className="flex flex-wrap gap-2 mb-3">
        <span className="text-[10px] uppercase font-extrabold tracking-widest px-2.5 py-1 rounded-md bg-gray-50 text-gray-500">
          {task.priority || 'MEDIUM'}
        </span>
      </div>
      <h4 className={`text-sm font-extrabold text-navy leading-snug transition-all duration-300 ${completed ? 'line-through opacity-50' : ''}`}>
        {task.title}
      </h4>
      <div className="mt-5 flex items-center justify-between">
        <div className="flex -space-x-2">
          {task.imageUrl ? (
            <img src={`http://localhost:5000${task.imageUrl}`} alt="Task Thumbnail" className="w-8 h-8 rounded-full border-[3px] border-white shadow-sm pointer-events-none object-cover" />
          ) : (
            <img src={`https://picsum.photos/seed/${task.id}/400/400`} alt="Avatar" className="w-8 h-8 rounded-full border-[3px] border-white shadow-sm pointer-events-none" />
          )}
        </div>
        <button className="text-gray-400 hover:text-navy transition-colors duration-200 ease-out">
          <EllipsisHorizontalIcon className="w-5 h-5" strokeWidth={2.5} />
        </button>
      </div>
    </motion.div>
  );
});

const Board = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  
  const [projectId, setProjectId] = useState<string | null>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [createColumnId, setCreateColumnId] = useState<string | null>(null);
  
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const wRes = await apiFetch('/workspaces');
        if (wRes.length > 0) {
           const fullWorkspace = await apiFetch(`/workspaces/${wRes[0].id}`);
           setMembers(fullWorkspace.members || []);
           
           const pRes = await apiFetch(`/projects/workspace/${wRes[0].id}`);
           if (pRes.length > 0) {
             setProjectId(pRes[0].id);
             const tRes = await apiFetch(`/tasks/project/${pRes[0].id}`);
             setTasks(tRes);
           }
        }
      } catch (e) {
        if (import.meta.env.DEV) console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const exportToCSV = () => {
    const headers = ['Title', 'Status', 'Priority', 'Assignee'];
    const csvContent = (tasks ?? []).map(t => {
      const assigneeName = members.find(m => m.id === t.assigneeId)?.name || 'Unassigned';
      return `"${t.title.replace(/"/g, '""')}","${t.status}","${t.priority || 'MEDIUM'}","${assigneeName}"`;
    });
    csvContent.unshift(headers.join(','));
    const csvString = csvContent.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'tessela-board.csv';
    link.click();
    toast.success('Board exported to CSV successfully!');
  };

  const handleDragEnd = React.useCallback(async (_event: any, info: PanInfo, task: Task) => {
    const dropTarget = document.elementFromPoint(info.point.x, info.point.y);
    const columnDiv = dropTarget?.closest('[data-column-id]');
    
    if (columnDiv) {
      const newStatus = columnDiv.getAttribute('data-column-id');
      if (newStatus && newStatus !== task.status) {
        setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
        
        try {
          await apiFetch(`/tasks/${task.id}`, {
            method: 'PUT',
            body: JSON.stringify({ status: newStatus })
          });
          toast.success(`Task moved to ${COLUMNS.find(c => c.id === newStatus)?.title}`);
        } catch (err: any) {
          setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: task.status } : t));
          toast.error(err.message || 'Failed to update task status');
        }
      }
    }
  }, []);

  const handleCreateTask = async (data: any) => {
    if (!projectId || !createColumnId) return;
    
    try {
      const savedTask = await apiFetch(`/tasks/project/${projectId}`, {
        method: 'POST',
        body: JSON.stringify({
          title: data.title,
          description: data.description,
          status: createColumnId,
          priority: data.priority,
          assigneeId: data.assigneeId
        })
      });
      
      setTasks(prev => [...prev, savedTask]);
      toast.success('Task created successfully!');
    } catch (e: any) {
      toast.error(e.message || "Failed to create task");
      throw e;
    }
  };

  const filteredTasks = tasks.filter(t => {
    if (filter === 'MY TASKS') return t.assigneeId === user?.id;
    if (filter === 'CRITICAL') return t.priority === 'CRITICAL';
    return true;
  });

  const completedTasksCount = tasks.filter(t => t.status === 'COMPLETED').length;
  const velocityPercentage = tasks.length > 0 ? Math.round((completedTasksCount / tasks.length) * 100) : 0;

  return (
    <div className="h-full flex flex-col">
      <header className="mb-7 flex flex-col md:flex-row md:justify-between items-start md:items-center shrink-0 gap-4">
        <div className="w-full">
          <h1 className="page-title mb-2">Active Board</h1>
          
          <div className="flex flex-wrap items-center gap-4 mt-2">
            <div className="flex flex-wrap items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
              {['ALL', 'MY TASKS', 'CRITICAL'].map(f => (
                <button 
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-all duration-200 whitespace-nowrap ${filter === f ? 'bg-[#526cf5] text-white shadow-sm' : 'text-gray-400 hover:text-navy hover:bg-gray-50'}`}
                >
                  {f}
                </button>
              ))}
            </div>
            <button onClick={exportToCSV} className="bg-white text-navy border border-gray-200 px-4 py-1.5 rounded-full text-xs font-bold shadow-sm hover:bg-gray-50 transition-colors transform-gpu hover:-translate-y-0.5 ml-2 md:ml-0 whitespace-nowrap">
              Export CSV
            </button>
          </div>

          {/* Dynamic Velocity Bar */}
          <div className="mt-6 w-full md:max-w-md">
             <div className="flex justify-between text-xs font-bold text-gray-400 mb-2">
               <span>Weekly Goals</span>
               <span>{velocityPercentage}% Completed</span>
             </div>
             <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: `${velocityPercentage}%` }}
                 transition={{ duration: 0.5, ease: "easeOut" }}
                 className="h-full bg-slate-900 rounded-full"
               />
             </div>
          </div>
        </div>
        
        <button 
          onClick={() => setCreateColumnId('TODO')}
          className="bg-white hover:bg-gray-50 text-navy px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-200 ease-out shadow-sm border border-gray-200 flex items-center gap-2 transform-gpu hover:-translate-y-0.5 whitespace-nowrap mt-4 md:mt-0"
        >
          <PlusIcon className="w-5 h-5" strokeWidth={2.5} /> New Task
        </button>
      </header>

      <div className="flex-1 overflow-x-auto overflow-y-hidden pb-4 snap-x snap-mandatory flex flex-nowrap">
        <div className="flex gap-6 h-full items-start min-w-max md:min-w-0">
          {COLUMNS.map((col) => {
            const columnTasks = filteredTasks.filter(t => t.status === col.id);
            return (
              <motion.div 
                layout 
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                key={col.id} 
                data-column-id={col.id} 
                className="w-[82vw] md:w-[320px] min-w-[290px] snap-center shrink-0 flex flex-col max-h-full bg-[#f8faff] rounded-2xl shadow-sm p-4 border border-slate-200 min-h-[500px]"
              >
                <div className="flex items-center justify-between mb-5 px-1 shrink-0 pointer-events-none">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${col.color} shadow-sm`}></div>
                    <h3 className="font-bold text-navy">{col.title}</h3>
                    <span className="bg-white border border-slate-200 text-[10px] px-2.5 py-1 rounded-lg text-slate-500 font-extrabold">
                      {columnTasks.length}
                    </span>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto space-y-4 px-1 pb-2">
                  {loading ? (
                    [1, 2].map(i => <div key={i} className="animate-pulse bg-gray-50 border border-gray-100 h-32 rounded-3xl w-full"></div>)
                  ) : (
                    <>
                      {columnTasks.length === 0 ? (
                        <div className="py-6 text-center text-sm font-bold text-gray-400">No tasks found</div>
                      ) : (
                        (columnTasks ?? []).map((task: any) => (
                          <TaskCard key={task.id} task={task} onDragEnd={handleDragEnd} onClick={setSelectedTask} />
                        ))
                      )}
                      <button
                        onClick={() => setCreateColumnId(col.id)}
                        className="w-full mt-2 text-sm font-bold text-slate-400 hover:text-[#526cf5] hover:bg-white rounded-xl py-3 transition-colors duration-200 flex items-center justify-center gap-2 transform-gpu hover:-translate-y-0.5"
                      >
                        <PlusIcon className="w-4 h-4" strokeWidth={2.5} /> Add Task
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
      <AnimatePresence>
        {selectedTask && (
          <TaskModal 
            task={selectedTask} 
            onClose={() => setSelectedTask(null)} 
            onDelete={(id) => setTasks(prev => prev.filter(t => t.id !== id))}
            onImageUploaded={(id, imageUrl) => {
              setTasks(prev => prev.map(t => t.id === id ? { ...t, imageUrl } : t));
              setSelectedTask(prev => prev ? { ...prev, imageUrl } : null);
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {createColumnId && (
          <CreateTaskModal
            status={createColumnId}
            onClose={() => setCreateColumnId(null)}
            onSubmit={handleCreateTask}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
export default Board;
