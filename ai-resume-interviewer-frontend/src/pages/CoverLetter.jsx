import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Send, 
  CheckCircle2, 
  AlertCircle,
  FileSignature
} from 'lucide-react';
import { Card, Button } from '../components/ui';
import { listResumes, generateCoverLetter, downloadCoverLetter } from '../api/coverLetterApi';
import { cn } from '../utils/cn';

export default function CoverLetter() {
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [generatedLetter, setGeneratedLetter] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    listResumes().then(res => setResumes(res.data)).catch(() => {});
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedResume || !jobDescription.trim()) {
      setError('Please select a resume and paste the job description.');
      return;
    }
    
    setError('');
    setLoading(true);
    try {
      const resume = resumes.find(r => r.id === parseInt(selectedResume));
      const res = await generateCoverLetter({
        resume_id: parseInt(selectedResume),
        job_role: resume?.job_role || 'Professional',
        job_description: jobDescription
      });
      setGeneratedLetter(res.data);
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (typeof detail === 'object') {
        setError(JSON.stringify(detail));
      } else {
        setError(detail || 'Failed to generate cover letter.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!generatedLetter) return;
    try {
      const res = await downloadCoverLetter(generatedLetter.id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `cover_letter_${generatedLetter.id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError('Failed to download PDF.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
          <FileSignature className="text-accent" />
          Cover Letter Generator
        </h1>
        <p className="text-muted mt-1">Generate highly tailored cover letters based on your resume and target job.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-8 border-accent/20">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <FileText className="w-5 h-5 text-accent" />
            Input Details
          </h2>

          {error && (
            <div className="mb-6 p-4 bg-danger/10 border border-danger/20 rounded-xl text-danger text-sm font-bold flex items-center gap-3">
               <AlertCircle className="w-5 h-5 shrink-0" />
               {error}
            </div>
          )}

          <form onSubmit={handleGenerate} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-muted ml-1 lowercase tracking-tight">
                Select Base Resume
              </label>
              <select 
                className="w-full bg-background border border-border rounded-xl px-4 py-3 outline-none focus:border-accent transition-colors" 
                value={selectedResume} 
                onChange={e => setSelectedResume(e.target.value)} 
              >
                <option value="">Select a saved resume...</option>
                {resumes.map(r => (
                  <option key={r.id} value={r.id}>{r.job_role} - Score: {r.ats_score.toFixed(1)}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-muted ml-1 lowercase tracking-tight">
                Target Job Description
              </label>
              <textarea 
                className="w-full bg-background border border-border rounded-xl px-4 py-3 outline-none focus:border-accent transition-all text-sm font-medium resize-none min-h-[200px]" 
                placeholder="Paste the job description you are applying for..."
                value={jobDescription}
                onChange={e => setJobDescription(e.target.value)}
              />
            </div>

            <Button type="submit" className="w-full py-4 text-base font-bold shadow-xl" disabled={loading}>
              {loading ? (
                <div className="flex items-center gap-3">
                   <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                   Generating...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                   <Send className="w-5 h-5" />
                   Generate Cover Letter
                </div>
              )}
            </Button>
          </form>
        </Card>

        <Card className="p-8 bg-card-hover border-border relative">
           <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-success" />
            Generated Output
          </h2>
          
          {generatedLetter ? (
            <div className="space-y-6 animate-in slide-in-from-bottom-4">
               <div className="bg-background border border-border rounded-2xl p-6 min-h-[300px] text-sm leading-relaxed whitespace-pre-wrap font-medium">
                  {generatedLetter.generated_content}
               </div>
               <Button className="w-full py-4 bg-success hover:bg-success/90 shadow-success/20 shadow-xl" onClick={handleDownload}>
                  Download PDF
               </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-center opacity-50 border-2 border-dashed border-border rounded-2xl">
               <FileSignature className="w-12 h-12 text-muted mb-4" />
               <p className="text-sm font-bold text-muted">Your generated cover letter will appear here.</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
