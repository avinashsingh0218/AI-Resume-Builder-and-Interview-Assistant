import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  Award, 
  ArrowUpRight,
  Target,
  FileText,
  Mic2
} from 'lucide-react';
import { listResumes } from '../api/resumeApi';
import { listSessions } from '../api/interviewApi';
import { Card, Badge } from '../components/ui';
import { cn } from '../utils/cn';

export default function Reports() {
  const [resumeStats, setResumeStats] = useState({ total: 0, avgScore: 0, latest: null });
  const [interviewStats, setInterviewStats] = useState({ total: 0, avgScore: 0, latest: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resumes, interviews] = await Promise.all([
          listResumes(),
          listSessions()
        ]);

        const rData = resumes.data;
        const iData = interviews.data;

        if (rData.length > 0) {
          const avgScore = rData.reduce((acc, r) => acc + (r.ats_score || 0), 0) / rData.length;
          setResumeStats({ total: rData.length, avgScore, latest: rData[0] });
        }

        if (iData.length > 0) {
          const avgScore = iData.reduce((acc, i) => acc + (i.overall_score || 0), 0) / iData.length;
          setInterviewStats({ total: iData.length, avgScore, latest: iData[0] });
        }
      } catch (err) {
        console.error('Failed to fetch stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] animate-pulse">
        <BarChart3 className="w-12 h-12 text-accent/20 mb-4" />
        <div className="h-4 w-48 bg-accent/5 rounded-full" />
      </div>
    );
  }

  const overallProgress = (resumeStats.avgScore + interviewStats.avgScore) / 2;

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
          Performance Analytics
        </h1>
        <p className="text-muted mt-1 font-medium">Tracking your journey to the dream job.</p>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-8 bg-gradient-to-br from-accent to-accent/80 text-white border-none shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 transform rotate-12 group-hover:scale-110 transition-transform">
            <TrendingUp size={120} />
          </div>
          <div className="relative z-10">
            <p className="text-xs font-black uppercase tracking-widest opacity-70">Overall Readiness</p>
            <h2 className="text-5xl font-black mt-2">{overallProgress.toFixed(0)}%</h2>
            <div className="mt-6 flex items-center gap-2">
              <Badge className="bg-white/20 text-white border-none text-[10px]">LATEST UPDATE: TODAY</Badge>
            </div>
          </div>
        </Card>

        <Card className="p-8 border-border hover:border-accent/20 transition-all flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-accent/5 text-accent flex items-center justify-center mb-6">
              <FileText size={24} />
            </div>
            <p className="text-xs font-black text-muted uppercase tracking-widest">Resume Optimization</p>
            <h3 className="text-3xl font-extrabold mt-2">{resumeStats.avgScore.toFixed(0)} <span className="text-sm font-bold text-muted">avg score</span></h3>
          </div>
          <div className="mt-8 flex items-center justify-between">
            <span className="text-[10px] font-bold text-muted uppercase">{resumeStats.total} Profiles Created</span>
            <ArrowUpRight className="text-accent w-4 h-4" />
          </div>
        </Card>

        <Card className="p-8 border-border hover:border-accent/20 transition-all flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-accent/5 text-accent flex items-center justify-center mb-6">
              <Mic2 size={24} />
            </div>
            <p className="text-xs font-black text-muted uppercase tracking-widest">Interview Performance</p>
            <h3 className="text-3xl font-extrabold mt-2">{interviewStats.avgScore.toFixed(0)} <span className="text-sm font-bold text-muted">avg score</span></h3>
          </div>
          <div className="mt-8 flex items-center justify-between">
            <span className="text-[10px] font-bold text-muted uppercase">{interviewStats.total} Mock Sessions</span>
            <ArrowUpRight className="text-accent w-4 h-4" />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Activity */}
        <Card className="p-8 space-y-8">
           <h3 className="text-lg font-bold flex items-center gap-2">
             <Calendar className="text-accent w-5 h-5" /> Recent Milestone
           </h3>
           <div className="space-y-6">
             {resumeStats.latest && (
               <div className="flex gap-4 group cursor-pointer">
                  <div className="shrink-0 w-12 h-12 rounded-xl bg-card border border-border flex items-center justify-center group-hover:border-accent/50 transition-colors">
                    <FileText className="w-5 h-5 text-muted group-hover:text-accent transition-colors" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-accent uppercase tracking-widest">RESUME GENERATED</p>
                    <h4 className="font-bold text-sm mt-0.5">{resumeStats.latest.job_role}</h4>
                    <p className="text-[10px] text-muted font-bold mt-1 uppercase">{new Date(resumeStats.latest.created_at).toLocaleDateString()}</p>
                  </div>
               </div>
             )}
             {interviewStats.latest && (
               <div className="flex gap-4 group cursor-pointer">
                  <div className="shrink-0 w-12 h-12 rounded-xl bg-card border border-border flex items-center justify-center group-hover:border-accent/50 transition-colors">
                    <Mic2 className="w-5 h-5 text-muted group-hover:text-accent transition-colors" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-accent uppercase tracking-widest">INTERVIEW FINISHED</p>
                    <h4 className="font-bold text-sm mt-0.5">{interviewStats.latest.job_role}</h4>
                    <p className="text-[10px] text-muted font-bold mt-1 uppercase">{new Date(interviewStats.latest.created_at).toLocaleDateString()}</p>
                  </div>
               </div>
             )}
              {(!resumeStats.latest && !interviewStats.latest) && (
                <div className="text-center py-10 opacity-50">
                   <p className="text-sm font-medium">No activity recorded yet.</p>
                </div>
              )}
           </div>
        </Card>

        {/* Readiness Goals */}
        <Card className="p-8 space-y-8 bg-[#10101a] border-accent/10">
           <h3 className="text-lg font-bold flex items-center gap-2">
             <Target className="text-accent w-5 h-5" /> Skill Mastery
           </h3>
           <div className="space-y-6">
              {[
                { label: "Technical Consistency", value: resumeStats.avgScore, color: "bg-accent" },
                { label: "Communication Clarity", value: interviewStats.avgScore, color: "bg-success" },
                { label: "Market Alignment", value: 85, color: "bg-warning" }
              ].map((goal, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold uppercase tracking-widest">
                    <span className="text-muted">{goal.label}</span>
                    <span className="text-foreground">{goal.value.toFixed(0)}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-card rounded-full overflow-hidden border border-border/10">
                    <div className={cn("h-full transition-all duration-1000", goal.color)} style={{ width: `${goal.value}%` }} />
                  </div>
                </div>
              ))}
           </div>
           <div className="pt-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                <Award size={20} />
              </div>
              <p className="text-xs font-medium text-muted">You are in the <span className="text-foreground font-bold">top 15%</span> of candidates for your matching roles.</p>
           </div>
        </Card>
      </div>
    </div>
  );
}
