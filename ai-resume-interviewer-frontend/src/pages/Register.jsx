import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  UserPlus, 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  Rocket, 
  CheckCircle2, 
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card, Button } from '../components/ui';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) {
        setError('Passwords do not match.');
        return;
    }
    if (form.password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
    }
    setLoading(true);
    try {
        await register(form.full_name, form.email, form.password);
        navigate('/dashboard');
    } catch (err) {
        const detail = err.response?.data?.detail;
        if (Array.isArray(detail)) {
            setError(detail[0].msg);
        } else if (typeof detail === 'string') {
            setError(detail);
        } else {
            setError('Registration failed. Please check your details.');
        }
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#05050a] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-5%] right-[-5%] w-[45%] h-[45%] bg-accent/20 blur-[130px] rounded-full animate-pulse" />
        <div className="absolute top-1/2 left-[-10%] w-[35%] h-[35%] bg-accent/10 blur-[120px] rounded-full" />
      </div>

      <div className="w-full max-w-[500px] relative z-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
        <div className="text-center mb-10">
           <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-accent to-accent/60 shadow-[0_20px_50px_rgba(99,102,241,0.3)] mb-6 transform -rotate-3 hover:rotate-0 transition-transform">
              <Rocket className="text-white w-10 h-10" />
           </div>
           <h1 className="text-4xl font-black tracking-tight text-white mb-2">Join the Future</h1>
           <p className="text-muted font-medium text-lg px-8">Ready to transform your career with AI-driven insights?</p>
        </div>

        <Card className="p-10 border-accent/10 bg-[#10101a]/90 backdrop-blur-xl shadow-2xl">
           {error && (
             <div className="mb-8 p-4 bg-danger/10 border border-danger/20 rounded-xl text-danger text-sm font-bold flex items-center gap-3 animate-in slide-in-from-top-4">
                <AlertCircle className="w-5 h-5 shrink-0" />
                {error}
             </div>
           )}

           <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                 <label className="text-xs font-black text-muted uppercase tracking-widest flex items-center gap-2 px-1">
                    <User className="w-3 h-3" /> Full Name
                 </label>
                 <input 
                   type="text" 
                   className="w-full bg-background/50 border border-border rounded-xl px-4 py-4 outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all text-sm font-medium placeholder:text-muted/50" 
                   placeholder="John Mac"
                   value={form.full_name}
                   onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                   required
                 />
              </div>

              <div className="space-y-2">
                 <label className="text-xs font-black text-muted uppercase tracking-widest flex items-center gap-2 px-1">
                    <Mail className="w-3 h-3" /> Email Address
                 </label>
                 <input 
                   type="email" 
                   className="w-full bg-background/50 border border-border rounded-xl px-4 py-4 outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all text-sm font-medium placeholder:text-muted/50" 
                   placeholder="john@example.com"
                   value={form.email}
                   onChange={(e) => setForm({ ...form, email: e.target.value })}
                   required
                 />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-xs font-black text-muted uppercase tracking-widest flex items-center gap-2 px-1">
                      <Lock className="w-3 h-3" /> Password
                   </label>
                   <input 
                     type="password" 
                     className="w-full bg-background/50 border border-border rounded-xl px-4 py-4 outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all text-sm font-medium placeholder:text-muted/50" 
                     placeholder="••••••••"
                     value={form.password}
                     onChange={(e) => setForm({ ...form, password: e.target.value })}
                     required
                   />
                </div>
                <div className="space-y-2">
                   <label className="text-xs font-black text-muted uppercase tracking-widest flex items-center gap-2 px-1">
                      <CheckCircle2 className="w-3 h-3" /> Confirm
                   </label>
                   <input 
                     type="password" 
                     className="w-full bg-background/50 border border-border rounded-xl px-4 py-4 outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all text-sm font-medium placeholder:text-muted/50" 
                     placeholder="••••••••"
                     value={form.confirm}
                     onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                     required
                   />
                </div>
              </div>

              <Button type="submit" className="w-full py-5 text-base font-black shadow-[0_20px_50px_rgba(99,102,241,0.2)]" disabled={loading}>
                 {loading ? (
                   <div className="flex items-center gap-3">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      CREATING ACCOUNT...
                   </div>
                 ) : (
                   <div className="flex items-center gap-2">
                      <UserPlus className="w-5 h-5" />
                      LAUNCH CAREER NOW
                   </div>
                 )}
              </Button>
           </form>

           <div className="mt-10 pt-8 border-t border-border flex flex-col items-center gap-4">
              <p className="text-sm font-bold text-muted">Already have an account?</p>
              <Link to="/login" className="group flex items-center gap-2 text-xs font-black text-accent uppercase tracking-widest hover:text-accent/80 transition-colors">
                 Sign in to dashboard
                 <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
           </div>
        </Card>

        <p className="mt-10 text-center text-[10px] font-bold text-muted/60 uppercase tracking-widest">
           By signing up, you agree to our <span className="text-muted hover:text-accent cursor-pointer transition-colors">Terms of Service</span> and <span className="text-muted hover:text-accent cursor-pointer transition-colors">Privacy Policy</span>.
        </p>
      </div>
    </div>
  );
}
