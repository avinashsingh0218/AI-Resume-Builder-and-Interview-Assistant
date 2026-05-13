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
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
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
        navigate('/verify-otp', { state: { email: form.email } });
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
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-5%] right-[-5%] w-[45%] h-[45%] bg-accent/5 blur-[130px] rounded-full animate-pulse" />
        <div className="absolute top-1/2 left-[-10%] w-[35%] h-[35%] bg-accent/5 blur-[120px] rounded-full" />
      </div>

      <div className="w-full max-w-[500px] relative z-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
        <div className="text-center mb-8">
           <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white shadow-xl shadow-accent/10 mb-6 transform -rotate-3 hover:rotate-0 transition-transform border border-slate-100">
              <Rocket className="text-accent w-8 h-8" />
           </div>
           <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-2">Join the Future</h1>
           <p className="text-slate-500 font-medium text-base px-8">Ready to transform your career with AI-driven insights?</p>
        </div>

        <Card className="p-8 md:p-10 border-slate-200 bg-white/80 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.05)]">
           {error && (
             <div className="mb-8 p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-sm font-medium flex items-center gap-3 animate-in slide-in-from-top-4">
                <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
                {error}
             </div>
           )}

           {success && (
             <div className="mb-8 p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-sm font-medium flex items-center gap-3 animate-in slide-in-from-top-4">
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
                {success}
             </div>
           )}

           <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                 <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2 px-1">
                    <User className="w-3.5 h-3.5" /> Full Name
                 </label>
                 <input 
                   type="text" 
                   className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3.5 outline-none focus:border-accent focus:ring-4 focus:ring-accent/5 transition-all text-sm font-medium placeholder:text-slate-400" 
                   placeholder="John Mac"
                   value={form.full_name}
                   onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                   required
                 />
              </div>

              <div className="space-y-2">
                 <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2 px-1">
                    <Mail className="w-3.5 h-3.5" /> Email Address
                 </label>
                 <input 
                   type="email" 
                   className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3.5 outline-none focus:border-accent focus:ring-4 focus:ring-accent/5 transition-all text-sm font-medium placeholder:text-slate-400" 
                   placeholder="john@example.com"
                   value={form.email}
                   onChange={(e) => setForm({ ...form, email: e.target.value })}
                   required
                 />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                   <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2 px-1">
                      <Lock className="w-3.5 h-3.5" /> Password
                   </label>
                   <input 
                     type="password" 
                     className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3.5 outline-none focus:border-accent focus:ring-4 focus:ring-accent/5 transition-all text-sm font-medium placeholder:text-slate-400" 
                     placeholder="••••••••"
                     value={form.password}
                     onChange={(e) => setForm({ ...form, password: e.target.value })}
                     required
                   />
                </div>
                <div className="space-y-2">
                   <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2 px-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Confirm
                   </label>
                   <input 
                     type="password" 
                     className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3.5 outline-none focus:border-accent focus:ring-4 focus:ring-accent/5 transition-all text-sm font-medium placeholder:text-slate-400" 
                     placeholder="••••••••"
                     value={form.confirm}
                     onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                     required
                   />
                </div>
              </div>

              <div className="pt-2">
                <Button type="submit" className="w-full py-4 text-sm font-bold shadow-xl shadow-accent/20" disabled={loading}>
                   {loading ? (
                     <div className="flex items-center gap-3">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        CREATING ACCOUNT...
                     </div>
                   ) : (
                     <div className="flex items-center gap-2">
                        <UserPlus className="w-4 h-4" />
                        LAUNCH CAREER NOW
                     </div>
                   )}
                </Button>
              </div>
           </form>

           <div className="mt-8 pt-8 border-t border-slate-100 flex flex-col items-center gap-4">
              <p className="text-sm font-medium text-slate-500">Already have an account?</p>
              <Link to="/login" className="group flex items-center gap-2 text-xs font-bold text-accent uppercase tracking-wider hover:text-accent-hover transition-colors">
                 Sign in to dashboard
                 <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
           </div>
        </Card>

        <p className="mt-8 text-center text-[11px] font-medium text-slate-400 uppercase tracking-wider">
           By signing up, you agree to our <span className="text-slate-600 hover:text-accent cursor-pointer transition-colors font-bold">Terms</span> and <span className="text-slate-600 hover:text-accent cursor-pointer transition-colors font-bold">Privacy</span>.
        </p>
      </div>
    </div>
  );
}
