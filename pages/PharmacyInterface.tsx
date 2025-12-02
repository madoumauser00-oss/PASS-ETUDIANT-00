import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import type { Student, User } from '../types';
import Header from '../components/Header';

interface PharmacyProps {
  students: Student[];
  onAddConsumption: (sid: string, amt: number, pname: string) => Promise<void>;
  currentUser: User | null;
  onLogout: () => void;
  onBack: () => void;
}

const PharmacyInterface: React.FC<PharmacyProps> = ({ students, onAddConsumption, currentUser, onLogout, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selected, setSelected] = useState<Student | null>(null);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const found = students.find(s => s.matricule.toLowerCase() === searchTerm.toLowerCase());
    if (found) setSelected(found); else alert("Non trouvé");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); if (!selected) return; setLoading(true);
    try { await onAddConsumption(selected.id, parseFloat(amount), currentUser?.name || 'Pharmacie'); setSelected(null); setAmount(''); setSearchTerm(''); } 
    catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const balance = selected ? 12000 - selected.consumptions.reduce((acc, c) => acc + c.amount, 0) : 0;

  return (
    <div className="min-h-screen bg-[#0B1120] flex flex-col">
      <Header title="Pharmacie" currentUser={currentUser} onLogout={onLogout} onBack={onBack} />
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="bg-[#131b2e] p-8 rounded-2xl border border-slate-800 w-full max-w-lg">
          {!selected ? (
            <form onSubmit={handleSearch} className="space-y-4">
              <h2 className="text-xl text-white font-bold">Recherche Étudiant</h2>
              <input autoFocus type="text" className="w-full px-4 py-3 bg-[#0B1120] border border-slate-700 text-white rounded-lg" placeholder="Matricule..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              <button className="w-full bg-emerald-600 text-white py-3 rounded-lg">Rechercher</button>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="bg-[#0B1120] p-4 rounded-lg text-white">
                <h3 className="font-bold text-lg">{selected.fullName}</h3>
                <p className={`font-mono text-xl font-bold ${balance > 0 ? 'text-emerald-400' : 'text-red-400'}`}>{balance.toLocaleString()} XAF</p>
                {selected.isBlocked && <p className="text-red-500 font-bold mt-2">COMPTE BLOQUÉ</p>}
              </div>
              {!selected.isBlocked && (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <input autoFocus type="number" max={balance} className="w-full px-4 py-3 bg-[#0B1120] border border-slate-700 text-white text-lg" placeholder="Montant (XAF)" value={amount} onChange={e => setAmount(e.target.value)} />
                  <div className="grid grid-cols-2 gap-3">
                    <button type="button" onClick={() => setSelected(null)} className="bg-slate-700 text-white py-3 rounded-lg">Annuler</button>
                    <button disabled={loading} className="bg-emerald-600 text-white py-3 rounded-lg">{loading ? <Loader2 className="animate-spin" /> : "Valider"}</button>
                  </div>
                </form>
              )}
              {selected.isBlocked && <button onClick={() => setSelected(null)} className="w-full bg-slate-700 text-white py-3 rounded-lg">Retour</button>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default PharmacyInterface;