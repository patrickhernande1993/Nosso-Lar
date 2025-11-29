import React, { useState, useEffect, useRef } from 'react';
import { Installment, InstallmentStatus, ExpenseCategory } from '../types';
import { analyzeReceiptImage } from '../services/geminiService';
import { X, Upload, Loader2, FileText, Check } from 'lucide-react';

interface InstallmentFormProps {
  onSave: (installment: Omit<Installment, 'id' | 'createdAt'>) => void;
  onClose: () => void;
  initialData?: Installment;
  initialCategory?: ExpenseCategory;
}

const InstallmentForm: React.FC<InstallmentFormProps> = ({ onSave, onClose, initialData, initialCategory }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<string>('');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<InstallmentStatus>(InstallmentStatus.PENDING);
  const [category, setCategory] = useState<ExpenseCategory>(ExpenseCategory.PARCELA);
  const [attachment, setAttachment] = useState<string | undefined>(undefined);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Set default values
  useEffect(() => {
    if (initialData) {
      setDescription(initialData.description);
      setAmount(initialData.amount.toString());
      setDueDate(initialData.dueDate);
      setStatus(initialData.status);
      setCategory(initialData.category);
      setAttachment(initialData.attachment);
    } else {
      const now = new Date();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const year = now.getFullYear();
      
      // Smart default description based on category
      let defaultDesc = `Despesa ${month}/${year}`;
      const targetCategory = initialCategory || ExpenseCategory.PARCELA;
      
      switch (targetCategory) {
        case ExpenseCategory.PARCELA: defaultDesc = `Parcela Apê ${month}/${year}`; break;
        case ExpenseCategory.PROMISSORIA: defaultDesc = `Promissória ${month}/${year}`; break;
        case ExpenseCategory.CONDOMINIO: defaultDesc = `Condomínio ${month}/${year}`; break;
        case ExpenseCategory.ENERGIA: defaultDesc = `Energia ${month}/${year}`; break;
        case ExpenseCategory.PLANEJADOS: defaultDesc = `Móveis Planejados ${month}/${year}`; break;
      }

      setDescription(defaultDesc);
      setDueDate(now.toISOString().split('T')[0]);
      setCategory(targetCategory);
    }
  }, [initialData, initialCategory]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        setAttachment(base64String);
        
        // Auto-fill using Gemini
        if (!initialData) {
          setIsAnalyzing(true);
          const analysis = await analyzeReceiptImage(base64String);
          
          if (analysis.amount) setAmount(analysis.amount.toString());
          if (analysis.date) setDueDate(analysis.date);
          if (analysis.description) {
              setDescription(prev => `${prev} - ${analysis.description}`);
          }
          
          setIsAnalyzing(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      description,
      amount: parseFloat(amount) || 0,
      dueDate,
      status,
      category,
      attachment
    });
  };

  const getCategoryLabel = (cat: ExpenseCategory) => {
    switch (cat) {
      case ExpenseCategory.PARCELA: return 'Parcela do Apê';
      case ExpenseCategory.PROMISSORIA: return 'Promissória';
      case ExpenseCategory.CONDOMINIO: return 'Condomínio';
      case ExpenseCategory.ENERGIA: return 'Energia';
      case ExpenseCategory.PLANEJADOS: return 'Móveis Planejados';
      default: return cat;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 className="text-lg font-bold text-slate-800">
            {initialData ? 'Editar Despesa' : 'Nova Despesa'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          
          {/* File Upload Area */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Comprovante / Boleto</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                attachment ? 'border-emerald-500 bg-emerald-50' : 'border-slate-300 hover:border-indigo-400 hover:bg-indigo-50'
              }`}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*" 
                className="hidden" 
              />
              
              {isAnalyzing ? (
                <div className="flex flex-col items-center text-indigo-600">
                  <Loader2 className="w-8 h-8 animate-spin mb-2" />
                  <span className="text-sm font-medium">Analisando imagem com IA...</span>
                </div>
              ) : attachment ? (
                <div className="flex flex-col items-center text-emerald-700">
                  <Check className="w-8 h-8 mb-2" />
                  <span className="text-sm font-medium">Comprovante anexado</span>
                  <span className="text-xs text-emerald-600 mt-1">Clique para alterar</span>
                </div>
              ) : (
                <div className="flex flex-col items-center text-slate-500">
                  <Upload className="w-8 h-8 mb-2" />
                  <span className="text-sm font-medium">Clique para anexar foto</span>
                  <span className="text-xs text-slate-400 mt-1">A IA preencherá os dados automaticamente</span>
                </div>
              )}
            </div>
            {attachment && (
              <div className="mt-2 h-20 w-20 relative rounded-lg overflow-hidden border border-slate-200">
                <img src={attachment} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Categoria</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
              >
                {Object.values(ExpenseCategory).map((cat) => (
                  <option key={cat} value={cat}>{getCategoryLabel(cat)}</option>
                ))}
              </select>
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Descrição</label>
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                placeholder="Ex: Parcela Mensal 01/2024"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Data Vencimento</label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Valor (R$)</label>
              <input
                type="number"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                placeholder="0.00"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
              <div className="flex bg-slate-100 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setStatus(InstallmentStatus.PENDING)}
                  className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                    status === InstallmentStatus.PENDING 
                      ? 'bg-white text-amber-600 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  Pendente
                </button>
                <button
                  type="button"
                  onClick={() => setStatus(InstallmentStatus.PAID)}
                  className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                    status === InstallmentStatus.PAID 
                      ? 'bg-white text-emerald-600 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  Pago
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isAnalyzing}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InstallmentForm;