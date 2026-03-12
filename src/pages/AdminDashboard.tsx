import { Database, Cloud, Users, ArrowLeft, Server, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-slate-50 p-6 pb-24">
      <header className="flex items-center gap-4 mb-8 pt-4">
        <Link to="/profile" className="p-3 bg-white rounded-full shadow-md text-blue-900 hover:bg-amber-400 transition-colors">
          <ArrowLeft size={24}/>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-blue-900">Owner Dashboard</h1>
          <p className="text-slate-500 font-medium text-sm">System Overview</p>
        </div>
      </header>

      <div className="grid gap-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="bg-white p-6 rounded-3xl shadow-lg border-l-8 border-l-blue-900 flex items-center gap-5">
            <div className="p-4 bg-blue-100 rounded-2xl text-blue-900">
              <Database size={36}/>
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">Database Status</h2>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
                <p className="text-emerald-600 font-bold">Online & Connected</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="bg-white p-6 rounded-3xl shadow-lg border-l-8 border-l-amber-400 flex items-center gap-5">
            <div className="p-4 bg-amber-100 rounded-2xl text-amber-600">
              <Cloud size={36}/>
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-slate-800">Cloud Storage</h2>
              <p className="text-slate-500 font-medium mt-1">45 GB / 100 GB Used</p>
              <div className="w-full bg-slate-100 h-2 rounded-full mt-3">
                <div className="bg-amber-400 h-2 rounded-full w-[45%]"></div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div className="bg-white p-6 rounded-3xl shadow-lg border-l-8 border-l-purple-600 flex items-center gap-5">
            <div className="p-4 bg-purple-100 rounded-2xl text-purple-600">
              <Users size={36}/>
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">Total Students</h2>
              <p className="text-slate-500 font-medium mt-1">1,248 Active Users</p>
            </div>
          </div>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <div className="bg-white p-6 rounded-3xl shadow-lg border-l-8 border-l-emerald-600 flex items-center gap-5">
            <div className="p-4 bg-emerald-100 rounded-2xl text-emerald-600">
              <Server size={36}/>
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">Server Health</h2>
              <p className="text-slate-500 font-medium mt-1">99.9% Uptime</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
