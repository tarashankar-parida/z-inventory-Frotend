
import React, { useState, useEffect } from 'react';
import { Product, Supplier, StockTransaction } from './types';
import { ICONS } from './constants';
import Dashboard from './components/Dashboard';
import ProductManagement from './components/ProductManagement';
import SupplierManagement from './components/SupplierManagement';
import StockManagement from './components/StockManagement';
import Reports from './components/Reports';
import Login from './components/Login';
import Payment from './components/Payment';
import AdminPanel from './components/AdminPanel';
import { useAuth } from './contexts/AuthContext';
import { productsAPI, suppliersAPI, transactionsAPI } from './services/api';

const App: React.FC = () => {
  const { auth, logout } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'suppliers' | 'stock' | 'reports' | 'billing' | 'admin'>('dashboard');

  // Normalize data from backend
  const normalizeProduct = (product: any): Product => ({
    ...product,
    id: product._id || product.id,
    supplierId: typeof product.supplierId === 'object' ? product.supplierId._id : product.supplierId,
  });

  const normalizeSupplier = (supplier: any): Supplier => ({
    ...supplier,
    id: supplier._id || supplier.id,
  });

  const normalizeTransaction = (transaction: any): StockTransaction => ({
    ...transaction,
    id: transaction._id || transaction.id,
    productId: typeof transaction.productId === 'object' ? transaction.productId._id : transaction.productId,
    date: transaction.date || transaction.createdAt,
  });

  // Load data from backend
  useEffect(() => {
    if (auth.isAuthenticated) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isAuthenticated]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [productsData, suppliersData, transactionsData] = await Promise.all([
        productsAPI.getAll(),
        suppliersAPI.getAll(),
        transactionsAPI.getAll(),
      ]);

      setProducts(productsData.map(normalizeProduct));
      setSuppliers(suppliersData.map(normalizeSupplier));
      setTransactions(transactionsData.map(normalizeTransaction));
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };


  if (!auth.isAuthenticated) {
    return <Login />;
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading inventory data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg">
            <span className="font-bold text-xl">Z</span>
          </div>
          <div>
            <h1 className="font-bold text-slate-800 leading-none">Z-Inventory</h1>
            <p className="text-xs text-slate-400 mt-1">Manufacturer Edition</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <NavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={ICONS.DASHBOARD} label="Dashboard" />
          <NavItem active={activeTab === 'products'} onClick={() => setActiveTab('products')} icon={ICONS.PRODUCTS} label="Products" />
          <NavItem active={activeTab === 'suppliers'} onClick={() => setActiveTab('suppliers')} icon={ICONS.SUPPLIERS} label="Suppliers" />
          <NavItem active={activeTab === 'stock'} onClick={() => setActiveTab('stock')} icon={ICONS.STOCK} label="Stock Movements" />
          <NavItem active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} icon={ICONS.REPORTS} label="Summary Reports" />
          <NavItem active={activeTab === 'billing'} onClick={() => setActiveTab('billing')} icon={ICONS.PAYMENT} label="Billing & Plan" />
          {auth.user?.role === 'ADMIN' && (
            <NavItem active={activeTab === 'admin'} onClick={() => setActiveTab('admin')} icon={ICONS.ADMIN} label="Admin Panel" />
          )}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 p-2 mb-4 bg-slate-50 rounded-lg">
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-600">
              {auth.user?.name.charAt(0)}
            </div>
            <div className="flex-1 truncate">
              <p className="text-sm font-medium text-slate-800 truncate">{auth.user?.name}</p>
              <p className="text-xs text-slate-400">{auth.user?.role}</p>
            </div>
          </div>
          <button onClick={logout} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors">
            {ICONS.LOGOUT}
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8">
          <h2 className="text-xl font-semibold text-slate-800 capitalize">
            {activeTab === 'dashboard' ? 'Operational Overview' : activeTab.replace('billing', 'Billing')}
          </h2>
          <div className="flex items-center gap-4">
            {auth.user?.isPremium && (
              <span className="px-3 py-1 bg-amber-100 text-amber-700 text-[10px] font-black rounded-full border border-amber-200 uppercase tracking-tight">PREMIUM PLAN</span>
            )}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-bold border border-indigo-100 uppercase tracking-widest">
              <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
              LIVE DB
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          {activeTab === 'dashboard' && <Dashboard products={products} transactions={transactions} onUpgrade={() => setActiveTab('billing')} />}
          {activeTab === 'products' && <ProductManagement products={products} setProducts={setProducts} suppliers={suppliers} onDataChange={loadData} />}
          {activeTab === 'suppliers' && <SupplierManagement suppliers={suppliers} setSuppliers={setSuppliers} onDataChange={loadData} />}
          {activeTab === 'stock' && <StockManagement products={products} setProducts={setProducts} transactions={transactions} setTransactions={setTransactions} onDataChange={loadData} />}
          {activeTab === 'reports' && <Reports products={products} transactions={transactions} />}
          {activeTab === 'billing' && <Payment onSuccess={() => setActiveTab('dashboard')} />}
          {activeTab === 'admin' && <AdminPanel />}
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ active, onClick, icon, label }: any) => (
  <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100 font-medium' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'}`}>
    {icon}
    <span>{label}</span>
  </button>
);

export default App;
