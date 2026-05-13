import React, { useState, useEffect, useCallback } from 'react';
import { 
  Play, 
  Square, 
  Mic, 
  Send, 
  RotateCcw, 
  LayoutDashboard, 
  ChevronRight,
  CheckCircle2,
  Clock,
  History,
  Settings as SettingsIcon,
  Sparkles,
  Volume2,
  Trophy
} from 'lucide-react';
import { startInterview, submitAnswer, listSessions, textToSpeech, speechToText } from '../api/interviewApi';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { Card, Badge, Button } from '../components/ui';
import { WebcamFeed } from '../components/WebcamFeed';
import { cn } from '../utils/cn';

const jobRoles = [
  'Backend Developer', 'Frontend Developer', 'Full Stack Developer',
  'Data Scientist', 'Machine Learning Engineer', 'DevOps Engineer',
  'Product Manager', 'UI/UX Designer', 'Mobile Developer', 'Cloud Engineer',
];

const STAGES = { SETUP: 'setup', QUESTIONS: 'questions', ANSWER: 'answer', FEEDBACK: 'feedback', HISTORY: 'history' };

export default function InterviewMocker() {
  const [stage, setStage] = useState(STAGES.SETUP);
  const [form, setForm] = useState({ job_role: '', experience_level: 'mid', num_questions: 5, mock_type: 'Mock 1' });
  const [session, setSession] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [allFeedback, setAllFeedback] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sessions, setSessions] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const { isRecording, audioBlob, startRecording, stopRecording, setAudioBlob } = useVoiceRecorder();

  useEffect(() => { fetchSessions(); }, []);

  // TTS Logic - play question when moving to questions stage or currentQ changes
  const handlePlayQuestion = useCallback(async (text) => {
    if (!text) return;
    setIsPlaying(true);
    try {
      const res = await textToSpeech(text);
      const audioUrl = URL.createObjectURL(res.data);
      const audio = new Audio(audioUrl);
      audio.onended = () => setIsPlaying(false);
      audio.play();
    } catch (err) {
      console.error('TTS Error:', err);
      setIsPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (stage === STAGES.QUESTIONS && questions[currentQ]) {
      handlePlayQuestion(questions[currentQ]);
    }
  }, [stage, currentQ, questions, handlePlayQuestion]);

  // STT Logic - transcribe when audioBlob is available
  const handleTranscribe = useCallback(async (blob) => {
    setLoading(true);
    setError('');
    try {
      const res = await speechToText(blob);
      setAnswer(prev => (prev ? prev + ' ' : '') + res.data.text);
      setAudioBlob(null);
    } catch (err) {
      setError('Failed to transcribe audio. Please try typing or record again.');
    } finally {
      setLoading(false);
    }
  }, [setAudioBlob]);

  useEffect(() => {
    if (audioBlob) {
      handleTranscribe(audioBlob);
    }
  }, [audioBlob, handleTranscribe]);

  const fetchSessions = async () => {
    try {
      const res = await listSessions();
      setSessions(res.data);
    } catch { }
  };

  const handleStart = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await startInterview(form);
      setSession({ id: res.data.session_id, job_role: res.data.job_role, level: res.data.experience_level });
      setQuestions(res.data.questions);
      setCurrentQ(0);
      setAllFeedback([]);
      setStage(STAGES.QUESTIONS);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to start interview.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await submitAnswer({
        session_id: session.id,
        question: questions[currentQ],
        answer,
      });
      const fb = res.data;
      setFeedback(fb);

      if (fb.followup_question) {
        const updatedQuestions = [...questions];
        updatedQuestions.splice(currentQ + 1, 0, fb.followup_question);
        setQuestions(updatedQuestions);
      }

      setAllFeedback(prev => [...prev, { question: questions[currentQ], answer, ...fb }]);
      setStage(STAGES.FEEDBACK);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to evaluate answer.');
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    setAnswer('');
    setFeedback(null);
    if (currentQ + 1 < questions.length) {
      setCurrentQ(currentQ + 1);
      setStage(STAGES.QUESTIONS);
    } else {
      setStage(STAGES.HISTORY);
      fetchSessions();
    }
  };

  const getScoreColor = (score) => {
    if (score >= 8) return 'text-success';
    if (score >= 5) return 'text-warning';
    return 'text-danger';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
            <Mic className="text-accent" />
            Mock Interview
          </h1>
          <p className="text-muted mt-1">Practice with AI and get instant feedback on your performance.</p>
        </div>
        
        <div className="bg-card border border-border p-1 rounded-xl flex gap-1">
          <button 
            onClick={() => setStage(STAGES.SETUP)}
            className={cn(
              "px-4 py-2 rounded-lg text-xs font-bold transition-all",
              stage === STAGES.SETUP ? "bg-accent text-white shadow-lg shadow-accent/20" : "text-muted hover:text-foreground"
            )}
          >
            <SettingsIcon className="w-3.5 h-3.5 inline mr-1.5" /> SETUP
          </button>
          <button 
            onClick={() => setStage(STAGES.HISTORY)}
            className={cn(
              "px-4 py-2 rounded-lg text-xs font-bold transition-all",
              stage === STAGES.HISTORY ? "bg-accent text-white shadow-lg shadow-accent/20" : "text-muted hover:text-foreground"
            )}
          >
            <History className="w-3.5 h-3.5 inline mr-1.5" /> SESSIONS
          </button>
        </div>
      </div>

      {/* SETUP STAGE */}
      {stage === STAGES.SETUP && (
        <Card className="max-w-xl mx-auto p-8 border-accent/20">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center text-accent">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Configure Interview</h2>
              <p className="text-xs text-muted font-medium uppercase tracking-wider">AI will tailor questions based on these</p>
            </div>
          </div>

          {error && <div className="mb-6 bg-danger/10 border border-danger/20 text-danger p-4 rounded-xl text-sm font-medium">{error}</div>}

          <form onSubmit={handleStart} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-muted ml-1 lowercase tracking-tight flex items-center gap-2">
                <LayoutDashboard className="w-3.5 h-3.5" /> Job Role
              </label>
              <select 
                className="w-full bg-background border border-border rounded-xl px-4 py-3 outline-none focus:border-accent transition-colors" 
                value={form.job_role} 
                onChange={e => setForm({ ...form, job_role: e.target.value })} 
                required
              >
                <option value="">Select a role...</option>
                {jobRoles.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-muted ml-1 lowercase tracking-tight flex items-center gap-2">
                <Trophy className="w-3.5 h-3.5" /> Experience
              </label>
              <select 
                className="w-full bg-background border border-border rounded-xl px-4 py-3 outline-none focus:border-accent transition-colors" 
                value={form.experience_level} 
                onChange={e => setForm({ ...form, experience_level: e.target.value })}
              >
                <option value="junior">🌱 Junior (0–2 years)</option>
                <option value="mid">🚀 Mid-Level (2–5 years)</option>
                <option value="senior">⭐ Senior (5+ years)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-muted ml-1 lowercase tracking-tight flex items-center gap-2">
                <Trophy className="w-3.5 h-3.5" /> Mock Type
              </label>
              <select 
                className="w-full bg-background border border-border rounded-xl px-4 py-3 outline-none focus:border-accent transition-colors" 
                value={form.mock_type} 
                onChange={e => setForm({ ...form, mock_type: e.target.value })}
              >
                <option value="Mock 1">Mock 1 (Initial Screening)</option>
                <option value="Mock 2">Mock 2 (Deep Dive)</option>
              </select>
            </div>

            <Button type="submit" className="w-full py-4 text-base gap-2" disabled={loading}>
              {loading ? <><span className="animate-spin mr-2">⏳</span> Preparing Questions...</> : 'Start Interview Session'}
            </Button>
          </form>
        </Card>
      )}

      {/* QUESTIONS STAGE */}
      {stage === STAGES.QUESTIONS && (
        <div className="space-y-6">
          <div className="bg-card border border-border rounded-2xl p-2 flex items-center gap-4">
            <div className="flex-1 bg-background rounded-xl overflow-hidden h-2 relative">
                <div 
                  className="bg-accent h-full transition-all duration-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" 
                  style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }} 
                />
            </div>
            <span className="text-[10px] font-black tracking-widest text-muted pr-4">
              QUESTION {currentQ + 1} OF {questions.length}
            </span>
          </div>

          <Card className="p-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 text-accent/5 -mr-4 -mt-4 transform rotate-12 group-hover:scale-110 transition-transform">
                <Volume2 size={160} />
            </div>
            
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
              <div className="space-y-8">
                <div className="flex justify-between items-start gap-4">
                <h2 className="text-2xl font-bold leading-tight flex-1 tracking-tight pr-10">
                  {questions[currentQ]}
                </h2>
                <button 
                  onClick={() => handlePlayQuestion(questions[currentQ])}
                  className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center transition-all shrink-0",
                    isPlaying ? "bg-accent text-white animate-pulse" : "bg-card border border-border text-muted hover:text-accent hover:border-accent"
                  )}
                >
                  {isPlaying ? <Volume2 className="w-6 h-6" /> : <Play className="w-5 h-5 ml-1" />}
                </button>
              </div>

              {error && <div className="bg-danger/10 border border-danger/20 text-danger p-3 rounded-xl text-sm">{error}</div>}

              <div className="space-y-4">
                <div className="relative group">
                  <textarea
                    className="w-full bg-background border border-border rounded-2xl p-6 min-h-[220px] outline-none focus:border-accent transition-all text-lg font-medium resize-none shadow-inner"
                    placeholder="Compose your answer or use the microphone to dictate..."
                    value={answer}
                    onChange={e => setAnswer(e.target.value)}
                  />
                  <div className="absolute bottom-4 right-4 flex gap-3">
                    {isRecording ? (
                      <Button variant="danger" onClick={stopRecording} className="animate-pulse shadow-lg shadow-danger/20 rounded-full w-14 h-14 p-0">
                        <Square className="w-6 h-6" />
                      </Button>
                    ) : (
                      <Button variant="outline" onClick={startRecording} disabled={loading} className="rounded-full w-14 h-14 p-0 border-2 hover:bg-accent-muted bg-background shadow-xl">
                        <Mic className="w-6 h-6" />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button className="flex-1 py-4 text-base font-bold tracking-tight shadow-xl" onClick={handleSubmitAnswer} disabled={loading || !answer.trim()}>
                    {loading ? <span className="animate-ping bg-white w-2 h-2 rounded-full mr-3"></span> : <Send className="w-5 h-5 mr-2" />}
                    Submit Answer
                  </Button>
                  <Button variant="ghost" onClick={() => setStage(STAGES.SETUP)}>
                    <RotateCcw className="w-4 h-4 mr-2" /> Restart
                  </Button>
                </div>
              </div>
              </div> {/* Close space-y-8 */}

              {/* Webcam Feed Column */}
              <div className="hidden lg:flex flex-col gap-4">
                <div className="rounded-2xl overflow-hidden border border-border shadow-lg">
                  <WebcamFeed />
                </div>
                <div className="bg-card-hover rounded-xl p-4 border border-border text-center">
                  <p className="text-[10px] uppercase tracking-widest font-black text-muted mb-1">Live Feed</p>
                  <p className="text-xs font-medium">Maintain eye contact and smile.</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* FEEDBACK STAGE */}
      {stage === STAGES.FEEDBACK && feedback && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <CheckCircle2 className="text-success w-6 h-6" />
                <h2 className="text-2xl font-bold tracking-tight">AI Evaluation</h2>
              </div>

              <div className="space-y-8">
                <div>
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-muted mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-accent rounded-full"></span> Question
                  </h4>
                  <p className="font-semibold text-lg leading-relaxed">{questions[currentQ]}</p>
                </div>

                <div className="bg-background/50 border border-border p-6 rounded-2xl border-dashed">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-muted mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-muted rounded-full"></span> Your Answer
                  </h4>
                  <p className="text-muted text-sm leading-relaxed">{answer}</p>
                </div>

                {feedback.feedback && (
                  <div className="bg-success/5 border border-success/10 p-6 rounded-2xl">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-success mb-3 flex items-center gap-2">
                       Expert Insight
                    </h4>
                    <p className="text-sm leading-relaxed font-medium">{feedback.feedback}</p>
                  </div>
                )}

                {feedback.followup_question && (
                  <div className="bg-accent/5 border border-accent/20 p-6 rounded-2xl relative overflow-hidden group">
                    <div className="absolute -right-4 -bottom-4 text-accent/5 transform rotate-12 group-hover:scale-110 transition-transform">
                      <Sparkles size={80} />
                    </div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-accent mb-2">Follow-up Incoming</h4>
                    <p className="italic font-bold text-accent">"{feedback.followup_question}"</p>
                  </div>
                )}

                <Button className="w-full py-4 text-lg font-bold group" onClick={handleNext}>
                  {currentQ + 1 < questions.length ? 'Continue to Next Question' : 'View Session Results'}
                  <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="p-8 text-center bg-gradient-to-br from-card to-background border-border shadow-xl">
              <h3 className="text-xs font-black uppercase tracking-widest text-muted mb-6">Expert Rating</h3>
              <div className={cn("text-7xl font-black mb-2 animate-in zoom-in duration-700", getScoreColor(feedback.score))}>
                {feedback.score?.toFixed(1)}
              </div>
              <div className="text-muted text-xs font-bold uppercase tracking-widest mb-8">out of 10.0</div>
              <div className="h-1.5 w-full bg-border rounded-full overflow-hidden mb-8">
                 <div 
                   className={cn("h-full transition-all duration-1000", feedback.score >= 8 ? 'bg-success' : feedback.score >= 5 ? 'bg-warning' : 'bg-danger')} 
                   style={{ width: `${feedback.score * 10}%` }}
                 />
              </div>
              <p className="text-xs text-muted leading-relaxed italic italic">"Based on your depth, clarity, and keyword relevance for the specific role."</p>
            </Card>

            <Card className="p-6 bg-accent-muted border-accent/10">
               <h4 className="text-xs font-bold text-accent uppercase mb-3 flex items-center gap-2">
                 <Clock className="w-3.5 h-3.5" /> Next Steps
               </h4>
               <p className="text-xs font-medium leading-relaxed">Review your mistakes in the sessions tab to see historical growth.</p>
            </Card>
          </div>
        </div>
      )}

      {/* HISTORY STAGE */}
      {stage === STAGES.HISTORY && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
           {allFeedback.length > 0 && (
             <Card className="p-8 border-success/20 bg-gradient-to-r from-card to-card-hover">
                <div className="flex flex-col md:flex-row items-center gap-8">
                  <div className="w-32 h-32 rounded-full border-4 border-success/20 flex items-center justify-center bg-success/5 shadow-inner">
                    <div className="text-center">
                      <div className="text-3xl font-black text-success">
                        {(allFeedback.reduce((s, f) => s + (f.score || 0), 0) / allFeedback.length).toFixed(1)}
                      </div>
                      <div className="text-[10px] font-bold text-muted uppercase">Avg Score</div>
                    </div>
                  </div>
                  <div className="flex-1 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <Badge variant="success" className="mb-2">Session Complete 🎉</Badge>
                        <h2 className="text-2xl font-bold tracking-tight">Outstanding performance!</h2>
                      </div>
                      <Button onClick={() => setStage(STAGES.SETUP)}>Start New Round</Button>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {allFeedback.map((fb, i) => (
                        <div key={i} className={cn("w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xs border border-border", getScoreColor(fb.score))}>
                          {fb.score?.toFixed(0)}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
             </Card>
           )}

           <div className="space-y-4">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <History className="w-5 h-5 text-muted" /> Historical Activity
              </h3>
              {sessions.length === 0 ? (
                <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-border opacity-50">
                   <Mic className="w-12 h-12 mx-auto mb-4 text-muted" />
                   <p className="text-sm font-medium">No sessions recorded yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sessions.map(s => {
                    const avgS = s.answers?.length > 0
                      ? (s.answers.reduce((acc, a) => acc + (a.score || 0), 0) / s.answers.length)
                      : null;
                    return (
                      <Card key={s.id} className="p-5 flex items-center justify-between hover:bg-card-hover cursor-pointer group transition-all">
                        <div className="space-y-1">
                          <h4 className="font-bold tracking-tight group-hover:text-accent transition-colors">{s.job_role}</h4>
                          <div className="flex items-center gap-3 text-xs text-muted font-medium">
                            <span>{s.experience_level}</span>
                            <span className="w-1 h-1 bg-muted/40 rounded-full" />
                            <span>{s.answers?.length || 0} Questions</span>
                          </div>
                        </div>
                        {avgS && (
                          <div className="text-right">
                             <div className={cn("text-xl font-black", getScoreColor(avgS))}>{avgS.toFixed(1)}</div>
                             <div className="text-[10px] font-bold text-muted uppercase">SCORE</div>
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </div>
              )}
           </div>
        </div>
      )}
    </div>
  );
}
