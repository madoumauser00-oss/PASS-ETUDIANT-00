import { Settings, Users, LayoutGrid, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

const MenuCard = ({ title, subtitle, icon, accentColor, bgColor, borderColor, onClick }: any) => (
  <motion.button whileHover={{ y: -5 }} whileTap={{ scale: 0.98 }} onClick={onClick} className={`group flex flex-col items-center justify-center p-8 rounded-2xl bg-[#131b2e] border border-slate-800 transition-all duration-300 shadow-xl ${borderColor}`}>
    <div className={`mb-6 p-5 rounded-full ${bgColor} ${accentColor} transition-transform duration-300 group-hover:scale-110 ring-1 ring-white/5`}>{icon}</div>
    <span className="text-xl font-bold text-white mb-2 tracking-tight">{title}</span>
    <span className="text-sm text-slate-500 font-medium">{subtitle}</span>
  </motion.button>
);

const Home = ({ setView }: { setView: (view: any) => void }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden bg-[#0B1120] text-white">
      <button onClick={() => setView('SETTINGS')} className="absolute top-6 right-6 p-3 rounded-full bg-[#131b2e] border border-slate-700 text-slate-400 hover:text-white hover:border-emerald-500 transition-all z-50 shadow-lg"><Settings size={20} /></button>
      <div className="text-center mb-16 flex flex-col items-center max-w-4xl">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight"><span className="text-white">L'outil d'un étudiant</span> <span className="text-transparent bg-clip-text bg-gradient-to-r from-lime-400 to-emerald-500">compétitif</span></h1>
        <p className="text-xl text-slate-400 font-light tracking-wide max-w-2xl">Simplifiez votre vie universitaire avec le PASS ÉTUDIANT.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full px-4">
        <MenuCard title="Inscription" subtitle="Espace Agent" icon={<Users size={32} />} accentColor="text-lime-400" bgColor="bg-lime-500/10" borderColor="hover:border-lime-500/50" onClick={() => setView('REGISTER')} />
        <MenuCard title="Administration" subtitle="Finance" icon={<LayoutGrid size={32} />} accentColor="text-blue-400" bgColor="bg-blue-500/10" borderColor="hover:border-blue-500/50" onClick={() => setView('ADMIN')} />
        <MenuCard title="Partenaires" subtitle="Pharmacie" icon={<Activity size={32} />} accentColor="text-emerald-400" bgColor="bg-emerald-500/10" borderColor="hover:border-emerald-500/50" onClick={() => setView('PHARMACY')} />
      </div>
      <div className="absolute bottom-6 text-center w-full text-slate-600 text-sm"><p>© 2025 Pass Étudiant - Tous droits réservés.</p></div>
    </div>
  );
};
export default Home;