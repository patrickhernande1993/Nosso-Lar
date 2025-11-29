import { supabase } from './supabaseClient';
import { Installment, InstallmentStatus, ExpenseCategory } from '../types';

// Mapeia o objeto do banco de dados (snake_case) para o objeto da aplicação (camelCase)
const mapFromDb = (row: any): Installment => ({
  id: row.id,
  description: row.description,
  amount: Number(row.amount),
  dueDate: row.due_date,
  status: row.status as InstallmentStatus,
  category: row.category as ExpenseCategory,
  attachment: row.attachment || undefined,
  createdAt: new Date(row.created_at).getTime()
});

export const getExpenses = async (): Promise<Installment[]> => {
  const { data, error } = await supabase
    .from('expenses')
    .select('*')
    .order('due_date', { ascending: true });

  if (error) {
    console.error('Erro ao buscar despesas:', error);
    throw error;
  }

  return (data || []).map(mapFromDb);
};

export const createExpense = async (expense: Omit<Installment, 'id' | 'createdAt'>): Promise<Installment> => {
  const { data, error } = await supabase
    .from('expenses')
    .insert([{
      description: expense.description,
      amount: expense.amount,
      due_date: expense.dueDate,
      status: expense.status,
      category: expense.category,
      attachment: expense.attachment
    }])
    .select()
    .single();

  if (error) {
    console.error('Erro ao criar despesa:', error);
    throw error;
  }

  return mapFromDb(data);
};

export const createManyExpenses = async (expenses: Omit<Installment, 'id' | 'createdAt'>[]): Promise<void> => {
  const dbPayload = expenses.map(expense => ({
    description: expense.description,
    amount: expense.amount,
    due_date: expense.dueDate,
    status: expense.status,
    category: expense.category,
    attachment: expense.attachment
  }));

  const { error } = await supabase
    .from('expenses')
    .insert(dbPayload);

  if (error) {
    console.error('Erro ao criar despesas em lote:', error);
    throw error;
  }
};

export const updateExpense = async (id: string, updates: Partial<Installment>): Promise<void> => {
  const dbUpdates: any = {};
  
  if (updates.description !== undefined) dbUpdates.description = updates.description;
  if (updates.amount !== undefined) dbUpdates.amount = updates.amount;
  if (updates.dueDate !== undefined) dbUpdates.due_date = updates.dueDate;
  if (updates.status !== undefined) dbUpdates.status = updates.status;
  if (updates.category !== undefined) dbUpdates.category = updates.category;
  if (updates.attachment !== undefined) dbUpdates.attachment = updates.attachment;

  const { error } = await supabase
    .from('expenses')
    .update(dbUpdates)
    .eq('id', id);

  if (error) {
    console.error('Erro ao atualizar despesa:', error);
    throw error;
  }
};

export const deleteExpense = async (id: string): Promise<void> => {
  // count: 'exact' garante que sabemos se uma linha foi realmente deletada
  const { error, count } = await supabase
    .from('expenses')
    .delete({ count: 'exact' }) 
    .eq('id', id);

  if (error) {
    console.error('Erro ao deletar despesa:', error);
    throw error;
  }

  if (count === 0) {
    throw new Error("Erro: A despesa não foi encontrada ou você não tem permissão para excluí-la.");
  }
};