
import React, { useState, useEffect } from 'react';
import { Product, Supplier, Category, Unit } from '../types';
import { ICONS } from '../constants';
import { getProductSpecificInsights } from '../services/geminiService';
import { productsAPI } from '../services/api';

interface ProductManagementProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  suppliers: Supplier[];
  onDataChange?: () => void;
}

const ProductManagement: React.FC<ProductManagementProps> = ({ products, setProducts, suppliers, onDataChange }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Bulk Actions state
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkActionType, setBulkActionType] = useState<'category' | 'price' | null>(null);
  const [bulkValue, setBulkValue] = useState<string | number>('');

  // AI Insight states for modal
  const [productAiInsight, setProductAiInsight] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Table-level AI Insights cache
  const [tableInsights, setTableInsights] = useState<Record<string, { text: string; loading: boolean }>>({});

  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    category: Category.RAW_MATERIAL,
    unit: Unit.PIECE,
    price: 0,
    minStockLevel: 0,
    currentStock: 0,
    supplierId: suppliers[0]?.id || ''
  });

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        const productId = editingProduct._id || editingProduct.id;
        if (!productId) throw new Error('Product ID is required');
        
        const updated = await productsAPI.update(productId, {
          name: formData.name,
          category: formData.category,
          unit: formData.unit,
          price: formData.price,
          minStockLevel: formData.minStockLevel,
          currentStock: formData.currentStock,
          supplierId: formData.supplierId,
        });
        
        const normalizedProduct = {
          ...updated,
          id: updated._id || updated.id,
          supplierId: typeof updated.supplierId === 'object' ? updated.supplierId._id : updated.supplierId,
        };
        
        setProducts(prev => prev.map(p => (p.id === productId || p._id === productId) ? normalizedProduct : p));
      } else {
        const created = await productsAPI.create({
          name: formData.name,
          category: formData.category,
          unit: formData.unit,
          price: formData.price,
          minStockLevel: formData.minStockLevel,
          currentStock: formData.currentStock,
          supplierId: formData.supplierId,
        });
        
        const normalizedProduct = {
          ...created,
          id: created._id || created.id,
          supplierId: typeof created.supplierId === 'object' ? created.supplierId._id : created.supplierId,
        };
        
        setProducts(prev => [...prev, normalizedProduct]);
      }
      closeModal();
      if (onDataChange) onDataChange();
    } catch (error: any) {
      alert(error.message || 'Failed to save product');
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    setProductAiInsight('');
    setFormData({
      name: '',
      category: Category.RAW_MATERIAL,
      unit: Unit.PIECE,
      price: 0,
      minStockLevel: 0,
      currentStock: 0,
      supplierId: suppliers[0]?.id || ''
    });
  };

  const getProductId = (product: Product) => product.id || product._id || '';

  const handleEdit = async (product: Product) => {
    setEditingProduct(product);
    setFormData(product);
    setIsModalOpen(true);
    
    const productId = getProductId(product);
    // Check if we already have it in table cache
    if (tableInsights[productId]?.text) {
      setProductAiInsight(tableInsights[productId].text);
      return;
    }

    setIsAiLoading(true);
    const insight = await getProductSpecificInsights(product);
    setProductAiInsight(insight || '');
    // Also update table cache
    setTableInsights(prev => ({ ...prev, [productId]: { text: insight || '', loading: false } }));
    setIsAiLoading(false);
  };

  const handleFetchTableInsight = async (product: Product) => {
    const productId = getProductId(product);
    if (tableInsights[productId]?.loading) return;
    
    setTableInsights(prev => ({ ...prev, [productId]: { text: '', loading: true } }));
    const insight = await getProductSpecificInsights(product);
    setTableInsights(prev => ({ ...prev, [productId]: { text: insight || 'No insight available.', loading: false } }));
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    try {
      const product = products.find(p => p.id === id || p._id === id);
      const productId = product?._id || product?.id || id;
      
      await productsAPI.delete(productId);
      setProducts(prev => prev.filter(p => (p.id !== id && p._id !== id)));
      setSelectedProductIds(prev => prev.filter(selectedId => selectedId !== id));
      if (onDataChange) onDataChange();
    } catch (error: any) {
      alert(error.message || 'Failed to delete product');
    }
  };

  // Selection Logic
  const toggleSelectAll = () => {
    if (selectedProductIds.length === filteredProducts.length) {
      setSelectedProductIds([]);
    } else {
      setSelectedProductIds(filteredProducts.map(p => getProductId(p)));
    }
  };

  const toggleSelectProduct = (id: string) => {
    setSelectedProductIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  // Bulk Action Execution
  const handleBulkUpdate = () => {
    if (!bulkActionType) return;
    
    const count = selectedProductIds.length;
    const confirmMessage = `Are you sure you want to update the ${bulkActionType} for ${count} selected products?`;
    
    if (confirm(confirmMessage)) {
      setProducts(prev => prev.map(p => {
        if (selectedProductIds.includes(p.id)) {
          return {
            ...p,
            [bulkActionType]: bulkActionType === 'price' ? parseFloat(bulkValue as string) : bulkValue
          };
        }
        return p;
      }));
      setIsBulkModalOpen(false);
      setSelectedProductIds([]);
      setBulkActionType(null);
      setBulkValue('');
    }
  };

  const handleDeleteSelected = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedProductIds.length} products? This action cannot be undone.`)) return;
    
    try {
      await Promise.all(selectedProductIds.map(async (id) => {
        await productsAPI.delete(id);
      }));
      
      setProducts(prev => prev.filter(p => {
        const pid = getProductId(p);
        return !selectedProductIds.includes(pid);
      }));
      setSelectedProductIds([]);
      if (onDataChange) onDataChange();
    } catch (error: any) {
      alert(error.message || 'Failed to delete products');
    }
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <input 
            type="text" 
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="absolute left-3 top-3 text-slate-400">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </div>
        </div>
        <button 
          onClick={() => { setEditingProduct(null); setIsModalOpen(true); }}
          className="flex items-center justify-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
        >
          {ICONS.PLUS}
          <span>Add New Product</span>
        </button>
      </div>

      {/* Bulk Action Bar - Sticky */}
      {selectedProductIds.length > 0 && (
        <div className="sticky top-0 z-20 bg-indigo-900 text-white px-6 py-4 rounded-2xl shadow-xl flex items-center justify-between animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 px-3 py-1 rounded-lg font-bold text-sm">
              {selectedProductIds.length} selected
            </div>
            <div className="h-4 w-px bg-white/20 hidden md:block"></div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => { setBulkActionType('category'); setIsBulkModalOpen(true); }}
                className="text-xs font-bold hover:bg-white/10 px-3 py-2 rounded-lg transition-colors flex items-center gap-2"
              >
                Change Category
              </button>
              <button 
                onClick={() => { setBulkActionType('price'); setIsBulkModalOpen(true); }}
                className="text-xs font-bold hover:bg-white/10 px-3 py-2 rounded-lg transition-colors flex items-center gap-2"
              >
                Update Price
              </button>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleDeleteSelected}
              className="text-xs font-bold text-red-300 hover:bg-red-500/20 px-3 py-2 rounded-lg transition-colors"
            >
              Delete Selected
            </button>
            <button 
              onClick={() => setSelectedProductIds([])}
              className="text-xs font-bold text-indigo-300 hover:text-white"
            >
              Deselect All
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4 w-10">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    checked={selectedProductIds.length === filteredProducts.length && filteredProducts.length > 0}
                    onChange={toggleSelectAll}
                  />
                </th>
                <th className="px-6 py-4">Product ID</th>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">AI Insight</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredProducts.map(product => {
                const productId = getProductId(product);
                const isLowStock = product.currentStock <= product.minStockLevel;
                const isSelected = selectedProductIds.includes(productId);
                const insight = tableInsights[productId];

                return (
                  <tr 
                    key={productId} 
                    className={`transition-colors relative group ${isSelected ? 'bg-indigo-50/50' : isLowStock ? 'bg-red-50/60 hover:bg-red-100/60' : 'hover:bg-slate-50/50'}`}
                  >
                    <td className="px-6 py-4">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        checked={isSelected}
                        onChange={() => toggleSelectProduct(productId)}
                      />
                    </td>
                    <td className="px-6 py-4 text-sm font-mono text-slate-400">
                      {isLowStock && <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500"></div>}
                      {productId}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-800">{product.name}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          product.category === Category.RAW_MATERIAL ? 'bg-amber-100 text-amber-700' :
                          product.category === Category.FINISHED_GOOD ? 'bg-emerald-100 text-emerald-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {product.category}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">Qty: {product.currentStock}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      {insight ? (
                        insight.loading ? (
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 border-2 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin"></div>
                            <span className="text-[10px] text-slate-400 font-medium italic">Analyzing...</span>
                          </div>
                        ) : (
                          <div className="group relative">
                            <p className="text-[11px] text-indigo-700 line-clamp-2 italic leading-snug">
                              "{insight.text}"
                            </p>
                            <div className="absolute left-0 -bottom-4 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                               <span className="bg-slate-800 text-white text-[9px] px-2 py-1 rounded shadow-lg">Full details in Edit View</span>
                            </div>
                          </div>
                        )
                      ) : (
                        <button 
                          onClick={() => handleFetchTableInsight(product)}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors text-[10px] font-bold"
                        >
                          {ICONS.AI}
                          Quick Scan
                        </button>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 font-medium">${product.price.toFixed(2)}</td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <button onClick={() => handleEdit(product)} className="text-indigo-600 hover:text-indigo-800 font-bold text-sm">Manage</button>
                      <button onClick={() => handleDelete(productId)} className="text-red-500 hover:text-red-700 font-medium text-sm">Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bulk Action Modal */}
      {isBulkModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden p-8">
            <h3 className="text-xl font-bold text-slate-800 mb-2">Bulk Update</h3>
            <p className="text-sm text-slate-500 mb-6">Updating <b>{selectedProductIds.length}</b> selected products.</p>
            
            <div className="space-y-4">
              {bulkActionType === 'category' ? (
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">New Category</label>
                  <select 
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={bulkValue}
                    onChange={(e) => setBulkValue(e.target.value)}
                  >
                    <option value="">Select Category</option>
                    {Object.values(Category).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">New Unit Price ($)</label>
                  <input 
                    type="number" step="0.01"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="Enter price for all items..."
                    value={bulkValue}
                    onChange={(e) => setBulkValue(e.target.value)}
                  />
                </div>
              )}
            </div>

            <div className="mt-8 flex gap-3">
              <button 
                onClick={handleBulkUpdate}
                disabled={!bulkValue}
                className="flex-1 bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50"
              >
                Apply Changes
              </button>
              <button 
                onClick={() => { setIsBulkModalOpen(false); setBulkActionType(null); setBulkValue(''); }}
                className="px-6 py-3 border border-slate-200 rounded-xl font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
              <h3 className="text-xl font-bold text-slate-800">
                {editingProduct ? 'Edit Product & Insights' : 'Register New Product'}
              </h3>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            
            <div className="overflow-y-auto p-8 custom-scrollbar">
              {editingProduct && (
                <div className="mb-8 p-6 bg-indigo-50 border border-indigo-100 rounded-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    {ICONS.AI}
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="p-1.5 bg-indigo-600 text-white rounded-lg">
                      {ICONS.AI}
                    </span>
                    <h4 className="text-indigo-900 font-bold text-sm uppercase tracking-wider">Gemini Stock Intelligence</h4>
                  </div>
                  
                  {isAiLoading ? (
                    <div className="space-y-2">
                      <div className="h-4 bg-indigo-200/50 rounded animate-pulse w-full"></div>
                      <div className="h-4 bg-indigo-200/50 rounded animate-pulse w-3/4"></div>
                    </div>
                  ) : (
                    <p className="text-indigo-800 text-sm leading-relaxed italic">
                      "{productAiInsight || 'No specific insights for this item yet.'}"
                    </p>
                  )}
                </div>
              )}

              <form id="productForm" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Product Name</label>
                    <input 
                      type="text" required
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Category</label>
                    <select 
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value as Category})}
                    >
                      {Object.values(Category).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Unit of Measure</label>
                    <select 
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      value={formData.unit}
                      onChange={(e) => setFormData({...formData, unit: e.target.value as Unit})}
                    >
                      {Object.values(Unit).map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Unit Price ($)</label>
                    <input 
                      type="number" step="0.01" required
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Minimum Stock Level</label>
                    <input 
                      type="number" required
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      value={formData.minStockLevel}
                      onChange={(e) => setFormData({...formData, minStockLevel: parseInt(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Opening Stock</label>
                    <input 
                      type="number" required
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-slate-50 disabled:text-slate-400"
                      value={formData.currentStock}
                      onChange={(e) => setFormData({...formData, currentStock: parseInt(e.target.value)})}
                      disabled={!!editingProduct}
                    />
                    {editingProduct && <p className="text-[10px] text-slate-400 mt-1">Use 'Stock Movements' tab to adjust current inventory.</p>}
                  </div>
                  <div className="md:col-span-2 space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Primary Supplier</label>
                    <select 
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      value={formData.supplierId}
                      onChange={(e) => setFormData({...formData, supplierId: e.target.value})}
                    >
                      {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                </div>
              </form>
            </div>
            
            <div className="px-8 py-6 border-t border-slate-100 flex gap-4 bg-white">
              <button 
                type="submit" 
                form="productForm"
                className="flex-1 bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 transform active:scale-[0.98]"
              >
                {editingProduct ? 'Save Changes' : 'Create Product'}
              </button>
              <button 
                type="button" 
                onClick={closeModal}
                className="px-6 py-3 border border-slate-200 rounded-xl font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductManagement;
