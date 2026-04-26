import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  PlusCircle, 
  ArrowRight, 
  Sparkles, 
  Target,
  Trophy,
  Lightbulb,
  FileText,
  Mic2,
  Star,
  Activity
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { listSessions } from '../api/interviewApi';
import { Card, Button, Demo } from '../components/ui';
import { ScoreChart } from '../components/charts/ScoreChart';

const StatCard = ({ icon: Icon, label, value, colorClass }) => (
  <Card className="flex items-center gap-4 p-5 animate-in fade-in slide-in-from-bottom-2 duration-500">
    <div className={`p-3 rounded-xl ${colorClass}`}>
      <Icon className="w-6 h-6" />
    </div>
    <div>
      <p className="text-2xl font-bold tracking-tight">{value}</p>
      <p className="text-xs font-semibold text-muted uppercase tracking-wider">{label}</p>
    </div>
  </Card>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats'),
      listSessions()
    ]).then(([statsRes, historyRes]) => {
      setStats(statsRes.data);
      setHistory(historyRes.data);
    }).catch(() => {
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-10">
      {/* Hero Section with Spline 3D */}
      <section className="animate-in fade-in duration-1000">
        <Demo />
      </section>

      {/* Welcome Section (Simplified) */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Welcome back, <span className="text-accent">{user?.full_name?.split(' ')[0]}</span>!
          </h1>
          <p className="text-muted mt-1 text-base font-medium">
            Your career trajectory is looking promising. Let's keep the momentum.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/resume">
            <Button variant="secondary" className="gap-2">
              <PlusCircle className="w-4 h-4" />
              New Resume
            </Button>
          </Link>
          <Link to="/interview">
             <Button className="gap-2">
                <Mic2 className="w-4 h-4" />
                Start Interview
             </Button>
          </Link>
        </div>
      </section>

      {/* Stats Overview */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Trophy className="w-5 h-5 text-warning" />
            Performance Overview
          </h2>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3].map(i => <div key={i} className="h-24 bg-card rounded-xl border border-border" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard 
              icon={FileText} 
              label="Resumes Built" 
              value={stats?.total_resumes ?? 0} 
              colorClass="bg-accent/10 text-accent" 
            />
            <StatCard 
              icon={Mic2} 
              label="Interviews Conducted" 
              value={stats?.total_interview_sessions ?? 0} 
              colorClass="bg-success/10 text-success" 
            />
            <StatCard 
              icon={Star} 
              label="Avg. Session Score" 
              value={stats?.average_interview_score ? `${stats.average_interview_score.toFixed(1)}/10` : '—'} 
              colorClass="bg-warning/10 text-warning" 
            />
          </div>
        )}
      </section>

      {/* Chart Section */}
      <section className="animate-in fade-in slide-in-from-bottom-4 duration-700">
        <h2 className="text-xl font-bold flex items-center gap-2 mb-6">
          <Activity className="w-5 h-5 text-accent" />
          Score Progression
        </h2>
        <Card className="p-6 bg-card border-border shadow-xl">
          {loading ? (
            <div className="h-[300px] bg-background rounded-xl animate-pulse" />
          ) : (
            <ScoreChart data={history} />
          )}
        </Card>
      </section>

      {/* Main Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Target className="w-5 h-5 text-accent" />
            Core Modules
          </h2>
          
          <Link to="/resume" className="block group">
            <Card className="relative overflow-hidden group-hover:bg-card-hover transition-colors">
              <div className="absolute top-0 right-0 p-8 text-accent/5 -mr-4 -mt-4 transform rotate-12 group-hover:scale-110 transition-transform">
                <FileText size={120} />
              </div>
              <div className="relative z-10">
                <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-accent group-hover:text-white transition-colors">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold mb-2">Resume Optimizer</h3>
                <p className="text-muted text-sm leading-relaxed mb-6">
                  Upload your resume and get detailed AI-powered analysis with ATS optimization tips and keyword suggestions.
                </p>
                <div className="flex items-center gap-2 text-accent text-sm font-bold">
                  Optimize Now <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Card>
          </Link>

          <Link to="/interview" className="block group">
            <Card className="relative overflow-hidden group-hover:bg-card-hover transition-colors">
              <div className="absolute top-0 right-0 p-8 text-success/5 -mr-4 -mt-4 transform -rotate-12 group-hover:scale-110 transition-transform">
                <Mic2 size={120} />
              </div>
              <div className="relative z-10">
                <div className="w-12 h-12 bg-success/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-success group-hover:text-white transition-colors">
                  <Mic2 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold mb-2">Voice-Interactive Interview</h3>
                <p className="text-muted text-sm leading-relaxed mb-6">
                  Practice for roles like Backend Developer or UI/UX with real-time voice feedback and follow-up questions from AI.
                </p>
                <div className="flex items-center gap-2 text-success text-sm font-bold">
                  Start Session <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Card>
          </Link>
        </div>

        {/* Pro Tips / Insights */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-warning" />
            AI Career Insights
          </h2>
          <Card className="bg-gradient-to-br from-card to-card-hover border-accent/10">
            <div className="space-y-5">
              {[
                { 
                  tip: "Use the STAR method for behavioral questions to showcase impact.",
                  icon: "🎯" 
                },
                { 
                  tip: "Tailor your resume skills to match specific job descriptions.",
                  icon: "📊" 
                },
                { 
                  tip: "Practice speaking clearly for better voice-to-text accuracy.",
                  icon: "🎤" 
                },
                { 
                  tip: "Check your reports to track improvement over time.",
                  icon: "📈" 
                }
              ].map((item, i) => (
                <div key={i} className="flex gap-4 p-3 rounded-lg hover:bg-white/5 transition-colors border border-transparent hover:border-border">
                  <span className="text-xl shrink-0">{item.icon}</span>
                  <p className="text-sm text-muted leading-relaxed font-medium">{item.tip}</p>
                </div>
              ))}
            </div>
            
            <div className="mt-8 p-4 bg-accent-muted rounded-xl border border-accent/20">
              <h4 className="text-xs font-bold uppercase tracking-wider text-accent mb-1">Weekly Challenge</h4>
              <p className="text-sm font-semibold">Complete 3 mock interviews this week to boost your confidence by 40%!</p>
            </div>
          </Card>

          {/* Quick Stats Mini */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="p-4 text-center">
              <p className="text-xs font-bold text-muted uppercase mb-1">Profile Strength</p>
              <p className="text-xl font-black text-accent">85%</p>
            </Card>
            <Card className="p-4 text-center">
              <p className="text-xs font-bold text-muted uppercase mb-1">Job Ready</p>
              <p className="text-xl font-black text-success">High</p>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
