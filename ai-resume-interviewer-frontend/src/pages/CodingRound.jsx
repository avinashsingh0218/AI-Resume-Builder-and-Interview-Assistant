import React, { useState, useEffect, useCallback } from 'react';
import {
  Code2, ChevronRight, ChevronLeft, Filter,
  BookOpen, Tag, Zap, CheckCircle2, Circle, RotateCcw, Eye, EyeOff
} from 'lucide-react';
import { getQuestions, getTopics, recordAttempt } from '../api/codingApi';
import { Card, Badge, Button } from '../components/ui';
import { cn } from '../utils/cn';

const TOPICS = ['Arrays','Strings','Linked List','Stack','Queue','Trees','Graphs','DP','SQL','OOP'];
const DIFFICULTIES = ['Easy','Medium','Hard'];

const DIFF_COLOR = {
  Easy:   'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  Medium: 'text-amber-400  bg-amber-400/10  border-amber-400/20',
  Hard:   'text-red-400    bg-red-400/10    border-red-400/20',
};

const TOPIC_ICONS = {
  Arrays:'🧮', Strings:'🔤', 'Linked List':'🔗',
  Stack:'📚', Queue:'🚦', Trees:'🌳',
  Graphs:'🕸️', DP:'🧬', SQL:'🗄️', OOP:'🏗️',
};

