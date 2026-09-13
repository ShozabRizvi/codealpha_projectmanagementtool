import React, { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'sonner';
import CommandPalette from '../components/CommandPalette';
import TaskModal from '../components/TaskModal';
import Footer from '../components/Footer';
import TesselaLogo from '../components/TesselaLogo';
import { useAuth } from '../context/AuthContext';
import WorkspaceInviteModal from '../components/WorkspaceInviteModal';

const ProfileMenu = ({ user, logout }: { user: any, logout: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="w-10 h-10 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center transform-gpu hover:-translate-y-0.5 transition-transform shadow-md border-2 border-white"
      >
        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full mt-3 right-0 w-64 bg-white rounded-2xl shadow-[0_20px_50px_rgba(8,112,184,0.07)] border border-gray-100 p-4 z-50 transform-gpu will-change-transform"
          >
            <div className="mb-4 px-2">
              <p className="text-sm font-bold text-navy truncate">{user?.name || 'User'}</p>
              <p className="text-xs font-semibold text-gray-400 truncate">{user?.email || 'user@example.com'}</p>
            </div>
            <hr className="border-gray-100 mb-2" />
            <button 
              onClick={() => { setIsOpen(false); logout(); }} 
              className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition-colors"
            >
              Log Out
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

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F8F9] font-sans flex flex-col relative text-navy selection:bg-navy selection:text-white">
      <Toaster position="bottom-right" richColors toastOptions={{ style: { borderRadius: '16px', fontWeight: 'bold' } }} />
      
      {/* Navbar */}
      <div className="fixed top-0 left-0 right-0 z-50 px-6 py-4 pointer-events-none">
        <nav className="max-w-5xl mx-auto bg-white/80 backdrop-blur-xl border border-gray-100/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-full px-6 py-3 flex items-center justify-between pointer-events-auto transform-gpu transition-all duration-300">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3">
              <TesselaLogo />
              <span className="font-display font-bold text-2xl tracking-tight text-navy">Tessela.</span>
            </div>
            <div className="hidden md:flex items-center gap-2">
              <NavLink to="/" className={({isActive}) => `text-sm font-bold transition-all px-4 py-2 rounded-full ${isActive ? 'bg-navy text-white shadow-md' : 'text-gray-500 hover:text-navy hover:bg-gray-50'}`}>Dashboard</NavLink>
              <NavLink to="/board" className={({isActive}) => `text-sm font-bold transition-all px-4 py-2 rounded-full ${isActive ? 'bg-navy text-white shadow-md' : 'text-gray-500 hover:text-navy hover:bg-gray-50'}`}>Board</NavLink>
              <NavLink to="/progress" className={({isActive}) => `text-sm font-bold transition-all px-4 py-2 rounded-full ${isActive ? 'bg-navy text-white shadow-md' : 'text-gray-500 hover:text-navy hover:bg-gray-50'}`}>My Progress</NavLink>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowInviteModal(true)}
              className="px-4 py-2 bg-blue-50 hover:bg-blue-100 border border-blue-200/50 rounded-full text-sm font-bold text-blue-600 transition-all shadow-inner"
            >
              Team Members
            </button>
            <button 
              onClick={() => setCmdOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200/50 rounded-full text-sm font-bold text-gray-400 hover:text-navy transition-all shadow-inner"
            >
              Search... <kbd className="hidden md:inline-block font-sans px-1.5 py-0.5 bg-white rounded border border-gray-200 text-xs shadow-sm">⌘K</kbd>
            </button>
            {user ? (
              <ProfileMenu user={user} logout={logout} />
            ) : (
              <NavLink to="/login" className="bg-slate-900 text-white hover:bg-slate-800 px-6 py-2 rounded-full font-medium transition-colors shadow-md transform-gpu hover:-translate-y-0.5 inline-block text-sm">
                Log In
              </NavLink>
            )}
          </div>
        </nav>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto pt-32 pb-12 px-6 flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="flex-1"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <Footer />

      {/* Command Palette Modal */}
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

      {/* Global Task Modal from Search */}
      <AnimatePresence>
        {globalSelectedTask && (
          <TaskModal 
            task={globalSelectedTask} 
            onClose={() => setGlobalSelectedTask(null)} 
            onDelete={() => setGlobalSelectedTask(null)}
            onImageUploaded={(_id, imageUrl) => {
              setGlobalSelectedTask((prev: any) => prev ? { ...prev, imageUrl } : null);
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
