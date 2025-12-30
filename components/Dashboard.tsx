
import React, { useState, useEffect, useMemo } from 'react';
import { Product, StockTransaction } from '../types';
import { ICONS } from '../constants';
import { getInventoryInsights } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Chatbot from './Chatbot';
import GraphReport from './GraphReport';

interface DashboardProps {
  products: Product[];
  transactions: StockTransaction[];
  onUpgrade: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ products, transactions, onUpgrade }) => {
  const { auth } = useAuth();
  const isPremium = !!auth.user?.isPremium;
  const [aiInsights, setAiInsights] = useState<string>('Analyzing your data...');
  const [isAiLoading, setIsAiLoading] = useState(true);

  useEffect(() => {
    const fetchInsights = async () => {
      setIsAiLoading(true);
      const text = await getInventoryInsights(products);
      setAiInsights(text || "No insights available.");
      setIsAiLoading(false);
    };
    fetchInsights();
  }, [products]);

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const lowStockItems = products.filter(p => p.currentStock <= p.minStockLevel);
    const totalInventoryValue = products.reduce((acc, p) => acc + (p.currentStock * p.price), 0);
    
    return { totalProducts, lowStockItems, totalInventoryValue };
  }, [products]);

  const chartData = useMemo(() => {
    return products.slice(0, 7).map(p => ({
      name: p.name.length > 15 ? p.name.substring(0, 15) + '...' : p.name,
      stock: p.currentStock,
      min: p.minStockLevel
    }));
  }, [products]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {!isPremium && (
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-6 rounded-2xl text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className="p-3 bg-white/20 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            </div>
            <div>
              <h3 className="font-bold text-lg">Upgrade to Pro</h3>
              <p className="text-indigo-100 text-sm">Unlock advanced forecasting, CSV exports, and multi-warehouse support.</p>
            </div>
          </div>
          <button 
            onClick={onUpgrade}
            className="px-6 py-2.5 bg-white text-indigo-600 font-bold rounded-xl hover:bg-indigo-50 transition-all whitespace-nowrap"
          >
            Go Premium for $29/mo
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Total Products" 
          value={stats.totalProducts.toString()} 
          icon={<div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl">{ICONS.PRODUCTS}</div>}
        />
        <StatCard 
          label="Low Stock Alert" 
          value={stats.lowStockItems.length.toString()} 
          icon={<div className="bg-red-100 text-red-600 p-3 rounded-xl">{ICONS.ALERT}</div>}
          subValue={`${stats.lowStockItems.length > 0 ? 'Urgent attention needed' : 'All levels healthy'}`}
          subColor={stats.lowStockItems.length > 0 ? 'text-red-500' : 'text-green-500'}
        />
        <StatCard 
          label="Inventory Value" 
          value={`$${stats.totalInventoryValue.toLocaleString()}`} 
          icon={<div className="bg-emerald-100 text-emerald-600 p-3 rounded-xl">{ICONS.STOCK}</div>}
        />
        <StatCard 
          label="Recent Activity" 
          value={transactions.length.toString()} 
          icon={<div className="bg-blue-100 text-blue-600 p-3 rounded-xl">{ICONS.REPORTS}</div>}
        />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <GraphReport transactions={transactions} products={products} />
        </div>

        <div>
          {/* small summary card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-2">Quick Summary</h3>
            <p className="text-sm text-slate-500">Total Products: <span className="font-medium">{stats.totalProducts}</span></p>
            <p className="text-sm text-slate-500">Low Stock Items: <span className="font-medium">{stats.lowStockItems.length}</span></p>
            <p className="text-sm text-slate-500">Inventory Value: <span className="font-medium">${stats.totalInventoryValue.toLocaleString()}</span></p>
          </div>
        </div>
      </div>

      <Chatbot />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-800 text-lg">Stock Levels Overview</h3>
            <span className="text-xs text-slate-400">Top 7 Products</span>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                />
                <Bar dataKey="stock" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-indigo-900 text-white p-6 rounded-2xl shadow-xl shadow-indigo-100 flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-white/10 rounded-lg">
              {ICONS.AI}
            </div>
            <h3 className="font-bold text-lg">Gemini AI Insights</h3>
          </div>
          <div className="flex-1 overflow-y-auto">
            {isAiLoading ? (
              <div className="space-y-4">
                <div className="h-4 bg-white/10 rounded animate-pulse w-3/4"></div>
                <div className="h-4 bg-white/10 rounded animate-pulse w-full"></div>
                <div className="h-4 bg-white/10 rounded animate-pulse w-5/6"></div>
              </div>
            ) : (
              <div className="prose prose-invert prose-sm">
                <p className="leading-relaxed opacity-90 whitespace-pre-wrap">
                  {aiInsights}
                </p>
              </div>
            )}
          </div>
          <div className="mt-6 pt-6 border-t border-white/10 flex justify-between items-center">
            <span className="text-xs opacity-50">Powered by Google Gemini 3</span>
            <button className="text-xs bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-full transition-all">
              Refresh Analysis
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: string; icon: React.ReactNode; subValue?: string; subColor?: string; }> = ({ label, value, icon, subValue, subColor = 'text-slate-400' }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      {icon}
    </div>
    <p className="text-sm text-slate-400 mb-1">{label}</p>
    <h4 className="text-2xl font-bold text-slate-800">{value}</h4>
    {subValue && <p className={`text-xs mt-2 ${subColor}`}>{subValue}</p>}
  </div>
);

export default Dashboard;
