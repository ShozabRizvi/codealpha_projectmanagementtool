import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); // Clear previous errors
    
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const body = isRegister ? { email, password, name } : { email, password };
      
      const data = await apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      
      login(data.token, data.user);
      navigate('/');
    } catch (err: any) {
      // Gracefully capture the rejected promise from the interceptor
      setError(err.message || 'Invalid email or password');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F8F9] font-sans px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white p-10 rounded-3xl shadow-[0_20px_50px_rgba(8,112,184,0.07)] w-full max-w-md border border-gray-100"
      >
        <div className="text-center mb-8">
          <h1 className="font-display font-bold text-3xl text-navy mb-2 tracking-tight">tessela.</h1>
          <p className="text-gray-500 font-semibold">{isRegister ? 'Create an account' : 'Welcome back'}</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          {isRegister && (
            <div>
              <label className="block text-sm font-bold text-navy mb-2">Full Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-navy font-semibold focus:outline-none focus:ring-2 focus:ring-navy/20 transition-all" />
            </div>
          )}
          <div>
            <label className="block text-sm font-bold text-navy mb-2">Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-navy font-semibold focus:outline-none focus:ring-2 focus:ring-navy/20 transition-all" />
          </div>
          <div>
            <label className="block text-sm font-bold text-navy mb-2">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-navy font-semibold focus:outline-none focus:ring-2 focus:ring-navy/20 transition-all" />
          </div>
          
          {/* Graceful Error Display exactly above the submit button */}
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} 
              className="text-red-500 text-sm font-bold text-center mt-2"
            >
              {error}
            </motion.div>
          )}

          <button type="submit" className="w-full bg-navy text-white font-bold py-3.5 rounded-full hover:bg-navy/90 transition-all shadow-md mt-4 transform-gpu hover:-translate-y-0.5">
            {isRegister ? 'Sign Up' : 'Sign In'}
          </button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-400 font-bold">Or continue with</span>
          </div>
        </div>

        <button 
          type="button" 
          onClick={() => window.location.href = 'http://localhost:5000/api/auth/github'} 
          className="w-full bg-slate-900 text-white font-bold py-3.5 rounded-full hover:bg-slate-800 transition-all shadow-md flex items-center justify-center gap-2 transform-gpu hover:-translate-y-0.5"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current"><path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.379.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.416 22 12c0-5.523-4.477-10-10-10z"></path></svg>
          Continue with GitHub
        </button>
        
        <div className="mt-6 text-center">
          <button onClick={() => setIsRegister(!isRegister)} className="text-sm font-bold text-gray-400 hover:text-navy transition-colors">
            {isRegister ? 'Already have an account? Log in' : "Don't have an account? Sign up"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
