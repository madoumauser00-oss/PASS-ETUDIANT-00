import { Activity, Briefcase, DollarSign, Search, Users } from 'lucide-react';
import React, { useState } from 'react';
import Header from '../components/Header';
import { createFinancialRecord, toggleBlockStudent } from '../lib/supabaseClient';
import type { DashboardStats, FinancialRecord, Student } from '../types';

interface AdminProps {
  state: { students: Student[]; financials: FinancialRecord[]; withdrawalCategories: string[]; };
  actions: { refreshData: () => void; };
  onLogout: () => void;
  currentUser: any;
}

const StatCard = ({ label, value, icon, color }: any) => (
  <div className="bg-[#131b2e] p-6 rounded-xl border border-slate-800 shadow-lg flex items-center gap-4">
    <div className={`p-4 rounded-full ${color} text-white`}>{icon}</div>
    <div><p className="text-slate-500 text-sm font-medium uppercase">{label}</p><h3 className="text-2xl font-bold text-white">{value}</h3></div>
  </div>
);

const AdminDashboard: React.FC<AdminProps> = ({ state, actions, onLogout, currentUser }) => {
  const [activeTab, setActiveTab] = useState<'STUDENTS' | 'FINANCE'>('STUDENTS');
  const [search, setSearch] = useState('');
  const [withdrawalAmount, setWithdrawalAmount] = useState('');
  const [withdrawalReason, setWithdrawalReason] = useState('');
  const [withdrawalCategory, setWithdrawalCategory] = useState('');
  
  const stats: DashboardStats = {
    totalStudents: state.students.length,
    balance: state.students.reduce((acc, s) => acc + (12000 - s.consumptions.reduce((a, c) => a + c.amount, 0)), 0),
    totalConsumed: state.students.reduce((acc, s) => acc + s.consumptions.reduce((a, c) => a + c.amount, 0), 0),
    totalIncome: state.students.length * 12000
  };

  const filteredStudents = state.students.filter(s => s.fullName.toLowerCase().includes(search.toLowerCase()) || s.matricule.toLowerCase().includes(search.toLowerCase()));

  const handleWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    await createFinancialRecord({ type: 'DEBIT', amount: parseFloat(withdrawalAmount), reason: withdrawalReason, category: withdrawalCategory });
    actions.refreshData(); setWithdrawalAmount(''); setWithdrawalReason(''); setWithdrawalCategory('');
  };

  return (
    <div className="min-h-screen bg-[#0B1120] flex flex-col">
      <Header title="Administration" currentUser={currentUser} onLogout={onLogout} onBack={onLogout} />
      <div className="flex-1 p-8 max-w-7xl mx-auto w-full space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard label="Total" value={stats.totalStudents} icon={<Users/>} color="bg-blue-500" />
          <StatCard label="Solde" value={stats.balance.toLocaleString()} icon={<DollarSign/>} color="bg-emerald-500" />
          <StatCard label="Conso" value={stats.totalConsumed.toLocaleString()} icon={<Activity/>} color="bg-orange-500" />
          <StatCard label="Entrées" value={stats.totalIncome.toLocaleString()} icon={<Briefcase/>} color="bg-purple-500" />
        </div>

        <div className="flex border-b border-slate-800">
          <button onClick={() => setActiveTab('STUDENTS')} className={`px-8 py-4 font-bold border-b-2 ${activeTab === 'STUDENTS' ? 'border-emerald-500 text-emerald-500' : 'border-transparent text-slate-500'}`}>ÉTUDIANTS</button>
          <button onClick={() => setActiveTab('FINANCE')} className={`px-8 py-4 font-bold border-b-2 ${activeTab === 'FINANCE' ? 'border-emerald-500 text-emerald-500' : 'border-transparent text-slate-500'}`}>FINANCES</button>
        </div>

        {activeTab === 'STUDENTS' ? (
          <div className="bg-[#131b2e] rounded-xl border border-slate-800 p-6">
            <div className="mb-4 relative"><Search className="absolute left-3 top-2.5 text-slate-500"/><input className="w-full pl-10 p-2 bg-[#0B1120] text-white rounded border border-slate-700" placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)}/></div>
            <table className="w-full text-left text-slate-300">
              <thead className="text-slate-500 uppercase text-xs"><tr><th className="p-2">Nom</th><th className="p-2">Matricule</th><th className="p-2">Solde</th><th className="p-2">Action</th></tr></thead>
              <tbody>
                {filteredStudents.map(s => {
                  const bal = 12000 - s.consumptions.reduce((a,c)=>a+c.amount,0);
                  return (
                    <tr key={s.id} className="border-t border-slate-800">
                      <td className="p-2">{s.fullName}</td><td className="p-2 text-xs">{s.matricule}</td><td className="p-2 font-mono text-emerald-400">{bal}</td>
                      <td className="p-2"><button onClick={async()=>{await toggleBlockStudent(s.id, s.isBlocked); actions.refreshData();}} className={`px-2 py-1 rounded text-xs ${s.isBlocked?'bg-emerald-900 text-emerald-400':'bg-red-900 text-red-400'}`}>{s.isBlocked?'DÉBLOQUER':'BLOQUER'}</button></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
             <div className="bg-[#131b2e] p-6 rounded-xl border border-slate-800 h-fit">
                <h3 className="text-white font-bold mb-4">Saisie Retrait</h3>
                <form onSubmit={handleWithdrawal} className="space-y-4">
                   <input className="w-full p-2 bg-[#0B1120] text-white rounded" type="number" placeholder="Montant" value={withdrawalAmount} onChange={e => setWithdrawalAmount(e.target.value)}/>
                   <input className="w-full p-2 bg-[#0B1120] text-white rounded" placeholder="Motif" value={withdrawalReason} onChange={e => setWithdrawalReason(e.target.value)}/>
                   <select className="w-full p-2 bg-[#0B1120] text-white rounded" value={withdrawalCategory} onChange={e => setWithdrawalCategory(e.target.value)}><option value="">Catégorie...</option>{state.withdrawalCategories.map(c=><option key={c} value={c}>{c}</option>)}</select>
                   <button className="w-full bg-red-600 text-white py-2 rounded font-bold">Valider</button>
                </form>
             </div>
             <div className="lg:col-span-2 bg-[#131b2e] rounded-xl border border-slate-800 p-6 text-white">
                <h3 className="font-bold mb-4">Historique</h3>
                <div className="space-y-2">
                   {state.financials.filter(f => f.type === 'DEBIT').map(f => (
                     <div key={f.id} className="flex justify-between border-b border-slate-800 pb-2">
                       <span>{f.reason} <span className="text-xs text-slate-500">({new Date(f.date).toLocaleDateString()})</span></span>
                       <span className="text-red-400 font-mono">-{f.amount}</span>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default AdminDashboard;