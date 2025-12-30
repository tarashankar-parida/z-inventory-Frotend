
import React, { useState } from 'react';
import { Product, StockTransaction } from '../types';
import { ICONS } from '../constants';
import { transactionsAPI } from '../services/api';

interface StockManagementProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  transactions: StockTransaction[];
  setTransactions: React.Dispatch<React.SetStateAction<StockTransaction[]>>;
  onDataChange?: () => void;
}

const StockManagement: React.FC<StockManagementProps> = ({ products, setProducts, transactions, setTransactions, onDataChange }) => {
  const getProductId = (product: Product) => product.id || product._id || '';
  const [activeTxType, setActiveTxType] = useState<'IN' | 'OUT'>('IN');
  const [selectedProductId, setSelectedProductId] = useState<string>(products[0] ? getProductId(products[0]) : '');
  const [quantity, setQuantity] = useState<number>(0);
  const [notes, setNotes] = useState('');

  const handleTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0) return;

    const product = products.find(p => getProductId(p) === selectedProductId);
    if (!product) return;

    // Validation for Stock Out
    if (activeTxType === 'OUT' && product.currentStock < quantity) {
      alert("Insufficient stock for this operation!");
      return;
    }

    try {
        const productId = getProductId(product);
      const created = await transactionsAPI.create({
        productId,
        type: activeTxType,
        quantity,
        date: new Date().toISOString(),
        notes
      });

      const normalizedTransaction = {
        ...created,
        id: created._id || created.id,
        productId: typeof created.productId === 'object' ? created.productId._id : created.productId,
        date: created.date || created.createdAt,
      };

      // Update Transaction List
      setTransactions(prev => [...prev, normalizedTransaction]);

      // Reload products to get updated stock levels from backend
      if (onDataChange) {
        onDataChange();
      } else {
        // Fallback: update locally
        setProducts(prev => prev.map(p => {
          if (getProductId(p) === selectedProductId) {
            return {
              ...p,
              currentStock: activeTxType === 'IN' ? p.currentStock + quantity : p.currentStock - quantity
            };
          }
          return p;
        }));
      }

      // Reset Form
      setQuantity(0);
      setNotes('');
      alert(`Successfully processed ${activeTxType} for ${product.name}`);
    } catch (error: any) {
      alert(error.message || 'Failed to create transaction');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in slide-in-from-top-4 duration-500">
      {/* Transaction Form */}
      <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm h-fit">
        <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          {ICONS.STOCK}
          New Stock Transaction
        </h3>
        
        <div className="flex p-1 bg-slate-100 rounded-xl mb-8">
          <button 
            onClick={() => setActiveTxType('IN')}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTxType === 'IN' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            STOCK IN (Receive)
          </button>
          <button 
            onClick={() => setActiveTxType('OUT')}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTxType === 'OUT' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            STOCK OUT (Issue)
          </button>
        </div>

        <form onSubmit={handleTransaction} className="space-y-6">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">Select Product</label>
            <select 
              required
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
            >
              {products.map(p => {
                const pid = getProductId(p);
                return (
                  <option key={pid} value={pid}>
                    {p.name} ({p.currentStock} {p.unit} in stock)
                  </option>
                );
              })}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">Quantity to {activeTxType === 'IN' ? 'Add' : 'Remove'}</label>
            <div className="relative">
              <input 
                type="number" required min="1"
                className="w-full pl-4 pr-16 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="0"
                value={quantity || ''}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
              />
              <span className="absolute right-4 top-3.5 text-slate-400 text-sm font-medium">
                {products.find(p => getProductId(p) === selectedProductId)?.unit}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">Notes / Remarks</label>
            <textarea 
              rows={3}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
              placeholder="E.g. Supplier delivery, Production issue..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <button 
            type="submit"
            className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all transform active:scale-[0.98] ${
              activeTxType === 'IN' ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100' : 'bg-red-500 hover:bg-red-600 shadow-red-100'
            }`}
          >
            Confirm {activeTxType === 'IN' ? 'Stock Entry' : 'Stock Issuance'}
          </button>
        </form>
      </div>

      {/* History Log */}
      <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm flex flex-col">
        <h3 className="text-xl font-bold text-slate-800 mb-6">Recent Transaction Log</h3>
        <div className="flex-1 overflow-y-auto pr-2 space-y-4 max-h-[600px]">
          {transactions.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 py-20">
              <div className="p-4 bg-slate-50 rounded-full mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              </div>
              <p>No transactions recorded yet.</p>
            </div>
          ) : (
            transactions.slice().reverse().map(tx => {
              const txProductId = typeof tx.productId === 'object' ? (tx.productId as any)._id : tx.productId;
              const product = products.find(p => getProductId(p) === txProductId);
              const txId = tx.id || tx._id || '';
              return (
                <div key={txId} className="p-4 rounded-xl border border-slate-50 bg-slate-50/30 flex items-center justify-between group hover:border-slate-200 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${tx.type === 'IN' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                      {tx.type === 'IN' ? (
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 10v4h10v-4H7Z"/><path d="M21 12H17"/><path d="M7 12H3"/><path d="m12 17 3 3 3-3"/><path d="m12 7-3-3-3 3"/><path d="M12 20v-3"/><path d="M12 4v3"/></svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 10v4h10v-4H7Z"/><path d="M21 12H17"/><path d="M7 12H3"/><path d="m12 17 3-3-3-3"/><path d="M12 20v-3"/><path d="M12 4v3"/></svg>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 text-sm">{product?.name || 'Deleted Product'}</p>
                      <p className="text-xs text-slate-400">{new Date(tx.date).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${tx.type === 'IN' ? 'text-emerald-600' : 'text-red-600'}`}>
                      {tx.type === 'IN' ? '+' : '-'}{tx.quantity} {product?.unit}
                    </p>
                    <p className="text-[10px] text-slate-300 italic truncate max-w-[120px]">{tx.notes || 'No notes'}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default StockManagement;
