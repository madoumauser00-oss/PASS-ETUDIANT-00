import { createClient } from '@supabase/supabase-js';
import type { Student, University, FinancialRecord, User, SystemUser, ExpenseCategory } from '../types';
import { UserRole } from '../types';

// --- CONFIGURATION VIA .ENV.LOCAL ---
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey || supabaseUrl === 'your_supabase_url_here' || supabaseAnonKey === 'your_supabase_anon_key_here') {
  console.error('⚠️ Configuration Supabase manquante');
  console.error('Veuillez configurer VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY dans le fichier .env.local');
}

// Créer le client même si les variables ne sont pas définies pour éviter le crash
// Les erreurs seront gérées lors des appels API
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);

// --- AUTHENTIFICATION ---
export const signIn = async (email: string, password: string): Promise<{ user: User | null, error: string | null }> => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { user: null, error: error.message };
  if (!data.user) return { user: null, error: "Utilisateur introuvable" };

  const { data: roleData, error: roleError } = await supabase
    .from('user_roles')
    .select('role, name')
    .eq('id', data.user.id)
    .single();

  if (roleError || !roleData) {
    await supabase.auth.signOut();
    return { user: null, error: "Accès refusé : Aucun rôle assigné." };
  }

  return { user: { id: data.user.id, email: data.user.email || '', name: roleData.name || 'Utilisateur', role: roleData.role as UserRole }, error: null };
};

export const signOut = async () => { await supabase.auth.signOut(); };

export const getCurrentUser = async (): Promise<User | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: roleData } = await supabase.from('user_roles').select('role, name').eq('id', user.id).single();
  if (!roleData) return null;
  return { id: user.id, email: user.email || '', name: roleData.name || 'Utilisateur', role: roleData.role as UserRole };
};

// --- SYSTEM (ROOT) ---
export const fetchSystemUsers = async (): Promise<SystemUser[]> => {
  const { data, error } = await supabase.rpc('get_all_system_users');
  if (error) { console.error("Erreur système:", error); return []; }
  const parsedData = typeof data === 'string' ? JSON.parse(data) : data;
  if (!Array.isArray(parsedData)) return [];
  return parsedData.map((u: any) => ({ id: u.id, email: u.email, name: u.name, role: u.role as UserRole, lastSignIn: u.last_sign_in_at, createdAt: u.created_at, bannedUntil: u.banned_until }));
};

export const createSystemUser = async (email: string, password: string, name: string, role: string) => {
  try {
    // Créer l'utilisateur dans Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: undefined,
        data: {
          name: name
        }
      }
    });

    if (authError) {
      // Messages d'erreur plus clairs
      if (authError.message.includes('already registered') || authError.message.includes('already exists')) {
        throw new Error('Cet email est déjà utilisé');
      }
      throw new Error(authError.message);
    }

    if (!authData.user) {
      throw new Error('Impossible de créer l'utilisateur. Vérifiez que la confirmation email est désactivée dans Supabase.');
    }

    // Utiliser la fonction RPC pour assigner le rôle (contourne RLS)
    const { data: roleData, error: roleError } = await supabase.rpc('assign_user_role', {
      p_user_id: authData.user.id,
      p_role: role,
      p_name: name
    });

    if (roleError) {
      console.error('Erreur assignation rôle:', roleError);
      throw new Error(roleError.message);
    }

    if (roleData && roleData.success === false) {
      throw new Error(roleData.error || 'Erreur lors de l'assignation du rôle');
    }

    return { success: true, user: authData.user };
  } catch (error: any) {
    console.error('Erreur création utilisateur système:', error);
    throw error;
  }
};

export const deleteSystemUser = async (userId: string) => {
  try {
    // Utiliser la fonction RPC pour supprimer (contourne RLS)
    const { data, error } = await supabase.rpc('delete_system_user', { 
      p_user_id: userId 
    });

    if (error) {
      throw new Error(error.message);
    }

    if (data && data.success === false) {
      throw new Error(data.error || 'Erreur lors de la suppression');
    }

    return { success: true };
  } catch (error: any) {
    console.error('Erreur suppression utilisateur système:', error);
    throw error;
  }
};

// --- DATA ---
export const fetchUniversities = async (): Promise<University[]> => {
  try {
    const { data, error } = await supabase.from('universities').select('*');
    if (error) {
     if (error.message?.includes('Failed to fetch')) throw new Error("Erreur réseau");
     console.error('Erreur fetchUniversities:', error);
     return [];
    }
    return (data && Array.isArray(data)) ? data : [];
  } catch (e) {
    console.error('Erreur dans fetchUniversities:', e);
    throw e;
  }
};

