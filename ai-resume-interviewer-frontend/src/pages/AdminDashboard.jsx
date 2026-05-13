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
  Database,
  Star,
  Trash2
} from 'lucide-react';
import { getAdminStats, listAllUsers } from '../api/adminApi';
import { getReviews, getReviewStats, deleteReview } from '../api/reviewApi';
import { Card, Badge, Button } from '../components/ui';
import { cn } from '../utils/cn';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewStats, setReviewStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [reviewSearch, setReviewSearch] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, reviewsRes, reviewStatsRes] = await Promise.all([
        getAdminStats(),
        listAllUsers(),
        getReviews(),
        getReviewStats()
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setReviews(reviewsRes.data);
      setReviewStats(reviewStatsRes.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'System access restricted. Administrator privileges required.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReview = async (id) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await deleteReview(id);
      fetchData();
    } catch (err) {
      console.error('Failed to delete review', err);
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
                               user.is_admin ? "bg-accent text-white shadow-[0_0_20px_rgba(99,102,241,0.3)]" : 
                               user.role === 'recruiter' ? "bg-warning text-white" : "bg-card text-muted border border-border"
                             )}>
                                {user.is_admin ? <Shield size={10} className="inline mr-1" /> : <UserCheck size={10} className="inline mr-1" />}
                                {user.is_admin ? 'ADMIN' : user.role?.toUpperCase() || 'USER'}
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

      {/* Reviews Section */}
      <div className="space-y-6 pb-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
           <h2 className="text-xl font-bold flex items-center gap-2">
              <Star className="w-5 h-5 text-warning" /> Voice of Architects
           </h2>
           <div className="flex items-center gap-4">
              <div className="flex items-center bg-card/50 border border-border px-4 py-2 rounded-xl gap-3">
                 <div className="flex items-center gap-1 text-warning">
                    <Star size={16} className="fill-current" />
                    <span className="text-lg font-black">{reviewStats?.average_rating?.toFixed(1) || '0.0'}</span>
                 </div>
                 <div className="h-4 w-[1px] bg-border" />
                 <span className="text-[10px] font-black text-muted uppercase tracking-widest">{reviewStats?.total_reviews || 0} Reviews</span>
              </div>
              <div className="relative group">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted group-focus-within:text-accent transition-colors" />
                 <input 
                   type="text" 
                   placeholder="Search reviews..." 
                   className="bg-card border border-border rounded-xl pl-12 pr-4 py-2 outline-none focus:border-accent transition-all text-sm font-medium w-64"
                   value={reviewSearch}
                   onChange={e => setReviewSearch(e.target.value)}
                 />
              </div>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           {/* Distribution */}
           <Card className="p-6 border-border bg-[#10101a]/30 h-fit">
              <h3 className="text-sm font-black uppercase tracking-widest text-muted mb-6">Rating Distribution</h3>
              <div className="space-y-4">
                 {[5, 4, 3, 2, 1].map(star => {
                    const count = reviewStats?.distribution?.[star] || 0;
                    const percentage = reviewStats?.total_reviews ? (count / reviewStats.total_reviews) * 100 : 0;
                    return (
                       <div key={star} className="flex items-center gap-4">
                          <div className="flex items-center gap-1 w-8">
                             <span className="text-xs font-bold">{star}</span>
                             <Star size={10} className="text-muted fill-current" />
                          </div>
                          <div className="flex-1 h-1.5 bg-background rounded-full overflow-hidden">
                             <div 
                                className="h-full bg-warning transition-all duration-1000" 
                                style={{ width: `${percentage}%` }}
                             />
                          </div>
                          <span className="text-[10px] font-bold text-muted w-6 text-right">{count}</span>
                       </div>
                    );
                 })}
              </div>
           </Card>

           {/* Review List */}
           <div className="lg:col-span-2 space-y-4">
              {reviews.filter(r => r.comment?.toLowerCase().includes(reviewSearch.toLowerCase()) || r.full_name?.toLowerCase().includes(reviewSearch.toLowerCase())).map(review => (
                 <Card key={review.id} className="p-5 border-border/50 hover:border-warning/30 transition-all group">
                    <div className="flex justify-between items-start mb-3">
                       <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-warning/10 flex items-center justify-center text-warning font-black text-[10px]">
                             {review.full_name?.charAt(0)}
                          </div>
                          <div>
                             <h4 className="text-sm font-bold tracking-tight">{review.full_name}</h4>
                             <div className="flex gap-0.5 mt-0.5">
                                {[...Array(5)].map((_, i) => (
                                   <Star key={i} size={10} className={cn(i < review.rating ? "text-warning fill-current" : "text-muted/30")} />
                                ))}
                             </div>
                          </div>
                       </div>
                       <div className="flex items-center gap-3">
                          <span className="text-[10px] font-bold text-muted uppercase tracking-tighter">
                             {new Date(review.created_at).toLocaleDateString()}
                          </span>
                          <button 
                             onClick={() => handleDeleteReview(review.id)}
                             className="p-1.5 text-muted hover:text-danger hover:bg-danger/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                          >
                             <Trash2 size={14} />
                          </button>
                       </div>
                    </div>
                    <p className="text-xs text-muted leading-relaxed italic">"{review.comment || 'No comment provided.'}"</p>
                 </Card>
              ))}
              {reviews.length === 0 && (
                 <div className="text-center py-20 bg-card/10 rounded-3xl border border-dashed border-border">
                    <Star className="w-12 h-12 text-muted/20 mx-auto mb-4" />
                    <p className="text-muted font-medium italic">No reviews have been submitted yet.</p>
                 </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
}
