
import React from 'react';
import { Link } from 'react-router-dom';
import { User } from '../types';

interface NavbarProps {
  user: User | null;
  onLoginClick: () => void;
  onProfileClick: () => void;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLoginClick, onProfileClick, onLogout }) => {
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-slate-950/40 backdrop-blur-2xl">
      <div className="container mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-indigo-500/40">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-white uppercase italic">
            Lumina
          </span>
        </Link>

        <div className="flex items-center gap-6">
          {user ? (
            <div className="flex items-center gap-5">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-sm font-bold text-white tracking-wide">{user.name}</span>
                <div className="flex gap-3">
                  <button 
                    onClick={onProfileClick}
                    className="text-[10px] font-black uppercase tracking-widest text-indigo-400 hover:text-white transition-colors"
                  >
                    Profile
                  </button>
                  <button 
                    onClick={onLogout}
                    className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-red-400 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              </div>
              <button onClick={onProfileClick} className="relative transition-transform active:scale-90 group">
                <img 
                  src={user.avatar} 
                  alt={user.name} 
                  className="w-11 h-11 rounded-2xl border-2 border-indigo-500/50 object-cover shadow-xl group-hover:border-indigo-400 transition-all"
                />
                <div className="absolute -bottom-1 -right-1 bg-green-500 w-3.5 h-3.5 rounded-full border-[3px] border-slate-950"></div>
              </button>
            </div>
          ) : (
            <button
              onClick={onLoginClick}
              className="px-8 py-3 rounded-2xl bg-white text-slate-950 font-extrabold text-sm uppercase tracking-widest hover:bg-indigo-50 hover:scale-105 transition-all shadow-xl active:scale-95"
            >
              Enter Portal
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
