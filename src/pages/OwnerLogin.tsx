import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Key } from 'lucide-react';
import { motion } from 'motion/react';

export default function OwnerLogin() {
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin123') {
      navigate('/admin');
    } else {
      alert('Invalid owner password. Hint: admin123');
    }
  };

  return (
    <div className="min-h-screen bg-blue-900 flex flex-col justify-center items-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 border-4 border-amber-400"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 bg-amber-400 rounded-full flex items-center justify-center mb-4 shadow-lg shadow-amber-200/50">
            <Shield className="text-blue-900 w-10 h-10" />
          </div>
          <h1 className="text-3xl font-bold text-blue-900 tracking-tight">Owner Login</h1>
          <p className="text-slate-500 mt-2 text-center font-medium">Access Database & Cloud</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-blue-900 mb-2 flex items-center gap-2">
              <Key size={16} /> Passcode
            </label>
            <input 
              type="password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-5 py-4 rounded-xl border-2 border-slate-200 focus:ring-4 focus:ring-amber-400/20 focus:border-amber-400 outline-none transition-all text-lg tracking-widest font-mono" 
              placeholder="••••••••" 
            />
          </div>
          <button 
            type="submit" 
            className="w-full bg-blue-900 hover:bg-blue-950 text-amber-400 font-bold text-lg py-4 rounded-xl transition-colors shadow-lg shadow-blue-900/30"
          >
            Access System
          </button>
        </form>
        
        <button 
          onClick={() => navigate('/profile')}
          className="w-full mt-4 text-slate-400 hover:text-blue-900 font-medium text-sm transition-colors"
        >
          Return to Profile
        </button>
      </motion.div>
    </div>
  );
}
