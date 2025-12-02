import React, { useState, useRef } from 'react';
// @ts-ignore
import html2canvas from 'html2canvas';
import type { University, User } from '../types';
import { createStudent, checkStudentDuplicates, uploadStudentDocument } from '../lib/supabaseClient';
import Header from '../components/Header';

interface RegistrationProps {
  universities: University[];
  onRegisterSuccess: () => void;
  onBack: () => void;
  showNotification: (msg: string, type: 'success' | 'error') => void;
  currentUser: User | null;
  onLogout: () => void;
}

const Registration: React.FC<RegistrationProps> = ({ universities, onRegisterSuccess, onBack, showNotification, currentUser, onLogout }) => {
  const [formData, setFormData] = useState({ fullName: '', email: '', phone: '', universityId: '', department: '', matricule: '', transactionId: '' });
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setIsSubmitting(true);
    try {
      const duplicateCheck = await checkStudentDuplicates(formData.matricule, formData.transactionId, formData.fullName);
      if (duplicateCheck.error) { showNotification(duplicateCheck.error, 'error'); setIsSubmitting(false); return; }
      
      let uploadedFilePath = file ? await uploadStudentDocument(file, formData.matricule) : null;
      await createStudent({ ...formData, cnamgsFile: uploadedFilePath });
      
      showNotification(`Étudiant enregistré !`, 'success');
      onRegisterSuccess();
      setFormData({ fullName: '', email: '', phone: '', universityId: '', department: '', matricule: '', transactionId: '' });
      setFile(null);
    } catch (err: any) { showNotification(err.message, 'error'); } finally { setIsSubmitting(false); }
  };

  const handleDownloadReceipt = async () => {
    const element = document.getElementById('recipisse');
    if (!element) return;
    const canvas = await html2canvas(element, { scale: 2, backgroundColor: '#fff' });
    const link = document.createElement('a');
    link.href = canvas.toDataURL("image/png");
    link.download = `Recipisse_${formData.fullName || 'etudiant'}.png`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-[#0B1120] flex flex-col">
      <Header title="Enregistrement" currentUser={currentUser} onLogout={onLogout} onBack={onBack} />
      <div className="flex-1 p-8 max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[#131b2e] p-8 rounded-2xl shadow-lg border border-slate-800">
          <h2 className="text-xl font-bold text-white mb-6">Nouveau Dossier</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <input required type="text" className="w-full px-4 py-3 rounded-lg bg-[#0B1120] border border-slate-700 text-white" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} placeholder="Nom Complet" />
            <div className="grid grid-cols-2 gap-4">
              <input required type="tel" className="w-full px-4 py-3 rounded-lg bg-[#0B1120] border border-slate-700 text-white" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="Téléphone" />
              <input required type="email" className="w-full px-4 py-3 rounded-lg bg-[#0B1120] border border-slate-700 text-white" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="Email" />
            </div>
            <select required className="w-full px-4 py-3 rounded-lg bg-[#0B1120] border border-slate-700 text-white" value={formData.universityId} onChange={e => setFormData({...formData, universityId: e.target.value, department: ''})}>
              <option value="">Université...</option>
              {universities.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
            <select required className="w-full px-4 py-3 rounded-lg bg-[#0B1120] border border-slate-700 text-white" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})}>
              <option value="">Département...</option>
              {universities.find(u => u.id === formData.universityId)?.departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <input required type="text" className="w-full px-4 py-3 rounded-lg bg-[#0B1120] border border-slate-700 text-white" value={formData.matricule} onChange={e => setFormData({...formData, matricule: e.target.value.toUpperCase()})} placeholder="Matricule" />
            <input required type="text" className="w-full px-4 py-3 rounded-lg bg-[#0B1120] border border-slate-700 text-white" value={formData.transactionId} onChange={e => setFormData({...formData, transactionId: e.target.value.toUpperCase()})} placeholder="ID Transaction Airtel" />
            <input type="file" ref={fileInputRef} accept=".pdf,.jpg" className="w-full text-slate-400" onChange={e => setFile(e.target.files?.[0] || null)} />
            <button type="submit" disabled={isSubmitting} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-lg font-bold">{isSubmitting ? "En cours..." : "Enregistrer (+12000)"}</button>
          </form>
        </div>
        <div id="recipisse" className="bg-white text-slate-800 p-8 rounded-2xl flex flex-col justify-between h-[600px]">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-emerald-700 mb-4">RÉCÉPISSÉ PROVISOIRE</h1>
              <p className="text-sm text-slate-500">Date: {new Date().toLocaleDateString()}</p>
            </div>
            <div className="space-y-3 text-sm">
               <p><strong>Nom:</strong> {formData.fullName || '...'}</p>
               <p><strong>Matricule:</strong> {formData.matricule || '...'}</p>
               <p><strong>Transaction:</strong> {formData.transactionId || '...'}</p>
               <p className="mt-4 pt-4 border-t text-emerald-600 font-bold text-xl text-center">Solde Initial: 12 000 XAF</p>
            </div>
            <button type="button" onClick={handleDownloadReceipt} className="w-full bg-slate-800 text-white py-3 rounded-lg no-print">Télécharger</button>
        </div>
      </div>
    </div>
  );
};
export default Registration;