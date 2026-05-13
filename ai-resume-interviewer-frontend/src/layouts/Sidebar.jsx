import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  Mic2, 
  BarChart3, 
  Settings, 
  LogOut,
  BrainCircuit,
  FileSignature,
  Code2,
  Trophy,
  Medal,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils/cn';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', group: 'Overview' },
  { icon: FileText, label: 'Resume Expert', path: '/resume', group: 'Tools' },
  { icon: FileSignature, label: 'Cover Letter', path: '/cover-letter', group: 'Tools' },
  { icon: Mic2, label: 'Interview Practice', path: '/interview', group: 'Training' },
  { icon: Code2, label: 'Coding Round', path: '/coding', group: 'Training' },
  { icon: Trophy, label: 'Leaderboard', path: '/leaderboard', group: 'Social' },
  { icon: Medal, label: 'Mock Leaderboard', path: '/mock-leaderboard', group: 'Social' },
  { icon: BarChart3, label: 'My Reports', path: '/reports', group: 'Overview' },
  { icon: Settings, label: 'Settings', path: '/profile', group: 'Account' },
];

export default function Sidebar() {
  const location = useLocation();
  const { logout } = useAuth();

  const groupedItems = navItems.reduce((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {});

  return (
    <aside className="w-72 bg-white border-r border-slate-100 h-screen sticky top-0 flex flex-col pt-10 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
      <div className="px-8 mb-12 flex items-center gap-4 group cursor-default">
        <div className="w-12 h-12 bg-accent rounded-2xl flex items-center justify-center shadow-xl shadow-accent/20 group-hover:rotate-6 transition-transform duration-300">
          <BrainCircuit className="text-white w-7 h-7" />
        </div>
        <div>
          <h1 className="text-xl font-black tracking-tight text-slate-900 leading-none mb-1">CareerAI</h1>
          <p className="text-[10px] text-accent font-extrabold uppercase tracking-[0.2em] leading-none">Intelligence</p>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-8 overflow-y-auto hide-scrollbar pb-10">
        {Object.entries(groupedItems).map(([group, items]) => (
          <div key={group} className="space-y-2">
            <h3 className="px-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-[0.15em] mb-4">{group}</h3>
            <div className="space-y-1">
              {items.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      "flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-bold transition-all duration-300 group/item",
                      isActive 
                        ? "bg-accent/5 text-accent shadow-sm" 
                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                    )}
                  >
                    <div className="flex items-center gap-3.5">
                      <div className={cn(
                        "w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-300",
                        isActive ? "bg-accent text-white shadow-lg shadow-accent/20" : "bg-slate-50 text-slate-400 group-hover/item:bg-white group-hover/item:text-slate-600 group-hover/item:shadow-sm"
                      )}>
                        <item.icon className="w-4 h-4" />
                      </div>
                      {item.label}
                    </div>
                    {isActive && <ChevronRight className="w-4 h-4 animate-in slide-in-from-left-2" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-6 mt-auto">
        <div className="p-4 bg-slate-50 rounded-3xl border border-slate-100 mb-6">
           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Pro Plan</p>
           <p className="text-xs font-bold text-slate-900 leading-relaxed mb-3">Get unlimited AI tokens and priority support.</p>
           <button className="w-full py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-900 hover:bg-slate-100 transition-colors shadow-sm">Upgrade Now</button>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-3.5 w-full px-5 py-4 rounded-2xl text-sm font-bold text-rose-600 hover:bg-rose-50 transition-all duration-300 group"
        >
          <div className="w-8 h-8 rounded-xl bg-rose-50 flex items-center justify-center text-rose-500 group-hover:bg-rose-600 group-hover:text-white transition-all duration-300">
            <LogOut className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          </div>
          Sign Out
        </button>
      </div>
    </aside>
  );
}
