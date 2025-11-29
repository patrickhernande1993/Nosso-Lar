import React, { useState } from 'react';
import { Installment, InstallmentStatus } from '../types';
import { Trash2, Edit2, FileText, ExternalLink, Calendar, CheckCircle2, Clock, Loader2 } from 'lucide-react';

interface InstallmentListProps {
  installments: Installment[];
  onDelete: (id: string) => Promise<void>;
  onEdit: (installment: Installment) => void;
}

const InstallmentList: React.FC<InstallmentListProps> = ({ installments, onDelete, onEdit }) => {
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '--/--/----';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const [y, m, d] = parts;
    return `${d}/${m}/${y}`;
  };

  const handleDeleteClick = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setDeletingId(id);
      await onDelete(id);
    } catch (error) {
      console.error("Error deleting:", error);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 text-slate-800 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 font-semibold">Descrição</th>
              <th className="px-6 py-4 font-semibold">Vencimento</th>
              <th className="px-6 py-4 font-semibold">Valor</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 font-semibold">Comprovante</th>
              <th className="px-6 py-4 font-semibold text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {installments.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                  Nenhuma parcela encontrada nesta categoria.
                </td>
              </tr>
            ) : (
              installments.map((installment) => (
                <tr key={installment.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4 font-medium text-slate-900">{installment.description}</td>
                  <td className="px-6 py-4 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    {formatDate(installment.dueDate)}
                  </td>
                  <td className="px-6 py-4 font-medium">{formatCurrency(installment.amount)}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                      installment.status === InstallmentStatus.PAID 
                        ? 'bg-emerald-100 text-emerald-700' 
                        : 'bg-amber-100 text-amber-700'
                    }`}>
                      {installment.status === InstallmentStatus.PAID 
                        ? <><CheckCircle2 className="w-3 h-3" /> Pago</>
                        : <><Clock className="w-3 h-3" /> Pendente</>
                      }
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {installment.attachment ? (
                      <button 
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewImage(installment.attachment!);
                        }}
                        className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 text-xs font-medium border border-indigo-200 px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 transition-colors"
                      >
                        <FileText className="w-3 h-3" />
                        Ver Anexo
                      </button>
                    ) : (
                      <span className="text-slate-400 text-xs italic">Sem anexo</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button 
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(installment);
                      }}
                      disabled={deletingId === installment.id}
                      className="p-1.5 hover:bg-slate-200 rounded text-slate-500 hover:text-indigo-600 transition-colors disabled:opacity-30"
                      title="Editar"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      type="button"
                      onClick={(e) => handleDeleteClick(installment.id, e)}
                      disabled={deletingId === installment.id}
                      className="p-1.5 hover:bg-red-50 rounded text-slate-500 hover:text-red-600 transition-colors disabled:opacity-50"
                      title="Excluir"
                    >
                      {deletingId === installment.id ? (
                        <Loader2 className="w-4 h-4 animate-spin text-red-600" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Image Preview Modal */}
      {previewImage && (
        <div 
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-3xl max-h-[90vh]">
             <img src={previewImage} alt="Comprovante" className="max-w-full max-h-[85vh] rounded-lg shadow-2xl" />
             <button 
                type="button"
                className="absolute -top-10 right-0 text-white hover:text-slate-300 bg-white/10 px-3 py-1 rounded-full backdrop-blur-md"
                onClick={(e) => {
                  e.stopPropagation();
                  setPreviewImage(null);
                }}
             >
               Fechar <ExternalLink className="w-4 h-4 inline ml-1"/>
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstallmentList;