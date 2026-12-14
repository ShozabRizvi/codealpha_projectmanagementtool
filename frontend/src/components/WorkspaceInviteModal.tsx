import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, EnvelopeIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';
import { toast } from 'sonner';
import { apiFetch } from '../api';

interface Props { onClose: () => void; }

const WorkspaceInviteModal: React.FC<Props> = ({ onClose }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const result = await apiFetch('/workspaces/invite', { method: 'POST', body: JSON.stringify({ email }) });
      toast.success(result?.demo ? 'Invitation noted in this browser. No email was sent.' : 'Invitation sent to ' + email);
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Failed to send invite');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-navy/20 backdrop-blur-sm" />
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-md bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-8">
          <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 hover:text-navy transition-colors"><XMarkIcon className="w-5 h-5" strokeWidth={2.5} /></button>
          <h2 className="text-2xl font-bold text-navy mb-2 font-display">Invite Members</h2>
          <p className="text-gray-500 font-semibold mb-6 text-sm">Send an invitation to collaborate.</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-navy mb-2">Email Address</label>
              <div className="relative">
                <EnvelopeIcon className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="colleague@example.com" className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-navy focus:outline-none focus:border-navy focus:ring-1 focus:ring-navy transition-all" />
              </div>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-navy hover:bg-navy/90 text-white font-bold py-3.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 transform-gpu active:scale-95 disabled:opacity-50">
              {loading ? 'Sending...' : <><PaperAirplaneIcon className="w-5 h-5" /> Send Invitation</>}
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default WorkspaceInviteModal;
