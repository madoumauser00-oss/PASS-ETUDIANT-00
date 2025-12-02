import { Plus, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import Header from '../components/Header';
import { createSystemUser, createUniversity, deleteSystemUser, deleteUniversity, fetchSystemUsers, supabase } from '../lib/supabaseClient';
import type { SystemUser, University } from '../types';

interface SettingsProps {
  state: { universities: University[] };
  setState: any;
  onLogout: () => void;
  onBack: () => void;
  showNotification: (msg: string, type: 'success' | 'error') => void;
  refreshGlobalData: () => void;
}

interface ExpenseCategory {
  id: string;
  label: string;
  created_at: string;
}

const SettingsInterface: React.FC<SettingsProps> = ({ state, onLogout, onBack, showNotification, refreshGlobalData }) => {
  const [activeTab, setActiveTab] = useState<'USERS' | 'UNIVERSITIES' | 'CATEGORIES'>('USERS');
  const [systemUsers, setSystemUsers] = useState<SystemUser[]>([]);
  const [expenseCategories, setExpenseCategories] = useState<ExpenseCategory[]>([]);
  const [newUser, setNewUser] = useState({ email: '', name: '', password: '', role: 'AGENT' });
  const [newUni, setNewUni] = useState({ name: '', departments: '' });
  const [newCategory, setNewCategory] = useState({ label: '' });

  const loadUsers = async () => {
    try {
      const users = await fetchSystemUsers();
      setSystemUsers(users);
    } catch (error: any) {
      console.error('Erreur chargement utilisateurs:', error);
      showNotification('Erreur chargement utilisateurs', 'error');
    }
  };

  const loadCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('expense_categories')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setExpenseCategories(data || []);
    } catch (error: any) {
      console.error('Erreur chargement catégories:', error);
      showNotification('Erreur chargement catégories', 'error');
    }
  };

  useEffect(() => { 
    loadUsers();
    loadCategories();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.email || !newUser.password || !newUser.name) {
      showNotification('Veuillez remplir tous les champs', 'error');
      return;
    }
    try { 
      await createSystemUser(newUser.email, newUser.password, newUser.name, newUser.role); 
      showNotification('Utilisateur créé avec succès', 'success'); 
      setNewUser({ email: '', name: '', password: '', role: 'AGENT' });
      await loadUsers(); 
    } 
    catch (e: any) { 
      console.error('Erreur création utilisateur:', e);
      showNotification(e.message || 'Erreur lors de la création', 'error'); 
    }
  };

  const handleCreateUni = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUni.name) {
      showNotification('Veuillez entrer un nom d\'université', 'error');
      return;
    }
    try { 
      const departments = newUni.departments.split(',').map(d => d.trim()).filter(d => d.length > 0);
      await createUniversity(newUni.name, departments); 
      showNotification('Université ajoutée avec succès', 'success'); 
      setNewUni({ name: '', departments: '' });
      await refreshGlobalData(); 
    } 
    catch (e: any) { 
      console.error('Erreur création université:', e);
      showNotification(e.message || 'Erreur lors de l\'ajout', 'error'); 
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.label.trim()) {
      showNotification('Veuillez entrer un nom de catégorie', 'error');
      return;
    }
    try {
      const { data, error } = await supabase
        .from('expense_categories')
        .insert({ label: newCategory.label.trim() })
        .select()
        .single();
      if (error) throw error;
      showNotification('Catégorie ajoutée avec succès', 'success');
      setNewCategory({ label: '' });
      await loadCategories();
    } catch (e: any) {
      console.error('Erreur création catégorie:', e);
      showNotification(e.message || 'Erreur lors de l\'ajout', 'error');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Supprimer cette catégorie ?')) return;
    try {
      const { error } = await supabase
        .from('expense_categories')
        .delete()
        .eq('id', id);
      if (error) throw error;
      showNotification('Catégorie supprimée', 'success');
      await loadCategories();
    } catch (e: any) {
      console.error('Erreur suppression catégorie:', e);
      showNotification(e.message || 'Erreur lors de la suppression', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] flex flex-col">
      <Header title="Paramètres" currentUser={{id:'root',name:'ROOT',email:'root',role:'ROOT' as any}} onLogout={onLogout} onBack={onBack} />
      <div className="flex-1 p-8 max-w-5xl mx-auto w-full">
        <div className="flex gap-4 mb-8">
          <button onClick={() => setActiveTab('USERS')} className={`px-6 py-2 rounded ${activeTab === 'USERS' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}>Utilisateurs</button>
          <button onClick={() => setActiveTab('UNIVERSITIES')} className={`px-6 py-2 rounded ${activeTab === 'UNIVERSITIES' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}>Universités</button>
          <button onClick={() => setActiveTab('CATEGORIES')} className={`px-6 py-2 rounded ${activeTab === 'CATEGORIES' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}>Catégories</button>
        </div>
        {activeTab === 'USERS' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <form onSubmit={handleCreateUser} className="bg-[#131b2e] p-6 rounded-xl border border-slate-800 space-y-4 h-fit">
              <h3 className="text-white font-bold">Ajouter Utilisateur</h3>
              <input className="w-full p-2 bg-[#0B1120] text-white rounded" placeholder="Email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
              <input className="w-full p-2 bg-[#0B1120] text-white rounded" placeholder="Mot de passe" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} />
              <input className="w-full p-2 bg-[#0B1120] text-white rounded" placeholder="Nom complet" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} />
              <select className="w-full p-2 bg-[#0B1120] text-white rounded" value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}>
                <option value="AGENT">Agent</option>
                <option value="PHARMACY">Pharmacie</option>
                <option value="ADMIN">Admin</option>
                <option value="COMPTA">Comptable</option>
                <option value="VIEWER">Visualiseur</option>
              </select>
              <button className="w-full bg-emerald-600 text-white py-2 rounded">Créer</button>
            </form>
            <div className="lg:col-span-2 space-y-2">
              {systemUsers.map(u => (
                <div key={u.id} className="bg-[#131b2e] p-4 rounded flex justify-between items-center border border-slate-800">
                  <div><p className="text-white font-bold">{u.name}</p><span className="text-xs text-emerald-500">{u.role}</span></div>
                  <button onClick={async () => { if(window.confirm('Supprimer?')) { await deleteSystemUser(u.id); loadUsers(); }}} className="text-red-400"><Trash2/></button>
                </div>
              ))}
            </div>
          </div>
        ) : activeTab === 'UNIVERSITIES' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <form onSubmit={handleCreateUni} className="bg-[#131b2e] p-6 rounded-xl border border-slate-800 space-y-4 h-fit">
              <h3 className="text-white font-bold">Ajouter Université</h3>
              <input className="w-full p-2 bg-[#0B1120] text-white rounded" placeholder="Nom" value={newUni.name} onChange={e => setNewUni({...newUni, name: e.target.value})} />
              <textarea className="w-full p-2 bg-[#0B1120] text-white rounded" placeholder="Départements (séparés par des virgules)" value={newUni.departments} onChange={e => setNewUni({...newUni, departments: e.target.value})} />
              <button type="submit" className="w-full bg-emerald-600 text-white py-2 rounded">Ajouter</button>
            </form>
            <div className="lg:col-span-2 space-y-2">
              {state.universities.length === 0 ? (
                <div className="bg-[#131b2e] p-8 rounded-xl border border-slate-800 text-center text-slate-400">
                  Aucune université
                </div>
              ) : (
                state.universities.map(u => (
                  <div key={u.id} className="bg-[#131b2e] p-4 rounded flex justify-between items-center border border-slate-800">
                    <div>
                      <p className="text-white font-bold">{u.name}</p>
                      <p className="text-xs text-slate-400">{u.departments.length} département{u.departments.length > 1 ? 's' : ''}</p>
                    </div>
                    <button onClick={async () => { if(window.confirm('Supprimer cette université ?')) { try { await deleteUniversity(u.id); refreshGlobalData(); showNotification('Université supprimée', 'success'); } catch(e: any) { showNotification(e.message || 'Erreur', 'error'); }}}} className="text-red-400 hover:text-red-300 transition-colors"><Trash2 size={18}/></button>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <form onSubmit={handleCreateCategory} className="bg-[#131b2e] p-6 rounded-xl border border-slate-800 space-y-4 h-fit">
              <h3 className="text-white font-bold">Ajouter Catégorie</h3>
              <input 
                className="w-full p-2 bg-[#0B1120] text-white rounded" 
                placeholder="Nom de la catégorie" 
                value={newCategory.label} 
                onChange={e => setNewCategory({...newCategory, label: e.target.value})} 
              />
              <button type="submit" className="w-full bg-emerald-600 text-white py-2 rounded flex items-center justify-center gap-2">
                <Plus size={16} />
                Ajouter
              </button>
            </form>
            <div className="lg:col-span-2 space-y-2">
              {expenseCategories.length === 0 ? (
                <div className="bg-[#131b2e] p-8 rounded-xl border border-slate-800 text-center text-slate-400">
                  Aucune catégorie
                </div>
              ) : (
                expenseCategories.map(cat => (
                  <div key={cat.id} className="bg-[#131b2e] p-4 rounded flex justify-between items-center border border-slate-800">
                    <div>
                      <p className="text-white font-bold">{cat.label}</p>
                      <p className="text-xs text-slate-400">
                        Créée le {new Date(cat.created_at).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                    <button 
                      onClick={() => handleDeleteCategory(cat.id)} 
                      className="text-red-400 hover:text-red-300 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default SettingsInterface;