import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Mail, 
  Lock, 
  ArrowRight, 
  Sparkles, 
  BrainCircuit,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Trophy,
  Zap,
  Target
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Card, Button } from '../components/ui';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });

  const handleResendVerification = async () => {
    setResending(true);
    setError('');
    setSuccess('');
    try {
      const res = await api.post('/auth/resend-verification', { email: form.email });
      setSuccess(res.data.message || 'Verification email sent!');
      setNeedsVerification(false);
      setTimeout(() => navigate('/verify-otp', { state: { email: form.email } }), 1000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to resend verification.');
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setNeedsVerification(false);
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (err.response?.status === 403) {
          setError(detail || 'Email not verified.');
          setNeedsVerification(true);
          setTimeout(() => navigate('/verify-otp', { state: { email: form.email } }), 2000);
      } else if (Array.isArray(detail)) {
          setError(detail[0].msg);
      } else if (typeof detail === 'string') {
          setError(detail);
      } else {
          setError('Authentication failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex overflow-hidden">
      {/* Left Side: Branding & Marketing (Hidden on Mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-slate-50 items-center justify-center p-12 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full">
           <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-accent/5 blur-[120px] rounded-full" />
           <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-accent/5 blur-[120px] rounded-full" />
        </div>
        
        <div className="relative z-10 w-full max-w-lg space-y-12">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-white rounded-2xl shadow-sm border border-slate-100">
               <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center shadow-lg shadow-accent/20">
                  <BrainCircuit className="text-white w-5 h-5" />
               </div>
               <span className="text-sm font-bold tracking-tight text-slate-900">AI Career Platform</span>
            </div>
            <h1 className="text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
              Unlock your <span className="text-accent">dream career</span> with AI guidance.
            </h1>
            <p className="text-slate-500 text-lg font-medium leading-relaxed">
              Join 10,000+ professionals using our AI-powered resume optimizer and interview simulator to land top tech roles.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6">
            {[
              { icon: Zap, label: 'Real-time Analysis', color: 'text-amber-500', bg: 'bg-amber-50' },
              { icon: Target, label: 'Skill Gap Matrix', color: 'text-emerald-500', bg: 'bg-emerald-50' },
              { icon: Trophy, label: 'Mock Interviews', color: 'text-blue-500', bg: 'bg-blue-50' },
              { icon: Sparkles, label: 'ATS Optimization', color: 'text-purple-500', bg: 'bg-purple-50' }
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-white rounded-2xl shadow-sm border border-slate-100 transform hover:scale-105 transition-transform duration-300">
                <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center ${item.color}`}>
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold text-slate-700">{item.label}</span>
              </div>
            ))}
          </div>

          <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/50">
             <img 
               src="/login_illustration_1778212199305.png" 
               alt="Login Illustration" 
               className="w-full h-auto object-cover"
             />
             <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent" />
          </div>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 relative bg-white">
        <div className="w-full max-w-[440px] space-y-10 animate-in slide-up">
          <div className="space-y-3">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Welcome back</h2>
            <p className="text-slate-500 font-medium">Please enter your details to access your dashboard.</p>
          </div>

          {success && (
            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 text-sm font-bold flex items-center gap-3 animate-in">
               <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
               {success}
            </div>
          )}
          {error && (
            <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-700 text-sm font-bold flex flex-col gap-3 animate-in">
               <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
                  {error}
               </div>
               {needsVerification && (
                  <Button 
                    variant="outline" 
                    className="w-full mt-2 text-xs py-2.5 border-rose-200 text-rose-600 hover:bg-rose-100/50 rounded-xl"
                    onClick={handleResendVerification}
                    disabled={resending}
                  >
                    {resending ? 'Resending...' : 'Resend Verification Email'}
                  </Button>
               )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[11px] font-extrabold text-slate-400 uppercase tracking-[0.1em] px-1">Email Address</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-accent transition-colors">
                  <Mail className="w-5 h-5" />
                </div>
                <input 
                  type="email" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-4 outline-none focus:bg-white focus:border-accent focus:ring-4 focus:ring-accent/5 transition-all text-sm font-bold placeholder:text-slate-400 placeholder:font-medium" 
                  placeholder="name@company.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-[11px] font-extrabold text-slate-400 uppercase tracking-[0.1em]">Password</label>
                <button type="button" className="text-[11px] font-extrabold text-accent hover:text-accent-hover transition-colors uppercase tracking-widest">Forgot Password?</button>
              </div>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-accent transition-colors">
                  <Lock className="w-5 h-5" />
                </div>
                <input 
                  type="password" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-4 outline-none focus:bg-white focus:border-accent focus:ring-4 focus:ring-accent/5 transition-all text-sm font-bold placeholder:text-slate-400 placeholder:font-medium" 
                  placeholder="••••••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>
            </div>

            <Button type="submit" className="w-full py-5 rounded-2xl text-sm font-extrabold shadow-xl shadow-accent/20 transition-all hover:-translate-y-0.5 active:translate-y-0" disabled={loading}>
              {loading ? (
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  AUTHENTICATING...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5" />
                  SIGN IN TO PLATFORM
                </div>
              )}
            </Button>
          </form>

          <div className="text-center pt-4">
            <p className="text-sm font-medium text-slate-500">
              Don't have an account? {' '}
              <Link to="/register" className="text-accent font-bold hover:text-accent-hover transition-colors underline underline-offset-4 decoration-2">
                Create one for free
              </Link>
            </p>
          </div>

          <div className="pt-10 flex flex-col items-center gap-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-full text-[10px] font-extrabold text-slate-400 uppercase tracking-widest border border-slate-100">
               <Sparkles className="w-3 h-3 text-amber-500" /> Powered by Azure OpenAI GPT-4
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
