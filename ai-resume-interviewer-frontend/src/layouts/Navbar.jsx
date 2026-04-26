import React from 'react';
import { Bell, User, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user } = useAuth();

  return (
    <header className="h-20 border-b border-border bg-background/50 backdrop-blur-md sticky top-0 z-10 px-8 flex items-center justify-between">
      <div className="relative w-96 group">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted group-focus-within:text-accent transition-colors" />
        <input 
          type="text" 
          placeholder="Search for interviews, reports..." 
          className="w-full bg-card border border-border rounded-lg py-2 pl-10 pr-4 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-accent-muted transition-all"
        />
      </div>

      <div className="flex items-center gap-6">
        <button className="relative text-muted hover:text-foreground transition-colors p-2 rounded-lg hover:bg-card">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-danger rounded-full border-2 border-background" />
        </button>
        
        <div className="flex items-center gap-3 pl-6 border-l border-border">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold leading-none mb-1">{user?.full_name || 'User'}</p>
            <p className="text-[11px] text-muted font-medium">{user?.is_admin ? 'Administrator' : 'Candidate'}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center text-accent ring-2 ring-accent/10">
            <User className="w-6 h-6" />
          </div>
        </div>
      </div>
    </header>
  );
}
