// src/context/AppContext.tsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

// Définition des types
export interface Student {
  id: string;
  full_name: string;
  matricule: string;
  university: string;
  department: string;
  status: 'ACTIVE' | 'BLOCKED';
  balance: number; // Calculé dynamiquement
}

interface AppContextType {
  students: Student[];
  loading: boolean;
  addStudent: (data: any) => Promise<void>;
  processConsumption: (studentId: string, amount: number, pharmacyId: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  // Charger les étudiants au démarrage
  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    const { data, error } = await supabase.from('students').select('*');
    if (error) console.error('Erreur chargement:', error);
    else setStudents(data || []);
    setLoading(false);
  };

  const addStudent = async (studentData: any) => {
    const { error } = await supabase.from('students').insert([{
      full_name: studentData.fullName,
      matricule: studentData.matricule,
      university: studentData.university,
      department: studentData.department,
      transaction_id: studentData.transactionId
    }]);
    if (!error) fetchStudents(); // Recharger la liste
  };

  const processConsumption = async (studentId: string, amount: number, pharmacyId: string) => {
    await supabase.from('consumptions').insert([{ student_id: studentId, amount, pharmacy_id: pharmacyId }]);
    // Ici on pourrait recalculer le solde
  };

  return (
    <AppContext.Provider value={{ students, loading, addStudent, processConsumption }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};