import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, PaperAirplaneIcon, ClockIcon, TrashIcon, ArrowUpTrayIcon, PaperClipIcon } from '@heroicons/react/24/outline';
import { toast } from 'sonner';
import { apiFetch, isShowcaseMode } from '../api';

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

interface Comment {
  id: string;
  text: string;
  createdAt: string;
  author: { name: string; email: string };
  imageUrl?: string | null;
}

interface Props {
  task: Task;
  onClose: () => void;
  onDelete?: (taskId: string) => void;
  onImageUploaded?: (taskId: string, imageUrl: string) => void;
}

const TaskModal: React.FC<Props> = ({ task, onClose, onDelete, onImageUploaded }) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const data = await apiFetch(`/comments/${task.id}`);
        setComments(data);
      } catch (err: any) {
        toast.error(err.message || 'Failed to load comments');
      } finally {
        setLoading(false);
      }
    };
    fetchComments();
  }, [task.id]);

  const handleDeleteTask = async () => {
    if (!window.confirm("Are you sure you want to delete this task? This action cannot be undone.")) return;
    
    setIsDeleting(true);
    try {
      await apiFetch(`/tasks/${task.id}`, { method: 'DELETE' });
      toast.success('Task deleted!');
      if (onDelete) {
        onDelete(task.id);
      }
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete task');
      setIsDeleting(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('image', file);
    
    setIsUploading(true);
    try {
      const updatedTask = await apiFetch(`/tasks/${task.id}/upload`, {
        method: 'POST',
        body: formData,
      });
      toast.success('Image attached successfully!');
      if (onImageUploaded) {
        onImageUploaded(task.id, updatedTask.imageUrl);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  const [commentImage, setCommentImage] = useState<File | null>(null);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() && !commentImage) return;

    const originalComments = [...comments];
    const optimisticComment = {
      id: `temp-${Date.now()}`,
      text: newComment,
      createdAt: new Date().toISOString(),
      author: { name: 'You', email: '' },
      imageUrl: commentImage ? URL.createObjectURL(commentImage) : undefined
    };

    setComments([...comments, optimisticComment]);
    setNewComment('');
    setCommentImage(null);

    try {
      const formData = new FormData();
      formData.append('taskId', task.id);
      formData.append('text', optimisticComment.text);
      if (commentImage) {
        formData.append('image', commentImage);
      }

      const savedComment = await apiFetch('/comments', {
        method: 'POST',
        body: formData
      });
      setComments([...originalComments, savedComment]);
    } catch (err: any) {
      setComments(originalComments);
      toast.error(err.message || 'Failed to post comment');
    }
  };

  const priorityColors: Record<string, string> = {
    LOW: 'bg-green-50 text-green-600',
    MEDIUM: 'bg-blue-50 text-blue-600',
    HIGH: 'bg-orange-50 text-orange-600',
    CRITICAL: 'bg-red-50 text-red-600'
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-auto">
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-navy/20 backdrop-blur-sm transform-gpu will-change-transform"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-2xl bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] overflow-y-auto font-sans transform-gpu will-change-transform border border-gray-100 flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-start justify-between px-8 py-6 border-b border-gray-100">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className={`text-[10px] uppercase font-extrabold tracking-widest px-2.5 py-1 rounded-md ${priorityColors[task.priority || "MEDIUM"] || priorityColors.MEDIUM}`}>
                  {task.priority || 'MEDIUM'}
                </span>
                <span className="text-[10px] uppercase font-extrabold tracking-widest px-2.5 py-1 rounded-md bg-gray-50 text-gray-500 border border-gray-100">
                  {task.status.replace('_', ' ')}
                </span>
              </div>
              <h2 className="text-2xl font-display font-bold text-navy leading-tight">{task.title}</h2>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleDeleteTask} disabled={isDeleting} className="p-2 bg-red-50 hover:bg-red-100 rounded-full text-red-400 hover:text-red-600 transition-colors disabled:opacity-50">
                <TrashIcon className="w-5 h-5" strokeWidth={2.5} />
              </button>
              <button onClick={onClose} className="p-2 bg-gray-50 hover:bg-gray-100 rounded-full text-gray-400 hover:text-navy transition-colors">
                <XMarkIcon className="w-5 h-5" strokeWidth={2.5} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-8 bg-gray-50/50">
            {/* Description */}
            <div className="mb-8">
              <h3 className="text-sm font-bold text-navy mb-3">Description</h3>
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm text-sm font-medium text-gray-600 leading-relaxed">
                {task.description ? (
                  <div 
                    dangerouslySetInnerHTML={{ __html: task.description }} 
                    className="[&>p]:mb-2 last:[&>p]:mb-0 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5 [&_a]:text-blue-500 hover:[&_a]:underline" 
                  />
                ) : (
                  <span className="text-gray-400 italic">No description provided.</span>
                )}
              </div>
            </div>

            {!isShowcaseMode ? (
              {/* Attachments (Image Upload) */}
              <div className="mb-8">
                <h3 className="text-sm font-bold text-navy mb-3">Attachments</h3>
                {task.imageUrl && (
                  <div className="mb-4 h-48 rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
                     <img src={`http://localhost:5000${task.imageUrl}`} className="w-full h-full object-cover" alt="Task attachment" />
                  </div>
                )}
                
                <div 
                  className="bg-white p-6 rounded-2xl border-2 border-dashed border-gray-200 text-center hover:bg-gray-50 transition-colors cursor-pointer group"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    ref={fileInputRef} 
                    onChange={handleImageUpload} 
                  />
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <ArrowUpTrayIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-navy">{isUploading ? 'Uploading...' : 'Attach Image'}</p>
                      <p className="text-xs font-medium text-gray-400 mt-1">PNG, JPG or GIF up to 5MB</p>
                    </div>
                  </div>
                </div>
              </div>
              ) : (
              <div className="mb-8 rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-4">
                <h3 className="text-sm font-extrabold text-navy">Attachments</h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">File uploads are available in the local full-stack version. They are disabled in this static browser showcase.</p>
              </div>
            )}
            {/* Comments */}
            <div>
              <h3 className="text-sm font-bold text-navy mb-4">Comments</h3>
              <div className="space-y-4 mb-6">
                {loading ? (
                  <div className="animate-pulse bg-white border border-gray-100 h-20 rounded-2xl w-full"></div>
                ) : comments.length > 0 ? (
                  (comments ?? []).map((comment) => (
                    <div key={comment.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm shrink-0">
                        {comment.author.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-navy text-sm">{comment.author.name}</span>
                          <span className="text-xs font-bold text-gray-400 flex items-center gap-1"><ClockIcon className="w-3 h-3" /> {new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(Math.round((new Date(comment.createdAt).getTime() - Date.now()) / 60000), 'minute')}</span>
                        </div>
                        <p className="text-sm font-medium text-gray-600 whitespace-pre-wrap">{comment.text}</p>
                        {comment.imageUrl && (
                          <div className="mt-3 max-w-sm rounded-xl overflow-hidden border border-gray-100 shadow-sm">
                            <img src={comment.imageUrl.startsWith('blob:') ? comment.imageUrl : `http://localhost:5000${comment.imageUrl}`} alt="Comment Attachment" className="w-full h-auto object-cover" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-sm font-bold text-gray-400 py-6 bg-white rounded-2xl border border-gray-100 border-dashed">
                    No comments yet. Start the conversation!
                  </div>
                )}
              </div>

              {/* Add Comment */}
              <form onSubmit={handlePostComment} className="flex gap-3">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    className="w-full bg-white border border-gray-200 rounded-full pl-5 pr-12 py-3 text-sm font-semibold text-navy placeholder-gray-400 focus:outline-none focus:border-navy focus:ring-1 focus:ring-navy transition-all shadow-sm"
                  />
                  {!isShowcaseMode && (
                    <label className="absolute right-2 top-2 p-1.5 text-gray-400 hover:text-navy cursor-pointer transition-colors bg-white rounded-full">
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files && setCommentImage(e.target.files[0])} />
                      <PaperClipIcon className="w-5 h-5" strokeWidth={2.5} />
                    </label>
                  )}
                  {commentImage && (
                    <div className="absolute -top-10 right-4 bg-white px-3 py-1 rounded-full text-xs font-bold text-navy shadow-md border border-gray-200 flex items-center gap-2">
                      <span className="truncate max-w-[100px]">{commentImage.name}</span>
                      <button type="button" onClick={() => setCommentImage(null)} className="text-gray-400 hover:text-red-500"><XMarkIcon className="w-3 h-3" /></button>
                    </div>
                  )}
                </div>
                <button type="submit" disabled={!newComment.trim() && !commentImage} className="bg-navy hover:bg-navy/90 text-white p-3 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md transform-gpu active:scale-95 flex items-center justify-center shrink-0">
                  <PaperAirplaneIcon className="w-5 h-5" strokeWidth={2.5} />
                </button>
              </form>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default TaskModal;
