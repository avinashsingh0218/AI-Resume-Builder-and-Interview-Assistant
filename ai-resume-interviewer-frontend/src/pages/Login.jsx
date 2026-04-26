import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Mail, 
  Lock, 
  ArrowRight, 
  Sparkles, 
  BrainCircuit,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card, Button } from '../components/ui';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (Array.isArray(detail)) {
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
    <div className="min-h-screen bg-[#05050a] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/10 blur-[120px] rounded-full" />
      </div>

      <div className="w-full max-w-[440px] relative z-10 animate-in fade-in zoom-in duration-700">
        <div className="text-center mb-10">
           <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-accent shadow-[0_20px_50px_rgba(99,102,241,0.3)] mb-6 transform hover:rotate-6 transition-transform">
              <BrainCircuit className="text-white w-10 h-10" />
           </div>
           <h1 className="text-4xl font-black tracking-tight text-white mb-2">Welcome Back</h1>
           <p className="text-muted font-medium text-lg">Continue your AI-powered career journey.</p>
        </div>

        <Card className="p-8 border-accent/10 bg-[#10101a]/80 backdrop-blur-xl shadow-2xl">
           {error && (
             <div className="mb-8 p-4 bg-danger/10 border border-danger/20 rounded-xl text-danger text-sm font-bold flex items-center gap-3 animate-in slide-in-from-top-4">
                <AlertCircle className="w-5 h-5 shrink-0" />
                {error}
             </div>
           )}

           <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                 <label className="text-xs font-black text-muted uppercase tracking-widest flex items-center gap-2 px-1">
                    <Mail className="w-3 h-3" /> Email Address
                 </label>
                 <div className="relative group">
                    <input 
                      type="email" 
                      className="w-full bg-background/50 border border-border rounded-xl px-4 py-4 outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all text-sm font-medium placeholder:text-muted/50" 
                      placeholder="alex@example.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                 </div>
              </div>

              <div className="space-y-2">
                 <div className="flex justify-between items-center px-1">
                    <label className="text-xs font-black text-muted uppercase tracking-widest flex items-center gap-2">
                       <Lock className="w-3 h-3" /> Password
                    </label>
                    <button type="button" className="text-[10px] font-black text-accent hover:text-accent/80 transition-colors uppercase tracking-widest">Forgot?</button>
                 </div>
                 <div className="relative group">
                    <input 
                      type="password" 
                      className="w-full bg-background/50 border border-border rounded-xl px-4 py-4 outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all text-sm font-medium placeholder:text-muted/50" 
                      placeholder="••••••••"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      required
                    />
                 </div>
              </div>

              <Button type="submit" className="w-full py-5 text-base font-black shadow-[0_20px_50px_rgba(99,102,241,0.2)]" disabled={loading}>
                 {loading ? (
                   <div className="flex items-center gap-3">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      AUTHENTICATING...
                   </div>
                 ) : (
                   <div className="flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5" />
                      SIGN IN TO DASHBOARD
                   </div>
                 )}
              </Button>
           </form>

           <div className="mt-10 pt-8 border-t border-border flex flex-col items-center gap-4">
              <p className="text-sm font-bold text-muted">New to AI Interviewer?</p>
              <Link to="/register" className="group flex items-center gap-2 text-xs font-black text-accent uppercase tracking-widest hover:text-accent/80 transition-colors">
                 Create elite account
                 <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
           </div>
        </Card>

        <div className="mt-12 text-center">
           <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent/5 rounded-full text-[10px] font-black text-accent uppercase tracking-widest border border-accent/10">
              <Sparkles className="w-3 h-3" /> Powered by Azure OpenAI GPT-4
           </div>
        </div>
      </div>
    </div>
  );
}
