import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { apiFetch } from '../api';
import { 
  RadialBarChart, RadialBar, Legend, Tooltip, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { ClockIcon, ChartBarIcon } from '@heroicons/react/24/outline';

const Progress = () => {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<any[]>([]);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const wRes = await apiFetch('/workspaces');
        if (wRes.length > 0) {
           const pRes = await apiFetch(`/projects/workspace/${wRes[0].id}`);
           if (pRes.length > 0) {
             const tRes = await apiFetch(`/tasks/project/${pRes[0].id}`);
             setTasks(tRes);
           }
        }
      } catch (err) {
        if (import.meta.env.DEV) console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const timePlanned = tasks.reduce((sum, task) => sum + (task.timePlanned || 0), 0) || 100;
  const timeSpent = tasks.reduce((sum, task) => sum + (task.timeSpent || 0), 0) || 45;

  const radialData = [
    {
      name: 'Planned',
      value: timePlanned,
      fill: '#e2e8f0', // slate-200
    },
    {
      name: 'Spent',
      value: timeSpent,
      fill: '#1e1b4b', // navy
    }
  ];

  // Mock past week data
  const waveData = [
    { day: 'Mon', completed: 2 },
    { day: 'Tue', completed: 5 },
    { day: 'Wed', completed: 3 },
    { day: 'Thu', completed: 8 },
    { day: 'Fri', completed: 12 },
    { day: 'Sat', completed: 4 },
    { day: 'Sun', completed: 6 },
  ];

  if (loading) {
    return <div className="p-8 text-center font-bold text-gray-400">Loading progress...</div>;
  }

  return (
    <div className="h-full flex flex-col gap-8">
      <header className="shrink-0">
        <h1 className="font-display text-4xl font-bold mb-2 text-navy tracking-tight">My Progress</h1>
        <p className="text-gray-500 font-semibold text-lg">Track your time and see your achievements.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-8 shadow-soft border border-gray-100 flex flex-col items-center justify-center min-h-[400px]"
        >
          <div className="flex items-center gap-2 mb-6 self-start w-full">
            <ClockIcon className="w-6 h-6 text-navy" />
            <h2 className="text-xl font-bold text-navy">Time Tracking</h2>
          </div>
          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart 
                cx="50%" cy="50%" 
                innerRadius="40%" outerRadius="100%" 
                barSize={32} 
                data={radialData}
                startAngle={90}
                endAngle={-270}
              >
                <RadialBar
                  background
                  dataKey="value"
                  cornerRadius={16}
                />
                <Tooltip cursor={{ fill: 'transparent' }} />
                <Legend iconSize={10} layout="horizontal" verticalAlign="bottom" wrapperStyle={{ fontWeight: 'bold' }} />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl p-8 shadow-soft border border-gray-100 flex flex-col items-center justify-center min-h-[400px]"
        >
          <div className="flex items-center gap-2 mb-6 self-start w-full">
            <ChartBarIcon className="w-6 h-6 text-navy" />
            <h2 className="text-xl font-bold text-navy">Weekly Goals</h2>
          </div>
          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={waveData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1e1b4b" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#1e1b4b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 'bold' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 'bold' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="#1e1b4b" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorCompleted)" 
                  activeDot={{ r: 8, strokeWidth: 0, fill: '#3b82f6' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Progress;