export default function CodingRound() {
  const [questions, setQuestions]       = useState([]);
  const [topics, setTopics]             = useState(TOPICS);
  const [selectedTopic, setTopic]       = useState('');
  const [selectedDiff, setDiff]         = useState('');
  const [activeIdx, setActiveIdx]       = useState(0);
  const [showAnswer, setShowAnswer]     = useState(false);
  const [solved, setSolved]             = useState({});
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState('');
  const [userCode, setUserCode]         = useState('');

  /* ── fetch topics list once ── */
  useEffect(() => {
    getTopics()
      .then(r => { if (r.data?.length) setTopics(r.data); })
      .catch(() => {});
  }, []);

  /* ── fetch questions whenever filters change ── */
  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    setError('');
    setActiveIdx(0);
    setShowAnswer(false);
    setUserCode('');
    try {
      const res = await getQuestions(selectedTopic || undefined, selectedDiff || undefined);
      setQuestions(res.data);
    } catch {
      setError('Could not load questions. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, [selectedTopic, selectedDiff]);

  useEffect(() => { fetchQuestions(); }, [fetchQuestions]);

  /* ── sync starter code when question changes ── */
  useEffect(() => {
    if (questions[activeIdx]) {
      setUserCode(questions[activeIdx].starter_code || '');
      setShowAnswer(false);
    }
  }, [activeIdx, questions]);

  const current = questions[activeIdx];
  const progress = questions.length ? Math.round((Object.keys(solved).length / questions.length) * 100) : 0;

  const toggleSolved = async (q) => {
    const isSolving = !solved[q.id];
    setSolved(prev => ({ ...prev, [q.id]: isSolving }));
    
    if (isSolving) {
      try {
        await recordAttempt({
          question_id: q.id,
          code_submitted: userCode,
          status: 'Solved',
          score: q.difficulty === 'Hard' ? 10 : q.difficulty === 'Medium' ? 7 : 4,
          time_taken: 0 // Could add a timer later
        });
      } catch (err) {
        console.error('Failed to record attempt');
      }
    }
  };

  const goPrev = () => { if (activeIdx > 0) setActiveIdx(i => i - 1); };
  const goNext = () => { if (activeIdx < questions.length - 1) setActiveIdx(i => i + 1); };

  return (
    <div className="max-w-6xl mx-auto space-y-8">

      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
            <Code2 className="text-accent" />
            Coding Round
          </h1>
          <p className="text-muted mt-1">
            Section-wise question bank — {questions.length} questions loaded.
          </p>
        </div>

        {/* Progress pill */}
        <div className="bg-card border border-border rounded-2xl px-6 py-3 flex items-center gap-4 min-w-[220px]">
          <div className="flex-1">
            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-muted mb-1">
              <span>Progress</span><span>{Object.keys(solved).length}/{questions.length}</span>
            </div>
            <div className="h-2 bg-background rounded-full overflow-hidden">
              <div
                className="h-full bg-accent transition-all duration-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          <span className="text-2xl font-black text-accent">{progress}%</span>
        </div>
      </div>

      {/* ── Filters ── */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4 text-xs font-black uppercase tracking-widest text-muted">
          <Filter className="w-3.5 h-3.5" /> Filters
        </div>
        <div className="space-y-4">
          {/* Topic pills */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setTopic('')}
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-bold border transition-all',
                selectedTopic === '' ? 'bg-accent text-white border-accent' : 'border-border text-muted hover:border-accent hover:text-accent'
              )}
            >All Topics</button>
            {topics.map(t => (
              <button
                key={t}
                onClick={() => setTopic(t)}
                className={cn(
                  'px-3 py-1.5 rounded-xl text-xs font-bold border transition-all',
                  selectedTopic === t ? 'bg-accent text-white border-accent' : 'border-border text-muted hover:border-accent hover:text-accent'
                )}
              >
                {TOPIC_ICONS[t] || '📌'} {t}
              </button>
            ))}
          </div>
          {/* Difficulty pills */}
          <div className="flex gap-2">
            <button
              onClick={() => setDiff('')}
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-bold border transition-all',
                selectedDiff === '' ? 'bg-accent text-white border-accent' : 'border-border text-muted hover:border-accent hover:text-accent'
              )}
            >All Levels</button>
            {DIFFICULTIES.map(d => (
              <button
                key={d}
                onClick={() => setDiff(d)}
                className={cn(
                  'px-3 py-1.5 rounded-xl text-xs font-bold border transition-all',
                  selectedDiff === d ? 'bg-accent text-white border-accent shadow-lg shadow-accent/20' : `border-border ${DIFF_COLOR[d]}`
                )}
              >{d}</button>
            ))}
          </div>
        </div>
      </Card>

      {/* ── Loading / Error / Empty ── */}
      {loading && (
        <div className="flex items-center justify-center py-24">
          <div className="spinner w-10 h-10 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      {error && !loading && (
        <div className="bg-danger/10 border border-danger/20 text-danger p-4 rounded-xl text-sm font-medium">{error}</div>
      )}
      {!loading && !error && questions.length === 0 && (
        <div className="text-center py-24 bg-card rounded-2xl border border-dashed border-border opacity-50">
          <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted" />
          <p className="font-medium">No questions found for this filter.</p>
        </div>
      )}

      {/* ── Main split layout ── */}
      {!loading && current && (
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">

          {/* Left — question list */}
          <Card className="p-0 overflow-hidden h-fit max-h-[70vh] overflow-y-auto">
            <div className="px-4 py-3 border-b border-border bg-card-hover sticky top-0">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted">
                Question List ({questions.length})
              </p>
            </div>
            <ul>
              {questions.map((q, i) => (
                <li key={q.id}>
                  <button
                    onClick={() => setActiveIdx(i)}
                    className={cn(
                      'w-full text-left px-4 py-3 flex items-start gap-3 border-b border-border/50 transition-all',
                      i === activeIdx ? 'bg-accent/10 border-l-2 border-l-accent' : 'hover:bg-card-hover'
                    )}
                  >
                    <span className="mt-0.5 shrink-0">
                      {solved[q.id]
                        ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        : <Circle className="w-4 h-4 text-muted" />}
                    </span>
                    <div className="min-w-0">
                      <p className={cn('text-xs font-bold truncate', i === activeIdx ? 'text-accent' : '')}>
                        {i + 1}. {q.question.slice(0, 55)}{q.question.length > 55 ? '…' : ''}
                      </p>
                      <span className={cn('text-[10px] font-bold px-1.5 py-0.5 rounded-md border', DIFF_COLOR[q.difficulty])}>
                        {q.difficulty}
                      </span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          {/* Right — question detail */}
          <div className="space-y-5">

            {/* Nav bar */}
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={goPrev} disabled={activeIdx === 0} className="px-3 py-2">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-xs font-black text-muted uppercase tracking-widest flex-1 text-center">
                {activeIdx + 1} / {questions.length}
              </span>
              <Button variant="outline" onClick={goNext} disabled={activeIdx === questions.length - 1} className="px-3 py-2">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            {/* Question card */}
            <Card className="p-8 space-y-6">
              {/* Meta */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xl">{TOPIC_ICONS[current.topic] || '📌'}</span>
                <span className="text-xs font-black uppercase tracking-widest text-muted bg-card-hover px-3 py-1 rounded-lg">
                  {current.topic}
                </span>
                <span className={cn('text-xs font-bold px-3 py-1 rounded-lg border', DIFF_COLOR[current.difficulty])}>
                  {current.difficulty}
                </span>
                {current.tags?.map(tag => (
                  <span key={tag} className="flex items-center gap-1 text-[10px] text-muted font-bold bg-background px-2 py-1 rounded-lg border border-border">
                    <Tag className="w-3 h-3" />{tag}
                  </span>
                ))}
              </div>

              {/* Question text */}
              <div>
                <h2 className="text-xl font-bold leading-relaxed tracking-tight">{current.question}</h2>
              </div>

              {/* Starter code */}
              {current.starter_code && (
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted mb-2 flex items-center gap-2">
                    <Zap className="w-3 h-3" /> Starter Code
                  </p>
                  <textarea
                    value={userCode}
                    onChange={e => setUserCode(e.target.value)}
                    spellCheck={false}
                    className="w-full bg-background border border-border rounded-xl p-4 font-mono text-sm min-h-[180px] resize-y outline-none focus:border-accent transition-colors"
                  />
                </div>
              )}

              {/* Test cases */}
              {current.test_cases?.length > 0 && (
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted mb-3">
                    Test Cases
                  </p>
                  <div className="grid gap-2">
                    {current.test_cases.map((tc, i) => (
                      <div key={i} className="bg-background border border-border rounded-xl px-4 py-3 font-mono text-xs flex gap-4">
                        <span className="text-muted font-bold min-w-[60px]">Input:</span>
                        <span className="text-foreground">{tc.input}</span>
                        <span className="text-muted font-bold ml-auto min-w-[60px] text-right">→ {tc.output}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex flex-wrap gap-3 pt-2 border-t border-border">
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={() => setShowAnswer(s => !s)}
                >
                  {showAnswer ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  {showAnswer ? 'Hide Answer' : 'Show Answer'}
                </Button>
                <Button
                  variant={solved[current.id] ? 'outline' : 'default'}
                  className="gap-2"
                  onClick={() => toggleSolved(current)}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {solved[current.id] ? 'Mark Unsolved' : 'Mark as Solved'}
                </Button>
                <Button variant="ghost" className="gap-2" onClick={() => setUserCode(current.starter_code || '')}>
                  <RotateCcw className="w-4 h-4" /> Reset Code
                </Button>
              </div>
            </Card>

            {/* Answer reveal */}
            {showAnswer && current.expected_answer && (
              <Card className="p-6 border-emerald-500/20 bg-emerald-500/5 space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Expected Answer / Approach
                </p>
                <pre className="text-sm leading-relaxed whitespace-pre-wrap font-mono text-foreground">
                  {current.expected_answer}
                </pre>
              </Card>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
