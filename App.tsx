import React, { useState, useEffect } from 'react';
import { Installment, InstallmentStatus, ExpenseCategory, User } from './types';
import Dashboard from './components/Dashboard';
import InstallmentList from './components/InstallmentList';
import InstallmentForm from './components/InstallmentForm';
import BulkGeneratorModal from './components/BulkGeneratorModal';
import Login from './components/Login';
import { getExpenses, createExpense, createManyExpenses, updateExpense, deleteExpense } from './services/expenseService';
import { 
  LayoutDashboard, 
  Home, 
  FileSignature, 
  Building2, 
  Zap, 
  Armchair, 
  Plus,
  Loader2,
  AlertCircle,
  RefreshCw,
  Heart,
  Trash2,
  LogOut,
  Layers
} from 'lucide-react';

type ViewType = 'dashboard' | ExpenseCategory;

function App() {
  // Auth State
  const [user, setUser] = useState<User | null>(null);
  
  // App State
  const [view, setView] = useState<ViewType>('dashboard');
  const [installments, setInstallments] = useState<Installment[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showBulkForm, setShowBulkForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Installment | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Delete Modal State
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Check auth on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('nosso_lar_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Load data when user is logged in
  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getExpenses();
      setInstallments(data);
    } catch (err) {
      console.error(err);
      setError("Não foi possível carregar as despesas. Verifique a conexão com o Supabase.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = (loggedUser: User) => {
    localStorage.setItem('nosso_lar_user', JSON.stringify(loggedUser));
    setUser(loggedUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('nosso_lar_user');
    setUser(null);
    setInstallments([]);
  };

  const handleSave = async (data: Omit<Installment, 'id' | 'createdAt'>) => {
    try {
      if (editingItem) {
        // Optimistic update
        setInstallments(prev => prev.map(item => 
          item.id === editingItem.id ? { ...item, ...data } : item
        ));
        await updateExpense(editingItem.id, data);
        await loadData(); // Reload to ensure sync
      } else {
        const newItem = await createExpense(data);
        setInstallments(prev => [...prev, newItem]);
        await loadData();
      }
      setShowForm(false);
      setEditingItem(undefined);
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar dados. Tente novamente.");
      loadData(); // Revert optimistic updates on error
    }
  };

  const handleBulkSave = async (data: Omit<Installment, 'id' | 'createdAt'>[]) => {
    try {
      setIsLoading(true); // Show global loading while inserting
      await createManyExpenses(data);
      await loadData();
      setShowBulkForm(false);
    } catch (err) {
      console.error(err);
      alert("Erro ao gerar despesas em lote.");
      setIsLoading(false);
    }
  };

  const confirmDelete = (id: string) => {
    setItemToDelete(id);
  };

  const executeDelete = async () => {
    if (!itemToDelete) return;
    
    try {
      setIsDeleting(true);
      setInstallments(prev => prev.filter(item => item.id !== itemToDelete));
      await deleteExpense(itemToDelete);
      setItemToDelete(null);
    } catch (err) {
      console.error("Failed to delete:", err);
      await loadData();
      alert("Erro ao excluir. Verifique se você rodou o SQL de Políticas no Supabase.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEdit = (item: Installment) => {
    setEditingItem(item);
    setShowForm(true);
  };

  const handleAddNew = () => {
    setEditingItem(undefined);
    setShowForm(true);
  };

  const getPageTitle = () => {
    switch (view) {
      case 'dashboard': return 'Visão Geral';
      case ExpenseCategory.PARCELA: return 'Parcelas do Apê';
      case ExpenseCategory.PROMISSORIA: return 'Promissórias';
      case ExpenseCategory.CONDOMINIO: return 'Condomínio';
      case ExpenseCategory.ENERGIA: return 'Energia';
      case ExpenseCategory.PLANEJADOS: return 'Móveis Planejados';
      default: return 'Despesas';
    }
  };

  const NavButton = ({ target, icon: Icon, label }: { target: ViewType, icon: any, label: string }) => (
    <button
      onClick={() => setView(target)}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium whitespace-nowrap w-full text-left ${
        view === target 
          ? 'bg-indigo-50 text-indigo-700 shadow-sm border-r-4 border-indigo-600' 
          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-r-4 border-transparent'
      }`}
    >
      <Icon className="w-5 h-5 flex-shrink-0" />
      {label}
    </button>
  );

  // Render Login Screen if not authenticated
  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const filteredInstallments = view === 'dashboard' 
    ? installments 
    : installments.filter(i => i.category === view);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-900 font-sans">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-b md:border-r border-slate-200 md:h-screen sticky top-0 z-10 flex-shrink-0 flex flex-col shadow-sm justify-between">
        <div>
          <div className="p-6">
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <Heart className="w-6 h-6 text-red-500 fill-red-500 animate-pulse" />
              <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">Nosso Lar</span>
            </h1>
          </div>
          <nav className="flex md:flex-col gap-1 p-2 md:px-3 overflow-x-auto pb-4 md:pb-0">
            <NavButton target="dashboard" icon={LayoutDashboard} label="Dashboard" />
            <div className="md:my-2 border-t border-slate-100 hidden md:block"></div>
            <p className="hidden md:block px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 mt-4">
              Categorias
            </p>
            <NavButton target={ExpenseCategory.PARCELA} icon={Home} label="Parcelas" />
            <NavButton target={ExpenseCategory.PROMISSORIA} icon={FileSignature} label="Promissórias" />
            <NavButton target={ExpenseCategory.CONDOMINIO} icon={Building2} label="Condomínio" />
            <NavButton target={ExpenseCategory.ENERGIA} icon={Zap} label="Energia" />
            <NavButton target={ExpenseCategory.PLANEJADOS} icon={Armchair} label="Planejados" />
          </nav>
        </div>

        {/* User Profile Footer */}
        <div className="hidden md:block p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl mb-2">
            <span className="text-2xl">{user.avatar}</span>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-semibold text-slate-800 truncate">Olá, {user.name}</p>
              <p className="text-xs text-slate-500">Acesso Admin</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 text-sm text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" /> Sair
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full relative">
        <header className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">
                {getPageTitle()}
              </h2>
              <p className="text-slate-500 mt-1 text-sm">
                {view === 'dashboard' 
                  ? `Resumo financeiro de ${user.name}.` 
                  : `Gerenciamento de ${getPageTitle().toLowerCase()}.`}
              </p>
            </div>
            <button 
              onClick={loadData} 
              disabled={isLoading}
              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-all"
              title="Atualizar dados"
            >
              <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
          
          <div className="flex items-center gap-3">
             {/* Mobile Logout */}
            <button 
               onClick={handleLogout} 
               className="md:hidden p-2 text-red-600 bg-red-50 rounded-lg"
               title="Sair"
            >
               <LogOut className="w-5 h-5" />
            </button>

            {view !== 'dashboard' && (
              <>
                {/* Botão de Geração em Lote (exibido em todas as categorias exceto Dashboard) */}
                <button
                  onClick={() => setShowBulkForm(true)}
                  className="bg-white text-indigo-600 border border-indigo-200 px-4 py-2.5 rounded-xl font-medium hover:bg-indigo-50 active:scale-95 transition-all flex items-center gap-2"
                  title="Gerar Carnê / Várias Parcelas"
                >
                  <Layers className="w-5 h-5" />
                  <span className="hidden sm:inline">Gerar Carnê</span>
                </button>

                <button
                  onClick={handleAddNew}
                  className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition-all flex items-center gap-2 flex-1 sm:flex-none justify-center"
                >
                  <Plus className="w-5 h-5" />
                  <span className="hidden sm:inline">Nova Despesa</span>
                  <span className="sm:hidden">Novo</span>
                </button>
              </>
            )}
          </div>
        </header>

        {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3 animate-fade-in">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p>{error}</p>
                <button onClick={loadData} className="ml-auto text-sm font-semibold underline hover:text-red-800">Tentar novamente</button>
            </div>
        )}

        {isLoading && installments.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400">
            <Loader2 className="w-10 h-10 animate-spin mb-3 text-indigo-500" />
            <p>Sincronizando dados...</p>
          </div>
        ) : (
          <div className="animate-fade-in">
            {view === 'dashboard' ? (
              <Dashboard installments={installments} />
            ) : (
              <InstallmentList 
                installments={filteredInstallments} 
                onDelete={async (id) => confirmDelete(id)} 
                onEdit={handleEdit} 
              />
            )}
          </div>
        )}
      </main>

      {/* Modal Form */}
      {showForm && (
        <InstallmentForm
          onSave={handleSave}
          onClose={() => {
            setShowForm(false);
            setEditingItem(undefined);
          }}
          initialData={editingItem}
          initialCategory={view !== 'dashboard' ? view : undefined}
        />
      )}

      {/* Bulk Generator Modal */}
      {showBulkForm && view !== 'dashboard' && (
        <BulkGeneratorModal
          onSave={handleBulkSave}
          onClose={() => setShowBulkForm(false)}
          defaultCategory={view}
        />
      )}

      {/* Modal de Confirmação de Exclusão */}
      {itemToDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-scale-in">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Excluir Despesa?</h3>
              <p className="text-slate-500 text-sm mb-6">
                Tem certeza que deseja remover este item? Esta ação não poderá ser desfeita.
              </p>
              <div className="flex gap-3 w-full">
                <button
                  onClick={() => setItemToDelete(null)}
                  disabled={isDeleting}
                  className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 font-medium rounded-lg hover:bg-slate-200 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={executeDelete}
                  disabled={isDeleting}
                  className="flex-1 px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                >
                  {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Excluir'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;