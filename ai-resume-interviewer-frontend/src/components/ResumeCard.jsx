import React from 'react';
import { FileText, Download, Trash2, ChevronRight } from 'lucide-react';
import { cn } from '../utils/cn';

/**
 * ResumeCard — displays a summary card for a single resume.
 *
 * Props:
 *   resume   — resume object from API ({ id, job_role, ats_score, created_at, missing_keywords })
 *   onDelete — callback (id) => void
 *   onDownload — callback (id) => void
 *   onView   — callback (resume) => void
 */
export default function ResumeCard({ resume, onDelete, onDownload, onView }) {
  const { id, job_role, ats_score, created_at } = resume;

  const getScoreColor = (score) => {
    if (!score) return 'text-muted';
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-danger';
  };

  const formattedDate = created_at
    ? new Date(created_at).toLocaleDateString(undefined, {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : '—';

  return (
    <div className="bg-card border border-border/40 hover:border-accent/40 rounded-2xl p-6 flex flex-col h-full relative overflow-hidden group transition-all cursor-default">
      {/* Background icon */}
      <div className="absolute top-0 right-0 p-6 text-accent/5 -mr-4 -mt-4 transform rotate-12 group-hover:scale-110 transition-transform">
        <FileText size={100} />
      </div>

      <div className="relative z-10 flex flex-col h-full">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <span className="text-[9px] font-black text-muted border border-border/50 rounded-md px-1.5 py-0.5">
            #{id}
          </span>
          <div className={cn('text-2xl font-black', getScoreColor(ats_score))}>
            {ats_score?.toFixed(0) ?? '—'}
            <span className="text-[10px] font-bold opacity-40 ml-0.5">%</span>
          </div>
        </div>

        {/* Role & date */}
        <h4 className="text-lg font-extrabold tracking-tight mb-1 group-hover:text-accent transition-colors">
          {job_role}
        </h4>
        <p className="text-[10px] text-muted font-bold uppercase tracking-widest mb-6 truncate">
          {formattedDate}
        </p>

        {/* Actions */}
        <div className="mt-auto pt-6 flex items-center justify-between border-t border-border/50">
          <div className="flex gap-2">
            {onDelete && (
              <button
                onClick={() => onDelete(id)}
                className="p-2.5 rounded-lg bg-danger/5 text-danger border border-danger/10 hover:bg-danger hover:text-white transition-all shadow-sm"
                title="Delete resume"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            {onDownload && (
              <button
                onClick={() => onDownload(id)}
                className="p-2.5 rounded-lg bg-accent/5 text-accent border border-accent/10 hover:bg-accent hover:text-white transition-all shadow-sm"
                title="Download PDF"
              >
                <Download className="w-4 h-4" />
              </button>
            )}
          </div>
          {onView && (
            <button
              onClick={() => onView(resume)}
              className="flex items-center gap-1.5 text-[10px] font-black text-muted hover:text-foreground transition-colors uppercase tracking-widest group"
            >
              View Report
              <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
