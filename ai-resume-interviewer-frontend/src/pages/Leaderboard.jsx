import React, { useState, useEffect } from 'react';
import { 
  Trophy, 
  Target, 
  Award, 
  Flame, 
  Filter,
  User,
  Star,
  Zap,
  TrendingUp,
  Search
} from 'lucide-react';
import { getLeaderboard, getTopicLeaderboard } from '../api/leaderboardApi';
import { Card, Badge, Button } from '../components/ui';
import { cn } from '../utils/cn';

const topics = ['Arrays', 'Strings', 'Linked List', 'Stack', 'Queue', 'Trees', 'Graphs', 'DP', 'SQL', 'OOP'];

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState('Global');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchLeaderboard();
  }, [selectedTopic]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const res = selectedTopic === 'Global' 
        ? await getLeaderboard() 
        : await getTopicLeaderboard(selectedTopic);
      setLeaderboard(res.data);
    } catch (err) {
      console.error('Failed to fetch leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const filteredLeaderboard = leaderboard.filter(item => 
    item.full_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gradient-to-br from-warning to-accent rounded-2xl flex items-center justify-center text-white shadow-xl shadow-warning/20">
            <Trophy size={32} />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight">Global Leaderboard</h1>
            <p className="text-muted mt-1 font-medium">Rankings based on coding challenge performance and accuracy.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-card border border-border p-1 rounded-xl flex gap-1 shadow-sm">
            <button 
              onClick={() => setSelectedTopic('Global')}
              className={cn(
                "px-4 py-2 rounded-lg text-xs font-bold transition-all",
                selectedTopic === 'Global' ? "bg-accent text-white shadow-lg shadow-accent/20" : "text-muted hover:text-foreground"
              )}
            >
              GLOBAL
            </button>
            <div className="w-px h-4 bg-border my-auto mx-1" />
            <select 
              className="bg-transparent text-xs font-bold px-2 py-1 outline-none text-muted"
              value={selectedTopic === 'Global' ? '' : selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value || 'Global')}
            >
              <option value="">ALL TOPICS</option>
              {topics.map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Top 3 Podium */}
      {filteredLeaderboard.length >= 3 && selectedTopic === 'Global' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-12 pb-8">
          {/* 2nd Place */}
          <div className="order-2 md:order-1 h-fit">
            <Card className="p-6 text-center border-border/40 relative group hover:-translate-y-2 transition-all duration-300">
              <div className="absolute -top-10 left-1/2 -translate-x-1/2">
                <div className="w-20 h-20 rounded-full border-4 border-slate-300 bg-background overflow-hidden relative shadow-xl">
                  <div className="absolute inset-0 bg-slate-400/10 flex items-center justify-center">
                    <User size={32} className="text-slate-400" />
                  </div>
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-slate-400 text-white w-8 h-8 rounded-full flex items-center justify-center font-black text-sm border-2 border-background">2</div>
              </div>
              <div className="mt-10">
                <h3 className="font-bold text-lg truncate">{filteredLeaderboard[1].full_name}</h3>
                <div className="flex items-center justify-center gap-1 text-slate-400 font-bold text-sm mt-1">
                  <Flame size={14} /> {filteredLeaderboard[1].total_score} PTS
                </div>
              </div>
            </Card>
          </div>

          {/* 1st Place */}
          <div className="order-1 md:order-2 h-fit">
            <Card className="p-8 text-center border-warning/30 bg-gradient-to-b from-warning/5 to-transparent relative group hover:-translate-y-4 transition-all duration-500 shadow-2xl shadow-warning/10">
              <div className="absolute -top-14 left-1/2 -translate-x-1/2">
                <div className="w-28 h-28 rounded-full border-4 border-warning bg-background overflow-hidden relative shadow-2xl">
                  <div className="absolute inset-0 bg-warning/10 flex items-center justify-center">
                    <User size={48} className="text-warning" />
                  </div>
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-warning text-white w-10 h-10 rounded-full flex items-center justify-center font-black text-lg border-2 border-background shadow-lg">1</div>
                <div className="absolute -top-4 -right-2 text-warning animate-bounce">
                  <Award size={32} />
                </div>
              </div>
              <div className="mt-14">
                <h3 className="font-bold text-2xl truncate">{filteredLeaderboard[0].full_name}</h3>
                <div className="flex items-center justify-center gap-1 text-warning font-black text-lg mt-1">
                  <Flame size={20} /> {filteredLeaderboard[0].total_score} PTS
                </div>
                <div className="mt-4 flex justify-center gap-2">
                  <Badge variant="warning">{filteredLeaderboard[0].questions_solved} Solved</Badge>
                  <Badge variant="accent">{filteredLeaderboard[0].avg_accuracy}% Acc</Badge>
                </div>
              </div>
            </Card>
          </div>

          {/* 3rd Place */}
          <div className="order-3 md:order-3 h-fit">
            <Card className="p-6 text-center border-border/40 relative group hover:-translate-y-2 transition-all duration-300">
              <div className="absolute -top-10 left-1/2 -translate-x-1/2">
                <div className="w-20 h-20 rounded-full border-4 border-orange-300 bg-background overflow-hidden relative shadow-xl">
                  <div className="absolute inset-0 bg-orange-400/10 flex items-center justify-center">
                    <User size={32} className="text-orange-400" />
                  </div>
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-orange-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-black text-sm border-2 border-background">3</div>
              </div>
              <div className="mt-10">
                <h3 className="font-bold text-lg truncate">{filteredLeaderboard[2].full_name}</h3>
                <div className="flex items-center justify-center gap-1 text-orange-500 font-bold text-sm mt-1">
                  <Flame size={14} /> {filteredLeaderboard[2].total_score} PTS
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Main Table */}
      <Card className="overflow-hidden border-border/50">
        <div className="p-6 border-b border-border bg-card-hover flex flex-col md:flex-row justify-between gap-4 items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center text-accent">
              <TrendingUp size={20} />
            </div>
            <div>
              <h3 className="font-bold text-lg">{selectedTopic === 'Global' ? 'Global Ranking' : `${selectedTopic} Masters`}</h3>
              <p className="text-xs text-muted font-medium">Updated in real-time based on your activity.</p>
            </div>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search candidate..." 
              className="w-full bg-background border border-border rounded-xl pl-10 pr-4 py-2 text-sm outline-none focus:border-accent transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-background text-[10px] font-black uppercase tracking-widest text-muted border-b border-border">
              <tr>
                <th className="px-6 py-4">Rank</th>
                <th className="px-6 py-4">Candidate</th>
                <th className="px-6 py-4">Questions</th>
                <th className="px-6 py-4">Accuracy</th>
                <th className="px-6 py-4 text-right">Total Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-20 text-center">
                    <div className="spinner w-8 h-8 mx-auto border-2 border-accent border-t-transparent rounded-full animate-spin" />
                    <p className="text-xs font-bold text-muted mt-4 uppercase tracking-widest">Recalculating Ranks...</p>
                  </td>
                </tr>
              ) : filteredLeaderboard.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-20 text-center">
                    <p className="text-muted font-medium">No activity recorded for this section yet.</p>
                  </td>
                </tr>
              ) : (
                filteredLeaderboard.map((row, i) => (
                  <tr key={row.user_id} className="hover:bg-card-hover transition-colors group">
                    <td className="px-6 py-4">
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm border-2",
                        i === 0 ? "bg-warning/10 border-warning text-warning" : 
                        i === 1 ? "bg-slate-400/10 border-slate-400 text-slate-400" :
                        i === 2 ? "bg-orange-400/10 border-orange-400 text-orange-400" :
                        "bg-background border-border text-muted"
                      )}>
                        {i + 1}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent group-hover:scale-110 transition-transform">
                          <User size={18} />
                        </div>
                        <div>
                          <p className="font-bold text-foreground">{row.full_name}</p>
                          <p className="text-[10px] text-muted font-black uppercase tracking-widest">Candidate</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Star size={14} className="text-accent" />
                        <span className="font-bold text-sm">{row.questions_solved} Solved</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-24">
                        <div className="flex justify-between text-[10px] font-bold mb-1">
                          <span>{row.avg_accuracy}%</span>
                        </div>
                        <div className="h-1.5 bg-background rounded-full overflow-hidden border border-border">
                          <div 
                            className={cn(
                              "h-full transition-all duration-1000",
                              row.avg_accuracy >= 80 ? 'bg-success' : row.avg_accuracy >= 50 ? 'bg-warning' : 'bg-danger'
                            )}
                            style={{ width: `${row.avg_accuracy}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex flex-col items-end">
                        <span className="text-xl font-black text-foreground">{row.total_score}</span>
                        <span className="text-[8px] font-black uppercase tracking-widest text-muted">Points</span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6 bg-accent-muted border-accent/10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-accent shadow-sm">
              <Zap size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted">Avg Difficulty</p>
              <h4 className="text-xl font-bold">Medium</h4>
            </div>
          </div>
        </Card>
        <Card className="p-6 bg-success/5 border-success/10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-success shadow-sm">
              <Award size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted">Success Rate</p>
              <h4 className="text-xl font-bold">68%</h4>
            </div>
          </div>
        </Card>
        <Card className="p-6 bg-warning/5 border-warning/10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-warning shadow-sm">
              <Flame size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted">Daily Peak</p>
              <h4 className="text-xl font-bold">4.2k pts</h4>
            </div>
          </div>
        </Card>
        <Card className="p-6 bg-card border-border/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-accent/5 rounded-xl flex items-center justify-center text-muted shadow-sm">
              <Target size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted">Total Solved</p>
              <h4 className="text-xl font-bold">12.5k</h4>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
