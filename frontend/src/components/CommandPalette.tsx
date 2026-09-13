import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MagnifyingGlassIcon, DocumentTextIcon, RectangleGroupIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { apiFetch } from '../api';

interface Props {
  onClose: () => void;
  onSelectTask: (task: any) => void;
}

// Debounce Utility Hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

const CommandPalette: React.FC<Props> = ({ onClose, onSelectTask }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ tasks: any[], projects: any[] }>({ tasks: [], projects: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    inputRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults({ tasks: [], projects: [] });
      return;
    }

    const fetchSearch = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await apiFetch(`/search?q=${encodeURIComponent(debouncedQuery)}`);
        setResults(data);
      } catch (err: any) {
        setError(err.message || 'Failed to search');
      } finally {
        setLoading(false);
      }
    };
    fetchSearch();
  }, [debouncedQuery]);

  const hasResults = results.tasks.length > 0 || results.projects.length > 0;

  const handleTaskClick = (task: any) => {
    setQuery('');
    setResults({ tasks: [], projects: [] });
    onSelectTask(task);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-navy/10 backdrop-blur-sm transform-gpu will-change-transform"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-2xl bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] overflow-hidden font-sans transform-gpu will-change-transform border border-gray-100"
        >
          <div className="flex items-center px-6 py-4 border-b border-gray-100">
            <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 mr-4" strokeWidth={2.5} />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tasks, projects..."
              className="flex-1 bg-transparent border-none outline-none text-lg font-bold text-navy placeholder-gray-300"
            />
            <span className="text-[10px] uppercase font-bold text-gray-400 bg-gray-50 border border-gray-100 px-2 py-1 rounded-md">ESC</span>
          </div>
          
          {error && (
            <div className="px-6 py-3 flex items-center gap-2 text-red-500 bg-red-50 text-sm font-bold">
              <ExclamationCircleIcon className="w-4 h-4" /> {error}
            </div>
          )}

          <div className="max-h-80 overflow-y-auto p-3">
            {loading && !hasResults ? (
              <div className="py-12 text-center text-sm font-bold text-gray-400 animate-pulse">Searching...</div>
            ) : hasResults ? (
              <>
                {results.projects.length > 0 && (
                  <div className="mb-4">
                    <div className="px-4 text-xs font-extrabold tracking-widest uppercase text-gray-400 mb-2">Projects</div>
                    {(results.projects ?? []).map((proj: any) => (
                      <div key={`p-${proj.id}`} className="flex items-center gap-4 px-4 py-3.5 rounded-2xl hover:bg-gray-50 cursor-pointer text-sm font-bold text-navy transition-colors duration-200 ease-out group">
                        <div className="p-2 rounded-xl bg-white shadow-sm text-purple-400 group-hover:text-purple-500 transition-colors duration-200">
                          <RectangleGroupIcon className="w-5 h-5" strokeWidth={2.5} />
                        </div>
                        <span>{proj.title}</span>
                      </div>
                    ))}
                  </div>
                )}
                {results.tasks.length > 0 && (
                  <div>
                    <div className="px-4 text-xs font-extrabold tracking-widest uppercase text-gray-400 mb-2">Tasks</div>
                    {(results.tasks ?? []).map((task: any) => (
                      <div 
                        key={`t-${task.id}`} 
                        onClick={() => handleTaskClick(task)}
                        className="flex items-center gap-4 px-4 py-3.5 rounded-2xl hover:bg-gray-50 cursor-pointer text-sm font-bold text-navy transition-colors duration-200 ease-out group"
                      >
                        <div className="p-2 rounded-xl bg-white shadow-sm text-blue-400 group-hover:text-blue-500 transition-colors duration-200">
                          <DocumentTextIcon className="w-5 h-5" strokeWidth={2.5} />
                        </div>
                        <span>{task.title}</span>
                        <span className="ml-auto text-[10px] uppercase font-extrabold text-gray-400 bg-white border border-gray-100 px-2 py-0.5 rounded-md">{task.status.replace('_', ' ')}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : query.trim() ? (
              <div className="py-12 text-center text-sm font-bold text-gray-400">No results found for "{query}"</div>
            ) : (
              <div className="py-12 text-center text-sm font-bold text-gray-400">Type something to search</div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CommandPalette;
