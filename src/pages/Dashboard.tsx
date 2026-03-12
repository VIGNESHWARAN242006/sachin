import { useAuth } from '../lib/auth';
import { motion } from 'motion/react';
import { BookOpen, Target, Clock, Award, ChevronRight, Palette } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="p-6 space-y-8 pb-24">
      <header>
        <h1 className="text-2xl font-bold text-slate-800">Hello, {user?.name?.split(' ')[0]}! 👋</h1>
        <p className="text-slate-500">Ready to learn something new today?</p>
      </header>

      {/* Hero Image */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <img 
          src="https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&q=80" 
          alt="Study" 
          className="w-full h-40 object-cover rounded-3xl shadow-md border border-slate-200" 
          referrerPolicy="no-referrer" 
        />
      </motion.div>

      {/* Progress Card */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-blue-900 rounded-3xl p-6 text-white shadow-lg shadow-blue-900/30 relative overflow-hidden"
      >
        <div className="relative z-10">
          <h2 className="text-blue-100 font-medium mb-1">Weekly Goal</h2>
          <div className="flex items-end gap-2 mb-4">
            <span className="text-4xl font-bold text-amber-400">4</span>
            <span className="text-blue-200 mb-1">/ 5 days</span>
          </div>
          <div className="w-full bg-blue-950 rounded-full h-2">
            <div className="bg-amber-400 h-2 rounded-full w-4/5"></div>
          </div>
        </div>
        <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-10 -mt-10"></div>
      </motion.div>

      {/* Quick Actions */}
      <section>
        <h2 className="text-lg font-bold text-slate-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-4">
          <QuickActionCard 
            to="/chat" 
            icon={<BookOpen className="text-blue-600" />} 
            title="Ask Tutor" 
            color="bg-blue-50" 
          />
          <QuickActionCard 
            to="/scan" 
            icon={<Target className="text-emerald-600" />} 
            title="Scan Doubt" 
            color="bg-emerald-50" 
          />
          <QuickActionCard 
            to="/notes" 
            icon={<Clock className="text-amber-600" />} 
            title="Summarize" 
            color="bg-amber-50" 
          />
          <QuickActionCard 
            to="/visualize" 
            icon={<Palette className="text-purple-600" />} 
            title="Visualizer" 
            color="bg-purple-50" 
          />
        </div>
      </section>

      {/* Recent Topics */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-slate-800">Recent Topics</h2>
          <button className="text-blue-900 text-sm font-bold">View All</button>
        </div>
        <div className="space-y-3">
          <TopicCard title="Machine Learning Basics" subject="Computer Science" progress={80} img="https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=200&q=80" />
          <TopicCard title="Macroeconomics" subject="Economics" progress={45} img="https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=200&q=80" />
          <TopicCard title="Quantum Physics" subject="Physics" progress={100} img="https://images.unsplash.com/photo-1636466497217-26c8c5409afe?w=200&q=80" />
        </div>
      </section>
    </div>
  );
}

function QuickActionCard({ to, icon, title, color }: { to: string, icon: React.ReactNode, title: string, color: string }) {
  return (
    <Link to={to} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center gap-3 active:scale-95 transition-transform">
      <div className={`w-12 h-12 rounded-full ${color} flex items-center justify-center`}>
        {icon}
      </div>
      <span className="font-bold text-slate-700 text-sm">{title}</span>
    </Link>
  );
}

function TopicCard({ title, subject, progress, img }: { title: string, subject: string, progress: number, img: string }) {
  return (
    <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <img src={img} alt={subject} className="w-12 h-12 rounded-xl object-cover" referrerPolicy="no-referrer" />
        <div>
          <h3 className="font-bold text-slate-800 text-sm">{title}</h3>
          <p className="text-xs text-slate-500">{subject}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 rounded-full border-4 border-slate-100 flex items-center justify-center relative">
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 36 36">
            <path
              className="text-amber-400"
              strokeDasharray={`${progress}, 100`}
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
            />
          </svg>
          <span className="text-[10px] font-bold text-slate-700">{progress}%</span>
        </div>
        <ChevronRight className="text-slate-400" size={18} />
      </div>
    </div>
  );
}
