import React, { useState } from 'react';
import { User } from '../types';
import { Heart, Lock, ArrowRight, Loader2, User as UserIcon } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const cleanName = username.trim().toLowerCase();
    let identifiedUser: User | null = null;

    // Identify user based on input name
    if (cleanName === 'patrick') {
      identifiedUser = { name: 'Patrick', avatar: '👨🏽‍💻' };
    } else if (cleanName === 'isabelly') {
      identifiedUser = { name: 'Isabelly', avatar: '👩🏻‍💼' };
    }

    setLoading(true);
    
    // Simulating verification delay
    setTimeout(() => {
      if (!identifiedUser) {
        setError('Usuário não encontrado. (Use Patrick ou Isabelly)');
        setLoading(false);
        return;
      }

      if (password === '346926') {
        onLogin(identifiedUser);
      } else {
        setError('Senha incorreta.');
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-pink-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in">
        <div className="p-8 text-center bg-white border-b border-slate-100">
           <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
              <Heart className="w-8 h-8 text-red-500 fill-red-500" />
           </div>
           <h1 className="text-2xl font-bold text-slate-800">Nosso Lar</h1>
           <p className="text-slate-500 mt-2">Entre com suas credenciais</p>
        </div>

        <form onSubmit={handleLogin} className="p-8 space-y-6">
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Nome de Usuário</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <UserIcon className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-lg leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all"
                placeholder="Ex: Patrick ou Isabelly"
                autoComplete="username"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Senha de Acesso</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-lg leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all"
                placeholder="••••••"
                autoComplete="current-password"
              />
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg text-center font-medium animate-pulse border border-red-100 flex items-center justify-center gap-2">
              <span className="w-2 h-2 bg-red-500 rounded-full"></span>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-lg shadow-indigo-200 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-[0.98]"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Entrar no Sistema <ArrowRight className="w-5 h-5" /></>}
          </button>
        </form>
        <div className="bg-slate-50 p-4 text-center text-xs text-slate-400 border-t border-slate-100">
          Acesso restrito para Patrick & Isabelly ❤️
        </div>
      </div>
    </div>
  );
};

export default Login;