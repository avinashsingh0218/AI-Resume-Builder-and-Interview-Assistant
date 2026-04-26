import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  Linkedin, 
  Globe, 
  MapPin, 
  FileText, 
  Save, 
  CheckCircle2, 
  AlertCircle,
  Lightbulb,
  ShieldCheck,
  Camera
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Card, Badge, Button } from '../components/ui';

export default function Profile() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    linkedin_url: '',
    portfolio_url: '',
    location: '',
    summary: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user) {
      setForm({
        full_name: user.full_name || '',
        phone: user.phone || '',
        linkedin_url: user.linkedin_url || '',
        portfolio_url: user.portfolio_url || '',
        location: user.location || '',
        summary: user.summary || ''
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      await api.put('/profile/', form);
      setMessage({ type: 'success', text: 'Profile updated successfully! ✨' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.detail || 'Failed to update profile.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-700">
      {/* Header with Avatar */}
      <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
        <div className="relative group">
          <div className="w-24 h-24 rounded-3xl bg-accent/10 border-2 border-accent/20 flex items-center justify-center text-accent overflow-hidden shadow-xl">
             <User size={48} className="opacity-80" />
          </div>
          <button className="absolute -bottom-2 -right-2 p-2 bg-accent text-white rounded-xl shadow-lg hover:scale-110 transition-transform cursor-pointer border-2 border-background">
             <Camera size={14} />
          </button>
        </div>
        
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
            Profile Settings
          </h1>
          <p className="text-muted mt-1 font-medium">Manage your professional identity and automation preferences.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <Card className="p-8 border-accent/10 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 text-accent/5 -mr-4 -mt-4 transform rotate-12">
                <ShieldCheck size={160} />
              </div>
            
            <form onSubmit={handleSubmit} className="relative z-10 space-y-8">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xl font-bold flex items-center gap-2">
                   Account Information
                </h2>
                {message.text && (
                  <Badge variant={message.type === 'success' ? 'success' : 'danger'} className="animate-in slide-in-from-right-4">
                    {message.type === 'success' ? <CheckCircle2 size={12} className="mr-1" /> : <AlertCircle size={12} className="mr-1" />}
                    {message.text}
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted uppercase tracking-tight flex items-center gap-2">
                    <User className="w-3 h-3" /> Full Name
                  </label>
                  <input 
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 outline-none focus:border-accent transition-colors text-sm font-medium" 
                    value={form.full_name} 
                    onChange={e => setForm({ ...form, full_name: e.target.value })} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted uppercase tracking-tight flex items-center gap-2">
                    <Phone className="w-3 h-3" /> Phone Number
                  </label>
                  <input 
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 outline-none focus:border-accent transition-colors text-sm font-medium" 
                    placeholder="+1 (555) 000-0000" 
                    value={form.phone} 
                    onChange={e => setForm({ ...form, phone: e.target.value })} 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted uppercase tracking-tight flex items-center gap-2">
                    <Linkedin className="w-3 h-3" /> LinkedIn URL
                  </label>
                  <input 
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 outline-none focus:border-accent transition-colors text-sm font-medium" 
                    placeholder="linkedin.com/in/username" 
                    value={form.linkedin_url} 
                    onChange={e => setForm({ ...form, linkedin_url: e.target.value })} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted uppercase tracking-tight flex items-center gap-2">
                    <Globe className="w-3 h-3" /> Portfolio
                  </label>
                  <input 
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 outline-none focus:border-accent transition-colors text-sm font-medium" 
                    placeholder="https://yourportfolio.com" 
                    value={form.portfolio_url} 
                    onChange={e => setForm({ ...form, portfolio_url: e.target.value })} 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-muted uppercase tracking-tight flex items-center gap-2">
                  <MapPin className="w-3 h-3" /> Location
                </label>
                <input 
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 outline-none focus:border-accent transition-colors text-sm font-medium" 
                  placeholder="San Francisco, CA" 
                  value={form.location} 
                  onChange={e => setForm({ ...form, location: e.target.value })} 
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-muted uppercase tracking-tight flex items-center gap-2">
                  <FileText className="w-3 h-3" /> Professional Summary
                </label>
                <textarea 
                  className="w-full bg-background border border-border rounded-xl px-4 py-4 min-h-[140px] outline-none focus:border-accent transition-all text-sm font-medium resize-none shadow-inner" 
                  placeholder="A brief overview of your professional background..." 
                  value={form.summary} 
                  onChange={e => setForm({ ...form, summary: e.target.value })} 
                />
              </div>

              <div className="pt-4 border-t border-border">
                <Button type="submit" className="w-full md:w-auto px-10 py-4 text-base font-bold shadow-xl shadow-accent/20" disabled={loading}>
                  {loading ? <><span className="animate-spin mr-2">⏳</span> Syncing...</> : <><Save className="w-5 h-5 mr-2" /> Save Changes</>}
                </Button>
              </div>
            </form>
          </Card>
        </div>

        <div className="space-y-8">
           <Card className="p-6 bg-accent-muted border-accent/10">
              <h4 className="text-xs font-black text-accent uppercase mb-4 flex items-center gap-2">
                <Lightbulb className="w-4 h-4" /> Why update?
              </h4>
              <p className="text-sm font-medium leading-relaxed">
                These details are the foundation of your AI-generated documents. Accurate information ensures:
              </p>
              <ul className="mt-4 space-y-3">
                {[
                  "Higher ATS score consistency",
                  "Automated contact info injection",
                  "Better matching with Job Descriptions"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-xs font-bold text-muted">
                    <div className="w-1 h-1 bg-accent rounded-full" /> {item}
                  </li>
                ))}
              </ul>
           </Card>

           <div className="p-8 rounded-3xl bg-gradient-to-br from-[#1e1e2e] to-[#10101a] border border-border shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <div className="relative z-10 text-center">
                 <div className="w-16 h-16 rounded-2xl bg-warning/10 text-warning flex items-center justify-center mx-auto mb-4">
                    <Mail size={32} />
                 </div>
                 <h4 className="text-lg font-bold tracking-tight">Email Verified</h4>
                 <p className="text-xs text-muted font-bold mt-1 uppercase tracking-widest">{user?.email}</p>
                 <button className="mt-6 text-[10px] font-black text-accent uppercase tracking-widest hover:underline cursor-pointer">Change Password</button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
