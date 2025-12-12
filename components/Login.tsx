import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Lock, User as UserIcon, LogIn } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Hardcoded credentials as requested
    if (username === 'novarge' && password === '1234') {
      onLogin({ username: 'novarge', role: 'admin' });
    } else if (username === 'kullanıcı' && password === '1234') {
      onLogin({ username: 'kullanıcı', role: 'user' });
    } else {
      setError('Geçersiz kullanıcı adı veya şifre.');
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-indigo-100 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-100">
        
        {/* Header */}
        <div className="bg-white p-8 text-center border-b border-gray-100">
          <div className="flex justify-center mb-4">
            {/* Novarge Logo */}
            <img 
              src="https://www.novarge.com.tr/assets/img/logo.png" 
              alt="Novarge Logo" 
              className="h-12 w-auto object-contain"
              onError={(e) => {
                // Fallback text if image fails
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement!.innerHTML = '<span class="text-2xl font-bold text-indigo-900">novarge</span>';
              }}
            />
          </div>
          <h1 className="text-xl font-bold text-gray-800 tracking-wide">Çağrı Merkezi Asistanı</h1>
          <p className="text-gray-500 text-sm mt-2">V1 - Personel Giriş Paneli</p>
        </div>

        {/* Form */}
        <div className="p-8 bg-gray-50/50">
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 ml-1">Kullanıcı Adı</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-white focus:bg-white"
                  placeholder="Kullanıcı adınızı girin"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 ml-1">Şifre</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-white focus:bg-white"
                  placeholder="••••"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg flex items-center justify-center">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full flex items-center justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all hover:shadow-lg hover:scale-[1.01] active:scale-[0.99]"
            >
              <LogIn className="w-4 h-4 mr-2" />
              Giriş Yap
            </button>
          </form>
          
          <div className="mt-8 text-center border-t border-gray-200 pt-4">
             <p className="text-xs font-semibold text-gray-500">&copy; 2025 Novarge</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;