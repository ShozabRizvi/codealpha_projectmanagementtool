import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch, isShowcaseMode } from '../api';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import TesselaLogo from '../components/TesselaLogo';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const startShowcase = () => {
    login('tessela-local-showcase-session', {
      id: 'tessela-showcase-user',
      name: 'Demo Visitor',
      email: 'visitor@tessela.demo',
      role: 'MANAGER',
    });
    navigate('/');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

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
      setError(err.message || 'Invalid email or password');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb] px-4 py-8 font-sans flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-panel lg:grid-cols-[1.05fr_0.95fr]"
      >
        <div className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-[#18263b] p-12 text-white lg:flex">
          <div className="absolute -right-24 -top-20 h-80 w-80 rounded-full bg-[#526cf5]/35 blur-3xl" />
          <div className="absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-[#21a6a0]/25 blur-3xl" />
          <div className="relative flex items-center gap-3">
            <div className="rounded-xl bg-white/10 p-2.5 ring-1 ring-white/15"><TesselaLogo className="h-8 w-8" /></div>
            <span className="font-display text-2xl font-extrabold tracking-tight">Tessela</span>
          </div>
          <div className="relative max-w-md">
            <p className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.22em] text-blue-200">A clearer way to work</p>
            <h1 className="font-display text-5xl font-extrabold leading-[1.08] tracking-tight">Bring your team's work into focus.</h1>
            <p className="mt-6 text-base leading-7 text-slate-300">Plan projects, organize tasks and understand progress from one calm, connected workspace.</p>
            <div className="mt-9 flex items-center gap-3 text-sm font-semibold text-slate-200">
              <span className="flex -space-x-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#18263b] bg-[#a7b8ff] text-xs font-extrabold text-[#18263b]">O</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#18263b] bg-[#a5ded5] text-xs font-extrabold text-[#18263b]">N</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#18263b] bg-[#f4c99e] text-xs font-extrabold text-[#18263b]">D</span>
              </span>
              Built for focused collaboration
            </div>
          </div>
          <div className="relative text-xs text-slate-400">Tessela workspace · Project management made clearer</div>
        </div>

        <div className="flex min-h-[560px] flex-col justify-center px-7 py-10 sm:px-12 lg:px-14">
          <div className="mb-9 flex items-center gap-3 lg:hidden">
            <TesselaLogo className="h-9 w-9" />
            <span className="font-display text-2xl font-extrabold text-navy">Tessela</span>
          </div>

          {isShowcaseMode ? (
            <>
              <p className="page-eyebrow mb-3">Public project preview</p>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">Explore the workspace.</h2>
              <p className="mt-4 max-w-md text-sm leading-6 text-slate-500">Enter the interactive Tessela demo with a temporary visitor session. The sample projects and tasks stay in this browser only.</p>
              <div className="my-8 rounded-2xl border border-[#dfe5ff] bg-[#f4f6ff] p-4 text-sm leading-6 text-slate-600">
                <strong className="text-navy">Demo mode</strong>
                <p className="mt-1">No email, password or real account is required. Changes you make are saved locally in this browser and are not sent to a server.</p>
              </div>
              <button type="button" onClick={startShowcase} className="btn-primary w-full py-3.5">
                Enter demo workspace <span aria-hidden="true">→</span>
              </button>
              <p className="mt-6 text-center text-xs text-slate-400">Tessela · Full Stack Development showcase</p>
            </>
          ) : (
            <>
              <p className="page-eyebrow mb-3">{isRegister ? 'Create your workspace' : 'Welcome back'}</p>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">{isRegister ? 'Create an account.' : 'Sign in to Tessela.'}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">{isRegister ? 'Start organizing projects with your team.' : 'Continue where your team left off.'}</p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                {isRegister && (
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">Full name</label>
                    <input type="text" value={name} onChange={event => setName(event.target.value)} required autoComplete="name" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-navy transition focus:border-accent focus:bg-white focus:outline-none focus:ring-4 focus:ring-accent/10" />
                  </div>
                )}
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">Email address</label>
                  <input type="email" value={email} onChange={event => setEmail(event.target.value)} required autoComplete="email" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-navy transition focus:border-accent focus:bg-white focus:outline-none focus:ring-4 focus:ring-accent/10" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">Password</label>
                  <input type="password" value={password} onChange={event => setPassword(event.target.value)} required autoComplete={isRegister ? 'new-password' : 'current-password'} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-navy transition focus:border-accent focus:bg-white focus:outline-none focus:ring-4 focus:ring-accent/10" />
                </div>
                {error && <p role="alert" className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm font-semibold text-red-600">{error}</p>}
                <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3.5 disabled:opacity-60">
                  {isSubmitting ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'}
                </button>
              </form>

              <button onClick={() => setIsRegister(!isRegister)} className="mt-7 text-center text-sm font-semibold text-slate-500 transition hover:text-accent">
                {isRegister ? 'Already have an account? Sign in' : "New to Tessela? Create an account"}
              </button>
              <p className="mt-10 text-xs leading-5 text-slate-400">By continuing, you agree to use Tessela as a project-management demonstration application.</p>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
