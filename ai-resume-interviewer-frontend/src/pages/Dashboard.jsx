import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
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
  Activity,
  Code2
} from 'lucide-react';
import api from '../api/axios';
import { listSessions } from '../api/interviewApi';
import { submitReview, getMyReview } from '../api/reviewApi';
import { Card, Button, Demo } from '../components/ui';
import { ScoreChart } from '../components/charts/ScoreChart';

const StatCard = ({ icon: Icon, label, value, colorClass, trend }) => (
  <Card className="flex items-center gap-5 p-6 animate-in fade-in slide-in-from-bottom-2 duration-500 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
    <div className={`p-4 rounded-2xl ${colorClass}`}>
      <Icon className="w-6 h-6" />
    </div>
    <div>
      <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">{label}</p>
      <div className="flex items-baseline gap-2">
        <p className="text-3xl font-extrabold text-slate-900 tracking-tight">{value}</p>
        {trend && <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{trend}</span>}
      </div>
    </div>
  </Card>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 0, comment: '' });
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats'),
      listSessions(),
      getMyReview().catch(() => ({ data: null }))
    ]).then(([statsRes, historyRes, reviewRes]) => {
      setStats(statsRes.data);
      setHistory(historyRes.data);
      if (reviewRes.data) {
        setReviewForm({ rating: reviewRes.data.rating, comment: reviewRes.data.comment || '' });
        setReviewSubmitted(true);
      }
    }).catch(() => {
    }).finally(() => setLoading(false));
  }, []);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (reviewForm.rating === 0) return;
    setSubmittingReview(true);
    try {
      await submitReview(reviewForm);
      setReviewSubmitted(true);
    } catch (err) {
      console.error('Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Section with Spline 3D */}
      <section className="animate-in fade-in duration-1000 rounded-3xl overflow-hidden shadow-2xl shadow-accent/5 border border-slate-200">
        <Demo />
      </section>

      {/* Welcome Section */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Welcome back, <span className="text-accent">{user?.full_name?.split(' ')[0]}</span>! ✨
          </h1>
          <p className="text-slate-500 text-lg font-medium">
            Your career trajectory is looking promising. Let's keep the momentum.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/resume">
            <Button variant="secondary" className="gap-2 px-6 py-3 font-bold border-slate-200 hover:bg-slate-50">
              <PlusCircle className="w-4 h-4" />
              New Resume
            </Button>
          </Link>
          <Link to="/interview">
             <Button className="gap-2 px-6 py-3 font-bold shadow-xl shadow-accent/20">
                <Mic2 className="w-4 h-4" />
                Start Interview
             </Button>
          </Link>
        </div>
      </section>

      {/* Stats Overview */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-warning" />
            </div>
            Performance Overview
          </h2>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-pulse">
            {[1, 2, 3].map(i => <div key={i} className="h-32 bg-white rounded-3xl border border-slate-200" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <StatCard 
              icon={FileText} 
              label="Resumes Built" 
              value={stats?.total_resumes ?? 0} 
              colorClass="bg-accent/10 text-accent" 
              trend="+12%"
            />
            <StatCard 
              icon={Mic2} 
              label="Interviews Done" 
              value={stats?.total_interview_sessions ?? 0} 
              colorClass="bg-emerald-50 text-emerald-600" 
              trend="+5"
            />
            <StatCard 
              icon={Star} 
              label="Avg. Session Score" 
              value={stats?.average_interview_score ? `${stats.average_interview_score.toFixed(1)}/10` : '—'} 
              colorClass="bg-amber-50 text-warning" 
              trend="Top 5%"
            />
          </div>
        )}
      </section>

      {/* Chart & Core Modules */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
        <div className="xl:col-span-2 space-y-10">
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                <Activity className="w-5 h-5 text-accent" />
              </div>
              Score Progression
            </h2>
            <Card className="p-8 bg-white border-slate-200 shadow-sm hover:shadow-md transition-shadow rounded-3xl">
              {loading ? (
                <div className="h-[300px] bg-slate-50 rounded-2xl animate-pulse" />
              ) : (
                <ScoreChart data={history} />
              )}
            </Card>
          </section>

          <section className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                <Target className="w-5 h-5 text-accent" />
              </div>
              Core Modules
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Link to="/resume" className="group">
                <Card className="relative overflow-hidden group-hover:border-accent/50 transition-all duration-300 h-full border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 rounded-3xl">
                  <div className="absolute top-0 right-0 p-8 text-accent/5 -mr-4 -mt-4 transform rotate-12 group-hover:scale-110 transition-transform">
                    <FileText size={120} />
                  </div>
                  <div className="relative z-10 p-2">
                    <div className="w-14 h-14 bg-accent/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-accent group-hover:text-white transition-all duration-300 shadow-lg shadow-accent/5">
                      <Sparkles className="w-7 h-7" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">Resume Optimizer</h3>
                    <p className="text-slate-500 text-sm leading-relaxed mb-8">
                      Upload your resume and get detailed AI-powered analysis with ATS optimization tips.
                    </p>
                    <div className="flex items-center gap-2 text-accent text-sm font-bold uppercase tracking-wider">
                      Optimize Now <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Card>
              </Link>

              <Link to="/interview" className="group">
                <Card className="relative overflow-hidden group-hover:border-emerald-500/50 transition-all duration-300 h-full border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 rounded-3xl">
                  <div className="absolute top-0 right-0 p-8 text-emerald-500/5 -mr-4 -mt-4 transform -rotate-12 group-hover:scale-110 transition-transform">
                    <Mic2 size={120} />
                  </div>
                  <div className="relative z-10 p-2">
                    <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300 shadow-lg shadow-emerald-500/5">
                      <Mic2 className="w-7 h-7 text-emerald-600 group-hover:text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">Voice Interview</h3>
                    <p className="text-slate-500 text-sm leading-relaxed mb-8">
                      Practice for roles with real-time voice feedback and follow-up questions from AI.
                    </p>
                    <div className="flex items-center gap-2 text-emerald-600 text-sm font-bold uppercase tracking-wider">
                      Start Session <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Card>
              </Link>

              <Link to="/coding" className="group md:col-span-2">
                <Card className="relative overflow-hidden group-hover:border-warning/50 transition-all duration-300 border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 rounded-3xl">
                  <div className="absolute top-0 right-0 p-8 text-warning/5 -mr-4 -mt-4 transform rotate-12 group-hover:scale-110 transition-transform">
                    <Code2 size={120} />
                  </div>
                  <div className="relative z-10 p-2 flex flex-col md:flex-row md:items-center gap-6">
                    <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center group-hover:bg-warning group-hover:text-white transition-all duration-300 shadow-lg shadow-warning/5">
                      <Code2 className="w-7 h-7 text-warning group-hover:text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-slate-900 mb-1">Coding Proficiency</h3>
                      <p className="text-slate-500 text-sm leading-relaxed mb-2">
                        Master top technical topics from Arrays to DP. Solve curated problems and rank up.
                      </p>
                      <div className="flex items-center gap-2 text-warning text-sm font-bold uppercase tracking-wider">
                        Practice Now <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            </div>
          </section>
        </div>

        <aside className="space-y-10">
          <section className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                <Lightbulb className="w-5 h-5 text-warning" />
              </div>
              Career Insights
            </h2>
            <Card className="bg-gradient-to-br from-white to-slate-50 border-slate-200 shadow-sm rounded-3xl p-6">
              <div className="space-y-6">
                {[
                  { 
                    tip: "Use the STAR method for behavioral questions to showcase impact.",
                    icon: "🎯",
                    color: "bg-rose-50"
                  },
                  { 
                    tip: "Tailor your resume skills to match specific job descriptions.",
                    icon: "📊",
                    color: "bg-blue-50"
                  },
                  { 
                    tip: "Practice speaking clearly for better voice-to-text accuracy.",
                    icon: "🎤",
                    color: "bg-emerald-50"
                  },
                  { 
                    tip: "Check your reports to track improvement over time.",
                    icon: "📈",
                    color: "bg-amber-50"
                  }
                ].map((item, i) => (
                  <div key={i} className="flex gap-4 group cursor-default">
                    <div className={`w-10 h-10 shrink-0 rounded-xl ${item.color} flex items-center justify-center text-xl shadow-sm border border-black/5`}>
                      {item.icon}
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed font-semibold group-hover:text-slate-900 transition-colors pt-1">{item.tip}</p>
                  </div>
                ))}
              </div>
              
              <div className="mt-8 p-5 bg-accent/5 rounded-2xl border border-accent/10">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-accent mb-2">Weekly Challenge</h4>
                <p className="text-sm font-bold text-slate-900 leading-snug">Complete 3 mock interviews this week to boost your confidence by 40%!</p>
              </div>
            </Card>
          </section>

          <section className="space-y-6">
             <h4 className="text-xl font-bold text-slate-900 flex items-center gap-3">
               <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                <Star className="w-5 h-5 text-warning" />
               </div>
               Feedback
             </h4>
             <Card className="p-8 bg-white border-slate-200 shadow-sm rounded-3xl">
               <form onSubmit={handleReviewSubmit} className="space-y-6">
                 <div className="flex items-center justify-center gap-3">
                   {[1, 2, 3, 4, 5].map((star) => (
                     <button
                       key={star}
                       type="button"
                       onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                       className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
                         reviewForm.rating >= star 
                          ? 'bg-warning text-white shadow-lg shadow-warning/30 scale-110' 
                          : 'bg-slate-50 border border-slate-200 text-slate-400 hover:border-warning/50'
                       }`}
                     >
                       <Star size={18} className={reviewForm.rating >= star ? 'fill-current' : ''} />
                     </button>
                   ))}
                 </div>
                 <textarea
                   className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 outline-none focus:bg-white focus:border-accent focus:ring-4 focus:ring-accent/5 transition-all text-sm font-medium min-h-[100px] placeholder:text-slate-400"
                   placeholder="How can we improve your experience?"
                   value={reviewForm.comment}
                   onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                 />
                 <Button type="submit" variant="primary" className="w-full py-4 font-bold shadow-lg shadow-accent/10" disabled={submittingReview || reviewForm.rating === 0}>
                   {submittingReview ? 'Submitting...' : (reviewSubmitted ? 'Update Feedback' : 'Send Feedback')}
                 </Button>
                 {reviewSubmitted && <p className="text-[11px] text-emerald-600 text-center uppercase tracking-widest font-bold animate-bounce">Thanks for your feedback! ❤️</p>}
               </form>
             </Card>
          </section>
        </aside>
      </div>
    </div>
  );
}
