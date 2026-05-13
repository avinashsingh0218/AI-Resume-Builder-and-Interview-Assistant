import React, { useState, useEffect } from 'react';
import {
  Trophy, User, Flame, Search, Download, Medal,
  TrendingUp, Calendar, Filter, Star, Target, Zap
} from 'lucide-react';
import { getMockLeaderboard, downloadLeaderboardCSV, downloadLeaderboardPDF } from '../api/mockLeaderboardApi';
import { Card, Badge, Button } from '../components/ui';
import { cn } from '../utils/cn';

const MOCK_TYPES = ['All', 'Mock 1', 'Mock 2'];

function triggerDownload(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
}

export default function MockLeaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [selectedType, setSelectedType] = useState('All');
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchLeaderboard();
  }, [selectedType]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const res = await getMockLeaderboard(selectedType);
      setLeaderboard(res.data);
    } catch (err) {
      console.error('Failed to fetch mock leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCSV = async () => {
    setDownloading('csv');
    try {
      const res = await downloadLeaderboardCSV(selectedType);
      const filename = `mock_leaderboard${selectedType !== 'All' ? '_' + selectedType.replace(' ', '_') : ''}.csv`;
      triggerDownload(res.data, filename);
    } catch (err) {
      console.error('Download failed');
    } finally {
      setDownloading('');
    }
  };

  const handleDownloadPDF = async () => {
    setDownloading('pdf');
    try {
      const res = await downloadLeaderboardPDF(selectedType);
      const filename = `mock_leaderboard${selectedType !== 'All' ? '_' + selectedType.replace(' ', '_') : ''}.pdf`;
      triggerDownload(res.data, filename);
    } catch (err) {
      console.error('Download failed');
    } finally {
      setDownloading('');
    }
  };

  const filtered = leaderboard.filter(r =>
    r.full_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRankBg = (i) => {
    if (i === 0) return 'bg-warning/10 border-warning text-warning';
    if (i === 1) return 'bg-slate-400/10 border-slate-400 text-slate-400';
    if (i === 2) return 'bg-orange-400/10 border-orange-400 text-orange-400';
    return 'bg-background border-border text-muted';
  };

  const getScoreColor = (score) => {
    if (score >= 8) return 'text-success';
    if (score >= 6) return 'text-warning';
    return 'text-danger';
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-700">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gradient-to-br from-accent to-purple-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-accent/20">
            <Medal size={32} />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight">Mock Leaderboard</h1>
            <p className="text-muted mt-1 font-medium">Rankings based on mock interview performance.</p>
          </div>
        </div>

        {/* Download Buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="gap-2 text-xs font-bold"
            onClick={handleDownloadCSV}
            disabled={!!downloading}
          >
            <Download className="w-4 h-4" />
            {downloading === 'csv' ? 'Downloading...' : 'CSV'}
          </Button>
          <Button
            variant="outline"
            className="gap-2 text-xs font-bold"
            onClick={handleDownloadPDF}
            disabled={!!downloading}
          >
            <Download className="w-4 h-4" />
            {downloading === 'pdf' ? 'Downloading...' : 'PDF'}
          </Button>
        </div>
      </div>

      {/* Mock Type Filter Tabs */}
      <div className="flex items-center gap-2">
        <Filter className="w-4 h-4 text-muted" />
        <div className="bg-card border border-border p-1 rounded-xl flex gap-1 shadow-sm">
          {MOCK_TYPES.map(type => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={cn(
                'px-5 py-2 rounded-lg text-xs font-bold transition-all',
                selectedType === type
                  ? 'bg-accent text-white shadow-lg shadow-accent/20'
                  : 'text-muted hover:text-foreground'
              )}
            >
              {type.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 Podium — only show for all types when enough data */}
      {!loading && filtered.length >= 3 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-12 pb-8">

          {/* 2nd Place */}
          <div className="order-2 md:order-1 h-fit">
            <Card className="p-6 text-center border-border/40 relative group hover:-translate-y-2 transition-all duration-300">
              <div className="absolute -top-10 left-1/2 -translate-x-1/2">
                <div className="w-20 h-20 rounded-full border-4 border-slate-300 bg-background overflow-hidden relative shadow-xl flex items-center justify-center">
                  <User size={32} className="text-slate-400" />
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-slate-400 text-white w-8 h-8 rounded-full flex items-center justify-center font-black text-sm border-2 border-background">2</div>
              </div>
              <div className="mt-10">
                <h3 className="font-bold text-lg truncate">{filtered[1].full_name}</h3>
                <p className="text-[10px] text-muted font-bold uppercase tracking-widest">{filtered[1].mock_type}</p>
                <div className={cn("text-2xl font-black mt-2", getScoreColor(filtered[1].best_score))}>
                  {filtered[1].best_score.toFixed(1)}
                </div>
                <p className="text-[10px] text-muted mt-1">{filtered[1].total_attempts} attempts</p>
              </div>
            </Card>
          </div>

          {/* 1st Place */}
          <div className="order-1 md:order-2 h-fit">
            <Card className="p-8 text-center border-warning/30 bg-gradient-to-b from-warning/5 to-transparent relative group hover:-translate-y-4 transition-all duration-500 shadow-2xl shadow-warning/10">
              <div className="absolute -top-14 left-1/2 -translate-x-1/2">
                <div className="w-28 h-28 rounded-full border-4 border-warning bg-background overflow-hidden relative shadow-2xl flex items-center justify-center">
                  <User size={48} className="text-warning" />
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-warning text-white w-10 h-10 rounded-full flex items-center justify-center font-black text-lg border-2 border-background shadow-lg">1</div>
                <div className="absolute -top-4 -right-2 text-warning animate-bounce">
                  <Trophy size={32} />
                </div>
              </div>
              <div className="mt-14">
                <h3 className="font-bold text-2xl truncate">{filtered[0].full_name}</h3>
                <p className="text-[10px] text-muted font-bold uppercase tracking-widest mt-1">{filtered[0].mock_type}</p>
                <div className={cn("text-4xl font-black mt-3", getScoreColor(filtered[0].best_score))}>
                  {filtered[0].best_score.toFixed(1)}
                </div>
                <div className="mt-4 flex justify-center gap-2 flex-wrap">
                  <Badge variant="warning">{filtered[0].total_attempts} Attempts</Badge>
                  <Badge variant="accent">{filtered[0].avg_score.toFixed(1)} Avg</Badge>
                </div>
              </div>
            </Card>
          </div>

          {/* 3rd Place */}
          <div className="order-3 h-fit">
            <Card className="p-6 text-center border-border/40 relative group hover:-translate-y-2 transition-all duration-300">
              <div className="absolute -top-10 left-1/2 -translate-x-1/2">
                <div className="w-20 h-20 rounded-full border-4 border-orange-300 bg-background overflow-hidden relative shadow-xl flex items-center justify-center">
                  <User size={32} className="text-orange-400" />
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-orange-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-black text-sm border-2 border-background">3</div>
              </div>
              <div className="mt-10">
                <h3 className="font-bold text-lg truncate">{filtered[2].full_name}</h3>
                <p className="text-[10px] text-muted font-bold uppercase tracking-widest">{filtered[2].mock_type}</p>
                <div className={cn("text-2xl font-black mt-2", getScoreColor(filtered[2].best_score))}>
                  {filtered[2].best_score.toFixed(1)}
                </div>
                <p className="text-[10px] text-muted mt-1">{filtered[2].total_attempts} attempts</p>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Main Leaderboard Table */}
      <Card className="overflow-hidden border-border/50">
        <div className="p-6 border-b border-border bg-card-hover flex flex-col md:flex-row justify-between gap-4 items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center text-accent">
              <TrendingUp size={20} />
            </div>
            <div>
              <h3 className="font-bold text-lg">
                {selectedType === 'All' ? 'Global Mock Rankings' : `${selectedType} Rankings`}
              </h3>
              <p className="text-xs text-muted font-medium">Ranked by best interview score.</p>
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
                <th className="px-6 py-4">Mock Type</th>
                <th className="px-6 py-4">Best Score</th>
                <th className="px-6 py-4">Avg Score</th>
                <th className="px-6 py-4">Attempts</th>
                <th className="px-6 py-4 text-right">Last Attempt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-20 text-center">
                    <div className="w-8 h-8 mx-auto border-2 border-accent border-t-transparent rounded-full animate-spin" />
                    <p className="text-xs font-bold text-muted mt-4 uppercase tracking-widest">Loading Rankings...</p>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-20 text-center">
                    <Medal className="w-12 h-12 mx-auto mb-4 text-muted/30" />
                    <p className="text-muted font-medium">No mock interview data yet. Complete an interview to appear here!</p>
                  </td>
                </tr>
              ) : (
                filtered.map((row, i) => (
                  <tr key={`${row.user_id}-${row.mock_type}`} className="hover:bg-card-hover transition-colors group">
                    <td className="px-6 py-4">
                      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm border-2", getRankBg(i))}>
                        {i + 1}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent group-hover:scale-110 transition-transform">
                          <User size={18} />
                        </div>
                        <p className="font-bold">{row.full_name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "text-xs font-bold px-3 py-1 rounded-lg border",
                        row.mock_type === 'Mock 1'
                          ? 'text-accent bg-accent/10 border-accent/20'
                          : 'text-purple-400 bg-purple-400/10 border-purple-400/20'
                      )}>
                        {row.mock_type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn("text-xl font-black", getScoreColor(row.best_score))}>
                        {row.best_score.toFixed(1)}
                        <span className="text-xs text-muted font-bold ml-1">/10</span>
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-sm">{row.avg_score.toFixed(1)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <Star size={12} className="text-warning" />
                        <span className="font-bold text-sm">{row.total_attempts}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 text-xs text-muted font-medium">
                        <Calendar size={12} />
                        {new Date(row.latest_attempt).toLocaleDateString()}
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 bg-accent-muted border-accent/10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-accent shadow-sm">
              <Target size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted">Total Participants</p>
              <h4 className="text-xl font-bold">{filtered.length}</h4>
            </div>
          </div>
        </Card>
        <Card className="p-6 bg-success/5 border-success/10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-success shadow-sm">
              <Flame size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted">Top Score</p>
              <h4 className="text-xl font-bold">
                {filtered.length > 0 ? `${filtered[0].best_score.toFixed(1)}/10` : '—'}
              </h4>
            </div>
          </div>
        </Card>
        <Card className="p-6 bg-warning/5 border-warning/10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-warning shadow-sm">
              <Zap size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted">Avg Score</p>
              <h4 className="text-xl font-bold">
                {filtered.length > 0
                  ? `${(filtered.reduce((s, r) => s + r.avg_score, 0) / filtered.length).toFixed(1)}/10`
                  : '—'}
              </h4>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
