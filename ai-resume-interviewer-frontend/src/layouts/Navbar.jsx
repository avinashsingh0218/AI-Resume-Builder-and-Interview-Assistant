import React from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, User, Search, Command } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user } = useAuth();
  const location = useLocation();

  const getPageTitle = (path) => {
    const titles = {
      '/dashboard': 'Overview',
      '/resume': 'Resume Optimizer',
      '/cover-letter': 'Cover Letter Builder',
      '/interview': 'Voice Interview Mocker',
      '/coding': 'Technical Coding Round',
      '/reports': 'Performance Reports',
      '/profile': 'Account Settings',
      '/leaderboard': 'Global Leaderboard',
      '/mock-leaderboard': 'Practice Rankings'
    };
    return titles[path] || 'Platform';
  };

  return (
    <header className="h-24 border-b border-slate-100 bg-white/80 backdrop-blur-xl sticky top-0 z-30 px-10 flex items-center justify-between">
      <div className="flex flex-col">
        <h2 className="text-xl font-black text-slate-900 tracking-tight">{getPageTitle(location.pathname)}</h2>
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Dashboard / {getPageTitle(location.pathname)}</p>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative w-72 group hidden xl:block">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-accent transition-colors">
            <Search className="w-4 h-4" />
          </div>
          <input 
            type="text" 
            placeholder="Search features..." 
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-11 pr-12 text-xs outline-none focus:bg-white focus:border-accent focus:ring-4 focus:ring-accent/5 transition-all placeholder:text-slate-400 font-bold"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-1 bg-white border border-slate-200 rounded-lg text-[9px] font-black text-slate-400 flex items-center gap-1 shadow-sm">
            <Command size={10} /> K
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="relative text-slate-400 hover:text-slate-900 transition-all duration-300 p-3 rounded-2xl hover:bg-slate-50 border border-transparent hover:border-slate-100 group">
            <Bell className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white shadow-sm" />
          </button>
          
          <div className="w-px h-8 bg-slate-100 mx-2" />

          <div className="flex items-center gap-4 group cursor-pointer pl-2">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-black text-slate-900 leading-none mb-1 group-hover:text-accent transition-colors">{user?.full_name || 'Candidate'}</p>
              <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">{user?.is_admin ? 'Administrator' : 'Free Member'}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 ring-4 ring-slate-50 group-hover:ring-accent/10 group-hover:border-accent/20 group-hover:text-accent transition-all duration-300 shadow-sm overflow-hidden">
              <User className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
