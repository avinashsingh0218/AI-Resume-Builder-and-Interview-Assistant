import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Users, 
  FileText, 
  Mic2, 
  Target, 
  UserCheck, 
  Shield, 
  Calendar,
  MoreVertical,
  Activity,
  ArrowUpRight,
  Search,
  Database
} from 'lucide-react';
import { getAdminStats, listAllUsers } from '../api/adminApi';
import { Card, Badge, Button } from '../components/ui';
import { cn } from '../utils/cn';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([
        getAdminStats(),
        listAllUsers()
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'System access restricted. Administrator privileges required.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] animate-pulse">
        <Database className="w-12 h-12 text-accent/20 mb-4" />
        <div className="h-4 w-48 bg-accent/5 rounded-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto mt-20">
        <Card className="p-8 border-danger/20 bg-danger/5 text-center">
           <Shield className="w-12 h-12 text-danger mx-auto mb-4" />
           <h2 className="text-xl font-bold text-danger mb-2">Access Denied</h2>
           <p className="text-sm text-muted mb-6">{error}</p>
           <Button variant="secondary" onClick={() => window.location.href='/dashboard'}>Return to Safety</Button>
        </Card>
      </div>
    );
  }

  const filteredUsers = users.filter(u => 
    u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
             <Settings className="text-accent" /> Control Center
          </h1>
          <p className="text-muted mt-1 font-medium">Platform-wide orchestration and intelligence.</p>
        </div>
        <div className="flex items-center gap-3">
           <Badge className="bg-success/10 text-success border-success/20 py-1.5 px-4 font-black tracking-widest uppercase text-[10px]">System Live</Badge>
           <Button variant="secondary" onClick={fetchData} className="p-2.5">
              <Activity size={18} />
           </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Architects", value: stats?.total_users, icon: Users, color: "text-accent", bg: "bg-accent/5", border: "border-accent/10" },
          { label: "Resumes Built", value: stats?.total_resumes, icon: FileText, color: "text-accent2", bg: "bg-accent2/5", border: "border-accent2/10" },
          { label: "Interviews Ran", value: stats?.total_interviews, icon: Mic2, color: "text-warning", bg: "bg-warning/5", border: "border-warning/10" },
          { label: "Avg Readiness", value: `${stats?.average_ats_score}%`, icon: Target, color: "text-success", bg: "bg-success/5", border: "border-success/10" }
        ].map((s, i) => (
          <Card key={i} className={cn("p-6 hover:translate-y-[-4px] transition-all duration-300", s.border)}>
             <div className="flex justify-between items-start mb-4">
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", s.bg, s.color)}>
                   <s.icon size={20} />
                </div>
                <ArrowUpRight className="text-muted/30 w-4 h-4" />
             </div>
             <p className="text-[10px] font-black text-muted uppercase tracking-widest">{s.label}</p>
             <h3 className="text-3xl font-black mt-1">{s.value}</h3>
          </Card>
        ))}
      </div>

      {/* User Management Section */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
           <h2 className="text-xl font-bold flex items-center gap-2">
              <Users className="w-5 h-5 text-accent" /> Node Registry
           </h2>
           <div className="relative w-full md:w-80 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted group-focus-within:text-accent transition-colors" />
              <input 
                type="text" 
                placeholder="Search by name or email..." 
                className="w-full bg-card border border-border rounded-xl pl-12 pr-4 py-2.5 outline-none focus:border-accent transition-all text-sm font-medium"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
           </div>
        </div>

        <Card className="overflow-hidden border-border bg-[#10101a]/50">
           <div className="overflow-x-auto">
              <table className="w-full">
                 <thead>
                    <tr className="bg-card/80 border-b border-border">
                       <th className="text-left py-5 px-6 text-[10px] font-black text-muted uppercase tracking-widest">Architect</th>
                       <th className="text-left py-5 px-6 text-[10px] font-black text-muted uppercase tracking-widest">Identity Path</th>
                       <th className="text-left py-5 px-6 text-[10px] font-black text-muted uppercase tracking-widest">Protocol</th>
                       <th className="text-left py-5 px-6 text-[10px] font-black text-muted uppercase tracking-widest">Birth Date</th>
                       <th className="py-5 px-6"></th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-border/50">
                    {filteredUsers.map(user => (
                       <tr key={user.id} className="hover:bg-accent/5 transition-colors group">
                          <td className="py-5 px-6">
                             <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent to-accent2 flex items-center justify-center text-white font-bold text-xs ring-4 ring-background shadow-lg">
                                   {user.full_name?.charAt(0)}
                                </div>
                                <span className="font-bold text-sm tracking-tight">{user.full_name}</span>
                             </div>
                          </td>
                          <td className="py-5 px-6">
                             <span className="text-xs font-medium text-muted">{user.email}</span>
                          </td>
                          <td className="py-5 px-6">
                             <Badge className={cn(
                               "text-[9px] font-black uppercase tracking-tighter border-none py-1",
                               user.is_admin ? "bg-accent text-white shadow-[0_0_20px_rgba(99,102,241,0.3)]" : "bg-card text-muted border border-border"
                             )}>
                                {user.is_admin ? <Shield size={10} className="inline mr-1" /> : <UserCheck size={10} className="inline mr-1" />}
                                {user.is_admin ? 'ADMIN' : 'USER'}
                             </Badge>
                          </td>
                          <td className="py-5 px-6">
                             <div className="flex items-center gap-2 text-[10px] font-bold text-muted uppercase tracking-widest">
                                <Calendar size={12} className="text-accent/50" />
                                {new Date(user.created_at).toLocaleDateString()}
                             </div>
                          </td>
                          <td className="py-5 px-6 text-right">
                             <button className="p-2 text-muted hover:text-accent transition-colors">
                                <MoreVertical size={16} />
                             </button>
                          </td>
                       </tr>
                    ))}
                    {filteredUsers.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-20 text-center text-muted font-medium italic">
                           No entities matching the current search parameters.
                        </td>
                      </tr>
                    )}
                 </tbody>
              </table>
           </div>
           <div className="bg-card/30 p-4 border-t border-border flex items-center justify-between">
              <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Registry Cache Size: {filteredUsers.length}</span>
              <div className="flex gap-2">
                 <button className="px-3 py-1.5 rounded-lg border border-border text-[10px] font-black text-muted hover:text-foreground hover:bg-card transition-all disabled:opacity-30" disabled>PREV</button>
                 <button className="px-3 py-1.5 rounded-lg border border-border text-[10px] font-black text-muted hover:text-foreground hover:bg-card transition-all disabled:opacity-30" disabled>NEXT</button>
              </div>
           </div>
        </Card>
      </div>
    </div>
  );
}
