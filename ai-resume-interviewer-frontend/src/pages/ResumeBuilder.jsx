import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Upload, 
  Sparkles, 
  History, 
  Layout, 
  Download, 
  Trash2, 
  Plus, 
  Search,
  CheckCircle2,
  AlertCircle,
  FileDown,
  ChevronRight,
  Briefcase,
  GraduationCap,
  Wrench,
  Layers,
  Target,
  Trophy
} from 'lucide-react';
import { generateResume, listResumes, deleteResume, downloadResume } from '../api/resumeApi';
import api from '../api/axios';
import { Card, Badge, Button } from '../components/ui';
import { cn } from '../utils/cn';

const jobRoles = [
  'Backend Developer', 'Frontend Developer', 'Full Stack Developer',
  'Data Scientist', 'Machine Learning Engineer', 'DevOps Engineer',
  'Product Manager', 'UI/UX Designer', 'Mobile Developer', 'Cloud Engineer',
];

export default function ResumeBuilder() {
  const [form, setForm] = useState({ job_role: '', skills: '', experience: '', education: '', job_description: '', projects: '' });
  const [resumes, setResumes] = useState([]);
  const [generated, setGenerated] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('build'); // 'build' | 'result' | 'history'
  const [buildMode, setBuildMode] = useState('manual'); // 'manual' | 'upload'
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => { fetchResumes(); }, []);

  const fetchResumes = async () => {
    try {
      const res = await listResumes();
      setResumes(res.data);
    } catch { }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setGenerated(null);
    try {
      const res = await generateResume(form);
      setGenerated(res.data);
      fetchResumes();
      setActiveTab('result');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate resume.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a PDF file first.');
      return;
    }
    setError('');
    setLoading(true);
    setGenerated(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setGenerated(res.data);
      fetchResumes();
      setActiveTab('result');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to analyze resume.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resume?')) return;
    try {
      await deleteResume(id);
      setResumes(resumes.filter(r => r.id !== id));
    } catch { }
  };

  const handleDownload = async (id, template = 'modern') => {
    try {
      const res = await downloadResume(id, template);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `resume_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to download PDF.');
    }
  };

  const getScoreColor = (score) => {
    if (!score) return 'text-muted';
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-danger';
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
            <FileText className="text-accent" />
            Resume Intelligence
          </h1>
          <p className="text-muted mt-1">Optimize your profile for high ATS scores and recruiter impact.</p>
        </div>
        
        <div className="bg-card border border-border p-1 rounded-xl flex gap-1 self-start">
          {[
            { id: 'build', label: 'DESIGN', icon: Layout },
            { id: 'result', label: 'PREVIEW', icon: Sparkles },
            { id: 'history', label: 'HISTORY', icon: History }
          ].map((tab) => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2",
                activeTab === tab.id ? "bg-accent text-white shadow-lg shadow-accent/20" : "text-muted hover:text-foreground"
              )}
            >
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* BUILD TAB */}
      {activeTab === 'build' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="p-8 border-accent/10 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 text-accent/5 -mr-4 -mt-4 transform rotate-12">
                <FileText size={160} />
              </div>
              
              <div className="relative z-10">
                <div className="flex justify-between items-center mb-10">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    {buildMode === 'manual' ? <Plus className="text-accent" /> : <Upload className="text-accent" />}
                    {buildMode === 'manual' ? 'Create New Profile' : 'Upload Existing Resume'}
                  </h2>
                  <div className="bg-background border border-border p-1 rounded-lg flex gap-1">
                    <button 
                      onClick={() => setBuildMode('manual')}
                      className={cn("px-3 py-1.5 rounded-md text-[10px] font-black transition-all", buildMode === 'manual' ? "bg-card text-accent shadow-sm" : "hover:bg-card text-muted")}
                    >MANUAL</button>
                    <button 
                      onClick={() => setBuildMode('upload')}
                      className={cn("px-3 py-1.5 rounded-md text-[10px] font-black transition-all", buildMode === 'upload' ? "bg-card text-accent shadow-sm" : "hover:bg-card text-muted")}
                    >UPLOAD PDF</button>
                  </div>
                </div>

                {error && <div className="mb-6 bg-danger/10 border border-danger/20 text-danger p-4 rounded-xl text-sm font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> {error}
                </div>}

                {buildMode === 'manual' ? (
                  <form onSubmit={handleGenerate} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted uppercase tracking-tight flex items-center gap-2">
                          <Briefcase className="w-3 h-3" /> Target Role
                        </label>
                        <select className="w-full bg-background border border-border rounded-xl px-4 py-3 outline-none focus:border-accent transition-colors text-sm font-medium" value={form.job_role} onChange={e => setForm({ ...form, job_role: e.target.value })} required>
                          <option value="">Select job role...</option>
                          {jobRoles.map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted uppercase tracking-tight flex items-center gap-2">
                          <Wrench className="w-3 h-3" /> Core Skills
                        </label>
                        <input className="w-full bg-background border border-border rounded-xl px-4 py-3 outline-none focus:border-accent transition-colors text-sm font-medium" placeholder="React, Node.js, AWS..." value={form.skills} onChange={e => setForm({ ...form, skills: e.target.value })} required />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-muted uppercase tracking-tight flex items-center gap-2">
                        <Layers className="w-3 h-3" /> Professional Experience
                      </label>
                      <textarea className="w-full bg-background border border-border rounded-xl px-4 py-4 min-h-[140px] outline-none focus:border-accent transition-all text-sm font-medium resize-none shadow-inner" placeholder="Detailed accomplishments, metrics, and responsibilities..." value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} required />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted uppercase tracking-tight flex items-center gap-2">
                          <Plus className="w-3 h-3" /> Projects
                        </label>
                        <input className="w-full bg-background border border-border rounded-xl px-4 py-3 outline-none focus:border-accent transition-colors text-sm font-medium" placeholder="Open source, Hackathons..." value={form.projects} onChange={e => setForm({ ...form, projects: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted uppercase tracking-tight flex items-center gap-2">
                          <GraduationCap className="w-3 h-3" /> Education
                        </label>
                        <input className="w-full bg-background border border-border rounded-xl px-4 py-3 outline-none focus:border-accent transition-colors text-sm font-medium" placeholder="University, Major, Year..." value={form.education} onChange={e => setForm({ ...form, education: e.target.value })} />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-muted uppercase tracking-tight flex items-center gap-2">
                        <Search className="w-3 h-3" /> Target Job Description (Optional)
                      </label>
                      <textarea className="w-full bg-background border border-border rounded-xl px-4 py-4 min-h-[100px] outline-none focus:border-accent transition-all text-sm font-medium resize-none shadow-inner" placeholder="Paste the JD here to align your profile for better scores..." value={form.job_description} onChange={e => setForm({ ...form, job_description: e.target.value })} />
                    </div>

                    <Button type="submit" className="w-full py-4 text-base font-bold shadow-xl shadow-accent/20" disabled={loading}>
                      {loading ? <><span className="animate-spin mr-2">⏳</span> AI Architect at work...</> : <><Sparkles className="w-5 h-5 mr-2" /> Build AI-Optimized Profile</>}
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleUpload} className="space-y-8 py-10">
                    <div 
                      className={cn(
                        "border-2 border-dashed rounded-3xl p-16 flex flex-col items-center gap-6 transition-all duration-300 relative group cursor-pointer",
                        selectedFile ? "border-accent bg-accent/5" : "border-border bg-background/50 hover:border-accent hover:bg-accent/5"
                      )}
                    >
                      <input type="file" accept=".pdf" onChange={(e) => setSelectedFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer z-10" title="" />
                      <div className={cn("w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-xl", selectedFile ? "bg-accent text-white scale-110" : "bg-card border border-border text-muted group-hover:bg-accent group-hover:text-white")}>
                        {selectedFile ? <FileText className="w-10 h-10" /> : <Upload className="w-10 h-10" />}
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-bold tracking-tight">
                          {selectedFile ? selectedFile.name : 'Click or Drag PDF'}
                        </p>
                        <p className="text-xs text-muted font-medium mt-1 uppercase tracking-widest">
                          {selectedFile ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB` : 'MAX SIZE 5MB · PDF ONLY'}
                        </p>
                      </div>
                    </div>
                    
                    <Button type="submit" className="w-full py-4 text-lg font-bold shadow-2xl" disabled={loading || !selectedFile}>
                      {loading ? <><span className="animate-pulse mr-2">🔍</span> Analyzing Every Word...</> : <><Search className="w-5 h-5 mr-2" /> Analyze PDF with AI</>}
                    </Button>
                  </form>
                )}
              </div>
            </Card>
          </div>

          <div className="space-y-8">
            <Card className="p-6 bg-gradient-to-br from-card to-background border-border shadow-xl">
               <h3 className="text-xs font-black uppercase tracking-widest text-accent mb-6 flex items-center gap-2">
                 <Sparkles className="w-4 h-4" /> Why AI Builder?
               </h3>
               <div className="space-y-6">
                 {[
                   { title: "ATS Optimization", desc: "Our engine uses NLP to match your resume with complex hiring algorithms.", icon: Target },
                   { title: "Smart Keywords", desc: "Identify missing industry-standard terminology to boost visibility.", icon: Search },
                   { title: "Instant Feedback", desc: "Get a comprehensive score and actionable improvement pointers.", icon: CheckCircle2 }
                 ].map((item, i) => (
                   <div key={i} className="flex gap-4">
                     <div className="shrink-0 p-2 rounded-lg bg-accent/10 text-accent">
                       <item.icon className="w-4 h-4" />
                     </div>
                     <div>
                       <h4 className="text-sm font-bold tracking-tight">{item.title}</h4>
                       <p className="text-xs text-muted mt-1 leading-relaxed">{item.desc}</p>
                     </div>
                   </div>
                 ))}
               </div>
            </Card>

            <div className="p-6 rounded-2xl bg-accent shadow-[0_20px_50px_rgba(99,102,241,0.3)] text-white relative overflow-hidden group">
               <div className="absolute right-0 bottom-0 p-4 opacity-10 transform scale-150 rotate-12 group-hover:rotate-0 transition-transform">
                <Trophy size={80} />
              </div>
               <h4 className="text-xs font-black tracking-widest opacity-70 uppercase mb-2">Pro Tip</h4>
               <p className="text-sm font-bold leading-relaxed mb-4">"Resumes with an ATS score {'>'} 85 get 3x more interview callbacks."</p>
               <button className="text-[10px] font-black underline uppercase tracking-widest cursor-pointer hover:opacity-80 transition-opacity">Learn More</button>
            </div>
          </div>
        </div>
      )}

      {/* RESULT TAB */}
      {activeTab === 'result' && (
        <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
          {!generated ? (
            <div className="text-center py-40 border-2 border-dashed border-border rounded-3xl opacity-50">
              <FileText className="w-16 h-16 mx-auto mb-4 text-muted" />
              <p className="font-bold text-lg">No profile data found.</p>
              <p className="text-xs text-muted uppercase font-black tracking-widest mt-2 px-10">Start in the DESIGN tab to generate your AI-optimized resume.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <Card className="lg:col-span-2 p-0 overflow-hidden border-border bg-[#10101a]">
                  <div className="border-b border-border p-5 flex items-center justify-between bg-card/50">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-danger/20 border border-danger/40" />
                      <div className="w-3 h-3 rounded-full bg-warning/20 border border-warning/40" />
                      <div className="w-3 h-3 rounded-full bg-success/20 border border-success/40" />
                    </div>
                    <Badge variant="default" className="text-[9px]">RESUME_ID: {generated.id}</Badge>
                  </div>
                  <div className="p-10 font-mono text-xs leading-relaxed text-muted/90 whitespace-pre-wrap max-h-[700px] overflow-y-auto">
                    {generated.generated_content}
                  </div>
              </Card>

              <div className="space-y-6">
                 <Card className="p-8 text-center bg-gradient-to-br from-card to-background border-border shadow-2xl relative overflow-hidden group">
                    <div className="absolute inset-0 bg-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                    <h3 className="text-xs font-black uppercase tracking-widest text-muted mb-6">ATS Compatibility</h3>
                    <div className={cn("text-7xl font-black mb-4 transition-all duration-1000", getScoreColor(generated.ats_score))}>
                      {generated.ats_score?.toFixed(0) ?? '—'}<span className="text-xl font-bold opacity-30 text-foreground">%</span>
                    </div>
                    <div className="flex justify-center gap-1 mb-6">
                      {[1,2,3,4,5].map(i => (
                        <div key={i} className={cn("h-1 w-8 rounded-full", i <= (generated.ats_score / 20) ? "bg-accent" : "bg-border")} />
                      ))}
                    </div>
                    <Badge variant={generated.ats_score >= 80 ? 'success' : 'warning'} className="py-1 px-4 text-xs font-black">
                      {generated.ats_score >= 80 ? 'EXCELLENT' : generated.ats_score >= 60 ? 'PASSABLE' : 'CRITICAL'}
                    </Badge>
                 </Card>

                 <Card className="p-6 space-y-6">
                    <div>
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-muted mb-2">TARGET ROLE</h4>
                      <p className="font-bold text-accent">{generated.job_role}</p>
                    </div>
                    <div className="h-px bg-border group-hover:bg-accent/20 transition-colors" />
                    {generated.missing_keywords && (
                      <div className="space-y-3">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-danger mb-2 flex items-center gap-2">
                          <AlertCircle className="w-3 h-3" /> Missing Keywords
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {generated.missing_keywords.split(',').map((kw, i) => (
                            <Badge key={i} className="bg-danger/5 text-danger border-danger/10 text-[9px] lowercase font-medium">{kw.trim()}</Badge>
                          ))}
                        </div>
                      </div>
                    )}
                 </Card>

                 <div className="grid grid-cols-1 gap-3">
                   <Button className="w-full py-4 text-base font-bold shadow-xl" onClick={() => handleDownload(generated.id)}>
                     <Download className="w-5 h-5 mr-2" /> Download PDF
                   </Button>
                   <Button variant="secondary" className="w-full" onClick={() => setActiveTab('build')}>
                     <Plus className="w-4 h-4 mr-2" /> Start Over
                   </Button>
                 </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* HISTORY TAB */}
      {activeTab === 'history' && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
           {resumes.length === 0 ? (
             <div className="text-center py-40 bg-card rounded-3xl border border-dashed border-border opacity-50">
                <History className="w-16 h-16 mx-auto mb-4 text-muted" />
                <p className="font-bold text-lg">No historical data.</p>
                <p className="text-[10px] uppercase font-black tracking-widest mt-2">Build your first profile to see history here.</p>
             </div>
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {resumes.map(r => (
                 <Card key={r.id} className="p-6 hover:bg-card-hover group border-border/40 hover:border-accent/40 transition-all cursor-default relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-6 text-accent/5 -mr-4 -mt-4 transform rotate-12 group-hover:scale-110 transition-transform">
                      <FileDown size={100} />
                    </div>
                    
                    <div className="relative z-10 flex flex-col h-full">
                      <div className="flex justify-between items-start mb-6">
                        <Badge variant="accent" className="text-[8px] px-1.5 py-0.5">#{r.id}</Badge>
                        <div className={cn("text-2xl font-black", getScoreColor(r.ats_score))}>
                          {r.ats_score?.toFixed(0)}<span className="text-[10px] font-bold opacity-40 ml-0.5">%</span>
                        </div>
                      </div>

                      <h4 className="text-lg font-extrabold tracking-tight mb-1 group-hover:text-accent transition-colors">{r.job_role}</h4>
                      <p className="text-[10px] text-muted font-bold uppercase tracking-widest mb-6 whitespace-nowrap overflow-hidden text-ellipsis">
                        {new Date(r.created_at).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                      </p>

                      <div className="mt-auto pt-6 flex items-center justify-between border-t border-border/50">
                        <div className="flex gap-2">
                           <button onClick={() => handleDelete(r.id)} className="p-2.5 rounded-lg bg-danger/5 text-danger border border-danger/10 hover:bg-danger hover:text-white transition-all shadow-sm">
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDownload(r.id)} className="p-2.5 rounded-lg bg-accent/5 text-accent border border-accent/10 hover:bg-accent hover:text-white transition-all shadow-sm">
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                        <button 
                          onClick={() => { setGenerated(r); setActiveTab('result'); }}
                          className="flex items-center gap-1.5 text-[10px] font-black text-muted hover:text-foreground transition-colors uppercase tracking-widest group"
                        >
                          View Report <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </button>
                      </div>
                    </div>
                 </Card>
               ))}
             </div>
           )}
        </div>
      )}
    </div>
  );
}
