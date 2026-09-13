import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { XMarkIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import CustomSelect from './CustomSelect';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { apiFetch } from '../api';

interface Props {
  status: string;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
}

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

// Optimized Variants: Strictly animate opacity and scale to avoid lag.
const modalVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { type: 'spring', damping: 25, stiffness: 300 } },
  exit: { opacity: 0, scale: 0.95 }
};

const CreateTaskModal: React.FC<Props> = ({ status, onClose, onSubmit }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [assigneeId, setAssigneeId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await apiFetch('/users');
        setUsers(res);
        if (res.length > 0) setAssigneeId(res[0].id);
      } catch (err) {
        if (import.meta.env.DEV) console.error("Failed to fetch users");
      }
    };
    fetchUsers();
  }, []);

  const priorityOptions = PRIORITIES.map(p => ({ label: p, value: p }));
  const assigneeOptions = (users ?? []).map(u => ({ label: u.name, value: u.id }));

  const handleClose = () => {
    // Strip HTML tags for dirty check
    const plainDescription = description.replace(/<[^>]*>?/gm, '');
    const isDirty = title.trim() !== '' || plainDescription.trim() !== '';
    if (isDirty) {
      if (window.confirm("You have unsaved changes. Are you sure you want to discard this task?")) {
        onClose();
      }
    } else {
      onClose();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    setLoading(true);
    setError('');
    
    try {
      await onSubmit({ 
        title, 
        description, 
        priority, 
        assigneeId: assigneeId || null 
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        {/* Backdrop animates ONLY opacity. Backdrop-blur is static CSS class. */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={handleClose}
          className="absolute inset-0 bg-navy/20 backdrop-blur-sm transform-gpu will-change-transform"
        />
        <motion.div
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="relative w-full max-w-2xl bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] overflow-visible font-sans transform-gpu will-change-transform border border-gray-100 flex flex-col max-h-[90vh]"
        >
          <div className="flex items-center justify-between px-8 py-5 border-b border-gray-100 bg-gray-50/50 sticky top-0 z-10 backdrop-blur-md">
            <h2 className="text-xl font-bold text-navy font-display">Create Task in {status.replace('_', ' ')}</h2>
            <button onClick={onClose} className="p-2 bg-white border border-gray-200 shadow-sm hover:bg-gray-50 rounded-full text-gray-400 hover:text-navy transition-colors transform-gpu hover:-translate-y-0.5"><XMarkIcon className="w-4 h-4" strokeWidth={2.5} /></button>
          </div>

          <form onSubmit={handleSubmit} className="p-8 overflow-y-auto">
            {error && (
              <div className="mb-6 px-4 py-3 bg-red-50 text-red-500 text-sm font-bold rounded-xl flex items-center gap-2">
                <ExclamationCircleIcon className="w-4 h-4" /> {error}
              </div>
            )}

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-navy mb-2">Task Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Implement authentication flow"
                  required
                  autoFocus
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-navy font-semibold focus:outline-none focus:border-navy focus:ring-1 focus:ring-navy transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-navy mb-2">Description</label>
                <div className="bg-gray-50 border border-gray-200 rounded-xl overflow-hidden transition-all focus-within:border-navy focus-within:ring-1 focus-within:ring-navy">
                  <ReactQuill 
                    theme="snow"
                    value={description}
                    onChange={setDescription}
                    placeholder="Add details, acceptance criteria..."
                    className="border-none [&_.ql-toolbar]:border-none [&_.ql-toolbar]:border-b [&_.ql-toolbar]:border-gray-200 [&_.ql-toolbar]:bg-white [&_.ql-container]:border-none [&_.ql-editor]:min-h-[160px] [&_.ql-editor]:text-navy [&_.ql-editor]:font-semibold"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-navy mb-2">Priority</label>
                  <CustomSelect
                    value={priority}
                    options={priorityOptions}
                    onChange={setPriority}
                  />
                </div>
                
                <div className="flex-1">
                  <label className="block text-sm font-bold text-navy mb-2">Assignee</label>
                  <CustomSelect
                    value={assigneeId}
                    options={assigneeOptions}
                    onChange={setAssigneeId}
                    placeholder="Unassigned"
                  />
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full mt-8 bg-navy text-white font-bold py-3.5 rounded-full hover:bg-navy/90 transition-all shadow-md transform-gpu hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? 'Creating...' : 'Create Task'}
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CreateTaskModal;
