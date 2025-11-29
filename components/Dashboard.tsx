import React, { useMemo } from 'react';
import { Installment, InstallmentStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { DollarSign, CheckCircle, Clock } from 'lucide-react';

interface DashboardProps {
  installments: Installment[];
}

// Fix: Define interface for chart data to type the reduce accumulator correctly
interface ChartData {
  name: string;
  total: number;
  paid: number;
  pending: number;
}

const Dashboard: React.FC<DashboardProps> = ({ installments }) => {
  
  const stats = useMemo(() => {
    const total = installments.reduce((acc, curr) => acc + curr.amount, 0);
    const paid = installments
      .filter(i => i.status === InstallmentStatus.PAID)
      .reduce((acc, curr) => acc + curr.amount, 0);
    const pending = total - paid;
    return { total, paid, pending };
  }, [installments]);

  const chartData = useMemo(() => {
    // Group by Month/Year
    // Fix: Use typed Record instead of any to avoid 'unknown' type errors
    const grouped = installments.reduce((acc, curr) => {
      const date = new Date(curr.dueDate);
      const key = `${date.getMonth() + 1}/${date.getFullYear()}`;
      
      if (!acc[key]) {
        acc[key] = { name: key, total: 0, paid: 0, pending: 0 };
      }
      
      acc[key].total += curr.amount;
      if (curr.status === InstallmentStatus.PAID) {
        acc[key].paid += curr.amount;
      } else {
        acc[key].pending += curr.amount;
      }
      return acc;
    }, {} as Record<string, ChartData>);

    return Object.values(grouped).sort((a: ChartData, b: ChartData) => {
      // Fix: a and b are now correctly typed as ChartData
      const [ma, ya] = a.name.split('/').map(Number);
      const [mb, yb] = b.name.split('/').map(Number);
      return new Date(ya, ma - 1).getTime() - new Date(yb, mb - 1).getTime();
    }).slice(-6); // Last 6 months
  }, [installments]);

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Previsto</p>
              <h3 className="text-2xl font-bold text-slate-900">{formatCurrency(stats.total)}</h3>
            </div>
            <div className="p-3 bg-blue-50 rounded-full">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Pago</p>
              <h3 className="text-2xl font-bold text-emerald-600">{formatCurrency(stats.paid)}</h3>
            </div>
            <div className="p-3 bg-emerald-50 rounded-full">
              <CheckCircle className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Pendente</p>
              <h3 className="text-2xl font-bold text-amber-600">{formatCurrency(stats.pending)}</h3>
            </div>
            <div className="p-3 bg-amber-50 rounded-full">
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Evolução de Despesas</h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `R$ ${value}`} />
              <Tooltip 
                cursor={{ fill: '#f1f5f9' }}
                contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="paid" name="Pago" stackId="a" fill="#10b981" radius={[0, 0, 4, 4]} barSize={40} />
              <Bar dataKey="pending" name="Pendente" stackId="a" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;