import { Loader2, Lock } from 'lucide-react';
import React, { useState } from 'react';
import { signIn, signOut } from '../lib/supabaseClient';
import type { User } from '../types';
import { UserRole } from '../types';

interface SecureRouteProps {
  children: React.ReactNode;
  currentUser: User | null;
  requiredRoles: UserRole[];
  setCurrentUser: (user: User | null) => void;
  onBack: () => void;
}

const SecureRoute: React.FC<SecureRouteProps> = ({ children, currentUser, requiredRoles, setCurrentUser, onBack }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    const { user, error: authError } = await signIn(email, password);
    setLoading(false);
    if (authError || !user) { setError(authError || "Erreur de connexion"); return; }
    if (!requiredRoles.includes(user.role)) { setError(`Accès refusé.`); await signOut(); return; }
    setCurrentUser(user);
  };

  if (currentUser && requiredRoles.includes(currentUser.role)) return <>{children}</>;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0B1120]">
      <div className="bg-[#131b2e] p-10 rounded-3xl shadow-2xl w-full max-w-md border border-slate-800">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-900/30 text-emerald-500 border border-emerald-900/50 rounded-2xl flex items-center justify-center mx-auto mb-4"><Lock size={32} /></div>
          <h2 className="text-2xl font-bold text-white">Authentification</h2>
        </div>
        <form onSubmit={handleLogin} className="space-y-5">
          <input type="email" required className="w-full px-4 py-3 rounded-xl bg-[#0B1120] border border-slate-700 text-white outline-none" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
          <input type="password" required className="w-full px-4 py-3 rounded-xl bg-[#0B1120] border border-slate-700 text-white outline-none" value={password} onChange={e => setPassword(e.target.value)} placeholder="Mot de passe" />
          {error && <p className="text-red-400 text-sm text-center">{error}</p>}
          <button disabled={loading} className="w-full bg-emerald-600 text-white font-semibold py-3 rounded-xl flex justify-center">{loading ? <Loader2 className="animate-spin" /> : "Connexion"}</button>
        </form>
        <button onClick={onBack} className="w-full mt-6 text-slate-500 text-sm hover:text-slate-300">Retour à l'accueil</button>
      </div>
    </div>
  );
};
export default SecureRoute;