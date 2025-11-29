import React, { useState } from 'react';
import { Installment, InstallmentStatus, ExpenseCategory } from '../types';
import { X, Layers, Loader2, Calendar } from 'lucide-react';

interface BulkGeneratorModalProps {
  onSave: (expenses: Omit<Installment, 'id' | 'createdAt'>[]) => void;
  onClose: () => void;
  defaultCategory: ExpenseCategory;
}

const BulkGeneratorModal: React.FC<BulkGeneratorModalProps> = ({ onSave, onClose, defaultCategory }) => {
  // Defaults specifically tailored for the user's "Promissória" request
  const [descriptionBase, setDescriptionBase] = useState('Promissória');
  const [amount, setAmount] = useState('');
  const [installmentsCount, setInstallmentsCount] = useState(42);
  const [startDate, setStartDate] = useState('2025-07-10');
  const [category, setCategory] = useState<ExpenseCategory>(defaultCategory);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);

    const expenses: Omit<Installment, 'id' | 'createdAt'>[] = [];
    const baseDate = new Date(startDate); // Note: Date parsing can be tricky with timezones, assuming local input

    for (let i = 0; i < installmentsCount; i++) {
      // Calculate date for this installment
      const currentDate = new Date(baseDate.getFullYear(), baseDate.getMonth() + i, baseDate.getDate());
      
      // Format to YYYY-MM-DD
      const year = currentDate.getFullYear();
      const month = String(currentDate.getMonth() + 1).padStart(2, '0');
      const day = String(currentDate.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;

      expenses.push({
        description: `${descriptionBase} ${i + 1}/${installmentsCount}`,
        amount: parseFloat(amount) || 0,
        dueDate: formattedDate,
        status: InstallmentStatus.PENDING,
        category: category,
      });
    }

    // Simulate a small delay for better UX
    await new Promise(resolve => setTimeout(resolve, 500));
    
    onSave(expenses);
    setIsGenerating(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col animate-scale-in">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-indigo-50 to-violet-50">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-800">Gerar Carnê em Lote</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg text-sm text-blue-700">
            Isso irá criar múltiplas despesas de uma vez. As datas de vencimento serão incrementadas mensalmente.
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Categoria</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-slate-100 text-slate-500 outline-none cursor-not-allowed"
                disabled
              >
                <option value={category}>{category}</option>
              </select>
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Descrição Base</label>
              <input
                type="text"
                required
                value={descriptionBase}
                onChange={(e) => setDescriptionBase(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Ex: Promissória"
              />
              <p className="text-xs text-slate-400 mt-1">Será salvo como: "{descriptionBase} 1/42", "{descriptionBase} 2/42"...</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Qtd. Parcelas</label>
              <input
                type="number"
                min="2"
                max="120"
                required
                value={installmentsCount}
                onChange={(e) => setInstallmentsCount(parseInt(e.target.value))}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Valor por Parcela</label>
              <input
                type="number"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="R$ 0,00"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Data da 1ª Parcela</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Layers className="w-4 h-4" />}
              Gerar {installmentsCount} Parcelas
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BulkGeneratorModal;