export const createUniversity = async (name: string, departments: string[]) => {
  const { data, error } = await supabase.from('universities').insert({ name, departments }).select().single();
  if (error) throw error; return data;
};

export const deleteUniversity = async (id: string) => {
  const { error } = await supabase.from('universities').delete().eq('id', id);
  if (error) throw error;
};

export const checkStudentDuplicates = async (matricule: string, transactionId: string, fullName: string) => {
  const { data, error } = await supabase.rpc('check_student_duplicates', { 
    p_matricule: matricule, 
    p_transaction_id: transactionId, 
    p_full_name: fullName 
  });
  if (error) return { error: error.message };
  if (data.error) return { error: data.error };
  return { error: null };
};

export const fetchStudents = async (): Promise<Student[]> => {
  try {
    const { data, error } = await supabase.from('students').select(`*, university:universities(name), consumptions(*)`).order('registration_date', { ascending: false });
    if (error) {
      if (error.message?.includes('Failed to fetch') || error.message.includes('Network')) throw new Error("Erreur réseau");
      console.error('Erreur fetchStudents:', error);
      return [];
    }
    if (!data || !Array.isArray(data)) return [];
    return data.map((s: any) => ({
      id: s.id, fullName: s.full_name, email: s.email, phone: s.phone, universityId: s.university_id, universityName: s.university?.name,
      department: s.department, matricule: s.matricule, transactionId: s.transaction_id, cnamgsFile: s.cnamgs_file,
      registrationDate: s.registration_date, isBlocked: s.is_blocked,
      consumptions: (s.consumptions && Array.isArray(s.consumptions)) ? s.consumptions.map((c: any) => ({ id: c.id, date: c.date, amount: c.amount, pharmacyName: c.pharmacy_name })) : []
    }));
  } catch (e) {
    console.error('Erreur dans fetchStudents:', e);
    throw e;
  }
};

export const createStudent = async (student: Partial<Student>) => {
  const { data, error } = await supabase.from('students').insert({
    full_name: student.fullName, email: student.email, phone: student.phone, university_id: student.universityId,
    department: student.department, matricule: student.matricule, transaction_id: student.transactionId,
    cnamgs_file: student.cnamgsFile, is_blocked: false
  }).select().single();
  if (error) throw error;
  try { await createFinancialRecord({ type: 'CREDIT', amount: 12000, reason: `Inscription: ${student.fullName}`, category: 'Inscription' }); } catch (e) {}
  return data;
};

export const toggleBlockStudent = async (studentId: string, currentStatus: boolean) => {
  await supabase.from('students').update({ is_blocked: !currentStatus }).eq('id', studentId);
};

export const createConsumption = async (studentId: string, amount: number, pharmacyName: string) => {
  const { data, error } = await supabase.rpc('add_consumption_transaction', { p_student_id: studentId, p_amount: amount, p_pharmacy_name: pharmacyName });
  if (error) throw new Error(error.message);
  if (data && data.success === false) throw new Error(data.error || "Refusé");
  return data;
};

export const fetchFinancials = async (): Promise<FinancialRecord[]> => {
  try {
    const { data, error } = await supabase.from('financial_transactions').select('*').order('created_at', { ascending: false });
    if (error) {
      console.error('Erreur fetchFinancials:', error);
      return [];
    }
    if (!data || !Array.isArray(data)) return [];
    return data.map((d: any) => ({ id: d.id, type: d.type, amount: d.amount, reason: d.reason, category: d.category, date: d.created_at }));
  } catch (e) {
    console.error('Erreur dans fetchFinancials:', e);
    return [];
  }
};

export const createFinancialRecord = async (record: Partial<FinancialRecord>) => {
  const user = await supabase.auth.getUser();
  await supabase.from('financial_transactions').insert({
    type: record.type, amount: record.amount, reason: record.reason, category: record.category, created_by: user.data.user?.id
  });
};

export const uploadStudentDocument = async (file: File, matricule: string): Promise<string | null> => {
  try {
    const fileExt = file.name.split('.').pop();
    const filePath = `${matricule.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.${fileExt}`;
    const { error } = await supabase.storage.from('documents').upload(filePath, file);
    if (error) throw error;
    return filePath;
  } catch (e) { console.error(e); return null; }
};

export const getStudentDocumentUrl = async (filePath: string): Promise<string | null> => {
  const { data } = await supabase.storage.from('documents').createSignedUrl(filePath, 3600);
  return data?.signedUrl || null;
};

export const fetchExpenseCategories = async (): Promise<ExpenseCategory[]> => {
  try {
    const { data, error } = await supabase.from('expense_categories').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  } catch (error: any) {
    console.error('Erreur chargement catégories:', error);
    return [];
  }
};
