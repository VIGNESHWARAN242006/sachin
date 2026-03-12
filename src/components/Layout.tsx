import { Outlet, NavLink } from 'react-router-dom';
import { Home, MessageSquare, Camera, FileText, User as UserIcon, Cloud } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Layout() {
  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-blue-900 border-b border-blue-950 px-4 py-3 flex justify-between items-center shrink-0 shadow-md z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-400 rounded-xl flex items-center justify-center shadow-inner">
            <span className="text-blue-900 font-black text-xl">E</span>
          </div>
          <h1 className="font-bold text-2xl text-white tracking-tight">EduSmart <span className="text-amber-400">AI</span></h1>
        </div>
        <div className="flex items-center gap-2 bg-blue-800/50 px-3 py-1.5 rounded-full border border-blue-700/50">
          <Cloud size={16} className="text-amber-400" />
          <span className="text-xs font-bold text-blue-100">Cloud Sync</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-2 flex justify-between items-center pb-safe shrink-0 z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <NavItem to="/" icon={<Home size={24} />} label="Home" />
        <NavItem to="/chat" icon={<MessageSquare size={24} />} label="Tutor" />
        
        {/* Center Scan Button */}
        <div className="relative -top-6">
          <NavLink 
            to="/scan"
            className={({ isActive }) => cn(
              "flex items-center justify-center w-16 h-16 rounded-full shadow-xl text-blue-900 transition-transform active:scale-95 border-4 border-white",
              isActive ? "bg-amber-400 scale-105" : "bg-amber-400 hover:bg-amber-300"
            )}
          >
            <Camera size={30} />
          </NavLink>
        </div>

        <NavItem to="/notes" icon={<FileText size={24} />} label="Notes" />
        <NavItem to="/profile" icon={<UserIcon size={24} />} label="Profile" />
      </nav>
    </div>
  );
}

function NavItem({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => cn(
        "flex flex-col items-center justify-center w-16 h-12 gap-1 transition-colors",
        isActive ? "text-blue-900 font-bold" : "text-slate-400 hover:text-blue-800"
      )}
    >
      {icon}
      <span className="text-[10px]">{label}</span>
    </NavLink>
  );
}
