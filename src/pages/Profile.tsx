import { useAuth } from '../lib/auth';
import { User, Mail, BookOpen, Settings, Bell, Shield, CircleHelp, ChevronRight } from 'lucide-react';

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="p-6 space-y-8 pb-24">
      <header>
        <h1 className="text-2xl font-bold text-blue-900">My Profile</h1>
      </header>

      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col items-center text-center">
        <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-4 border-4 border-white shadow-lg text-blue-900">
          <User className="w-12 h-12" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">{user?.name || 'Learner'}</h2>
        <p className="text-slate-500 text-sm mb-6 flex items-center gap-1 justify-center">
          <Mail className="w-4 h-4" /> {user?.email || 'learner@gmail.com'}
        </p>

        <div className="w-full grid grid-cols-2 gap-4 border-t border-slate-100 pt-6">
          <div className="flex flex-col items-center">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Level</span>
            <span className="font-bold text-slate-700 flex items-center gap-1">
              <BookOpen className="w-4 h-4 text-amber-500" />
              {user?.level || 'University'}
            </span>
          </div>
          <div className="flex flex-col items-center border-l border-slate-100">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Topics Mastered</span>
            <span className="font-bold text-slate-700">24</span>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <section>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 px-2">Account</h3>
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <SettingItem icon={<Settings />} title="Study Preferences" />
            <SettingItem icon={<Bell />} title="Notifications" />
            <SettingItem icon={<Shield />} title="Privacy & Security" border={false} />
          </div>
        </section>

        <section>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 px-2">Support</h3>
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <SettingItem icon={<CircleHelp />} title="Help Center" />
            <SettingItem icon={<User />} title="Accessibility" border={false} />
          </div>
        </section>
      </div>
    </div>
  );
}

function SettingItem({ icon, title, border = true }: { icon: React.ReactNode, title: string, border?: boolean }) {
  return (
    <button className={`w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors ${border ? 'border-b border-slate-100' : ''}`}>
      <div className="flex items-center gap-3 text-slate-700">
        <div className="text-blue-900">
          {icon}
        </div>
        <span className="font-bold text-sm">{title}</span>
      </div>
      <ChevronRight size={20} className="text-slate-400" />
    </button>
  );
}
