import React from 'react';
import { LogOut } from 'lucide-react';
import type { User } from '../types';

interface HeaderProps {
  title: string;
  currentUser: User | null;
  onLogout: () => void;
  onBack?: () => void;
}

const Header: React.FC<HeaderProps> = ({ title, currentUser, onLogout }) => {
  return (
    <header className="bg-[#131b2e] shadow-md border-b border-slate-800 p-4 flex justify-between items-center sticky top-0 z-40 no-print">
      <div className="flex items-center gap-4">
        {/* Assure-toi d'avoir logo.png dans le dossier public/ */}
        <img src="/logo.png" alt="Logo" className="h-10 w-auto app-logo" style={{display: 'none'}} onLoad={(e: any) => e.currentTarget.style.display = 'block'} />
        <h1 className="font-bold text-xl text-emerald-500 tracking-tight hidden sm:block">
          PASS ETUDIANT <span className="text-slate-500 font-normal text-sm ml-2">| {title}</span>
        </h1>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right hidden md:block">
          <p className="text-sm font-medium text-slate-200">{currentUser?.name}</p>
          <p className="text-xs text-slate-500 uppercase">{currentUser?.role}</p>
        </div>
        <button onClick={onLogout} className="p-2 bg-slate-800 rounded-full text-slate-400 hover:bg-red-900/30 hover:text-red-400 transition-colors" title="Déconnexion">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
};
export default Header;