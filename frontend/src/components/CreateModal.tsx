import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { XMarkIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { apiFetch } from '../api';
import { toast } from 'sonner';

interface Props {
  type: 'workspace' | 'project';
  workspaceId?: string;
  onClose: () => void;
  onSuccess: (data: any) => void;
}

const CreateModal = ({ type, workspaceId, onClose, onSuccess }: Props) => {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    setError('');
    try {
      const endpoint = type === 'workspace' ? '/workspaces' : `/projects/workspace/${workspaceId}`;
      const data = await apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify({ name })
      });
      toast.success(`${type === 'workspace' ? 'Workspace' : 'Project'} created successfully`);
      onSuccess(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-navy/20 backdrop-blur-sm transform-gpu will-change-transform"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative w-full max-w-md bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] overflow-hidden font-sans transform-gpu will-change-transform border border-gray-100 p-6 flex flex-col"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-display font-bold text-navy mb-6">
            Create {type === 'workspace' ? 'Workspace' : 'Project'}
          </h2>
          <button onClick={onClose} className="p-2 bg-gray-50 hover:bg-gray-100 rounded-full text-gray-400 hover:text-navy transition-colors">
            <XMarkIcon className="w-5 h-5" strokeWidth={2.5} />
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-500 text-sm font-semibold flex items-center gap-2 border border-red-100 shadow-sm">
            <ExclamationCircleIcon className="w-5 h-5" strokeWidth={2.5} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-bold text-navy mb-2">Name</label>
            <input
              type="text"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm font-semibold text-navy placeholder-gray-400 focus:outline-none focus:border-navy focus:ring-1 focus:ring-navy transition-all shadow-sm"
              placeholder={`Enter ${type} name...`}
            />
          </div>
          
          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl font-bold text-sm text-gray-500 hover:text-navy hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="bg-navy hover:bg-navy/90 text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-colors shadow-md transform-gpu active:scale-95 disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateModal;
