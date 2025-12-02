import { useState, useEffect } from 'react';
import { Loader2, WifiOff, CheckCircle, AlertCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { User, University, Student, FinancialRecord, ExpenseCategory } from './types';
import { UserRole } from './types';
import { fetchStudents, fetchUniversities, fetchFinancials, signOut, createConsumption, fetchExpenseCategories } from './lib/supabaseClient';

// Imports modularisés
import Home from './pages/Home';
import Registration from './pages/Registration';
import AdminDashboard from './pages/AdminDashboard';
import PharmacyInterface from './pages/PharmacyInterface';
import SettingsInterface from './pages/SettingsInterface';
import SecureRoute from './components/SecureRoute';

interface AppState {
  users: User[];
  universities: University[];
  students: Student[];
  financials: FinancialRecord[];
  expenseCategories: ExpenseCategory[];
  isLoading: boolean;
}

const App = () => {
  console.log('🚀 App component initialisé');
  
  const [state, setState] = useState<AppState>({ users: [], universities: [], students: [], financials: [], expenseCategories: [], isLoading: true });
  const [currentView, setCurrentView] = useState<'HOME' | 'REGISTER' | 'ADMIN' | 'PHARMACY' | 'SETTINGS'>('HOME');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const [connectionError, setConnectionError] = useState<boolean>(false);
  
  // Vérifier la configuration Supabase
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  const isConfigMissing = !supabaseUrl || !supabaseAnonKey || 
    supabaseUrl === 'your_supabase_url_here' || 
    supabaseAnonKey === 'your_supabase_anon_key_here';
  
  console.log('📋 Configuration Supabase:', { 
    hasUrl: !!supabaseUrl, 
    hasKey: !!supabaseAnonKey, 
    isConfigMissing 
  });

  const refreshData = async () => {
    try {
      setConnectionError(false);
      console.log('🔄 Chargement des données...');
      const [unis, students, finance, categories] = await Promise.all([fetchUniversities(), fetchStudents(), fetchFinancials(), fetchExpenseCategories()]);
      console.log('✅ Données chargées:', { unis: unis.length, students: students.length, finance: finance.length, categories: categories.length });
      setState((prev: AppState) => ({ ...prev, universities: unis, students: students, financials: finance, expenseCategories: categories, isLoading: false }));
    } catch (e: any) {
      console.error('❌ Erreur lors du chargement des données:', e);
      if (e?.message?.includes('Failed to fetch') || e?.message?.includes('Erreur réseau')) {
        setConnectionError(true);
      }
      setState((prev: AppState) => ({...prev, isLoading: false}));
    }
  };

  useEffect(() => { refreshData(); }, []);

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleLogout = async () => { await signOut(); setCurrentUser(null); setCurrentView('HOME'); };

  const renderView = () => {
    if (isConfigMissing) {
      return (
        <div className="min-h-screen bg-[#0B1120] text-white flex flex-col items-center justify-center p-6">
          <AlertCircle size={64} className="text-red-500 mb-4" />
          <h1 className="text-3xl font-bold mb-4">Configuration manquante</h1>
          <p className="text-slate-400 text-center max-w-2xl mb-6">
            Les variables d'environnement Supabase ne sont pas configurées.
            <br />
            Veuillez créer un fichier <code className="bg-slate-800 px-2 py-1 rounded">.env.local</code> à la racine du projet avec :
          </p>
          <div className="bg-slate-900 p-6 rounded-lg border border-slate-700 max-w-2xl w-full mb-6">
            <pre className="text-sm text-slate-300 overflow-x-auto">
{`VITE_SUPABASE_URL=votre_url_supabase
VITE_SUPABASE_ANON_KEY=votre_cle_anon`}
            </pre>
          </div>
          <p className="text-slate-500 text-sm">Après avoir ajouté les variables, redémarrez le serveur de développement.</p>
        </div>
      );
    }
    if (connectionError) return <div className="min-h-screen bg-[#0B1120] text-white flex flex-col items-center justify-center"><WifiOff size={64} className="text-yellow-500 mb-4"/><h1 className="text-3xl font-bold">Erreur Connexion</h1><button onClick={()=>{setState((p: AppState)=>({...p,isLoading:true}));refreshData()}} className="mt-4 px-6 py-3 bg-emerald-600 rounded">Réessayer</button></div>;
    if (state.isLoading) return <div className="min-h-screen bg-[#0B1120] text-white flex items-center justify-center"><Loader2 className="animate-spin text-emerald-500" size={48}/></div>;

    switch (currentView) {
      case 'HOME': return <Home setView={setCurrentView} />;
      case 'REGISTER': return <SecureRoute currentUser={currentUser} requiredRoles={[UserRole.ROOT, UserRole.ADMIN, UserRole.AGENT]} setCurrentUser={setCurrentUser} onBack={handleLogout}><Registration universities={state.universities} onRegisterSuccess={refreshData} onBack={handleLogout} showNotification={showNotification} currentUser={currentUser} onLogout={handleLogout}/></SecureRoute>;
      case 'ADMIN': return <SecureRoute currentUser={currentUser} requiredRoles={[UserRole.ROOT, UserRole.ADMIN]} setCurrentUser={setCurrentUser} onBack={handleLogout}><AdminDashboard state={state} actions={{ refreshData }} onLogout={handleLogout} currentUser={currentUser} /></SecureRoute>;
      case 'PHARMACY': return <SecureRoute currentUser={currentUser} requiredRoles={[UserRole.ROOT, UserRole.PHARMACY]} setCurrentUser={setCurrentUser} onBack={handleLogout}><PharmacyInterface students={state.students} onAddConsumption={async (sid, amt, pname) => { await createConsumption(sid, amt, pname); await refreshData(); }} currentUser={currentUser} onLogout={handleLogout} onBack={handleLogout} /></SecureRoute>;
      case 'SETTINGS': return <SecureRoute currentUser={currentUser} requiredRoles={[UserRole.ROOT]} setCurrentUser={setCurrentUser} onBack={handleLogout}><SettingsInterface state={state} setState={setState} onLogout={handleLogout} onBack={handleLogout} showNotification={showNotification} refreshGlobalData={refreshData} /></SecureRoute>;
      default: return <Home setView={setCurrentView} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] font-sans text-slate-200 overflow-x-hidden selection:bg-emerald-500/30">
      <AnimatePresence>{notification && <motion.div initial={{opacity:0,y:-50}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-50}} className={`fixed top-6 left-1/2 transform -translate-x-1/2 z-[100] px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 border ${notification.type==='success'?'bg-emerald-900/90 border-emerald-700 text-emerald-100':'bg-red-900/90 border-red-700 text-red-100'}`}>{notification.type==='success'?<CheckCircle/>:<AlertCircle/>}{notification.message}</motion.div>}</AnimatePresence>
      {renderView()}
    </div>
  );
};

export default App;
