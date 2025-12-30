
import React from 'react';
import { Product, StockTransaction } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ReportsProps {
  products: Product[];
  transactions: StockTransaction[];
}

const Reports: React.FC<ReportsProps> = ({ products, transactions }) => {
  const { auth } = useAuth();
  const isPremium = !!auth.user?.isPremium;
  const totalValue = products.reduce((acc, p) => acc + (p.currentStock * p.price), 0);
  
  const topValuedItems = [...products]
    .sort((a, b) => (b.currentStock * b.price) - (a.currentStock * a.price))
    .slice(0, 5)
    .map(p => ({
      name: p.name,
      value: p.currentStock * p.price
    }));

  const handleExportCSV = () => {
    if (!isPremium) {
      alert("CSV Export is a Premium feature. Please upgrade your plan to continue.");
      return;
    }

    const headers = ["Product ID", "Name", "Category", "Current Stock", "Unit", "Price", "Total Value"];
    const rows = products.map(p => [
      p.id, p.name, p.category, p.currentStock, p.unit, `$${p.price.toFixed(2)}`, `$${(p.currentStock * p.price).toFixed(2)}`
    ]);

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Inventory_Report.csv`);
    link.click();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Inventory Valuation Report</h3>
            <p className="text-slate-500">Summary of warehouse assets.</p>
          </div>
          <button 
            onClick={handleExportCSV}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all shadow-sm ${
              isPremium ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            Export to CSV
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          <div className="md:col-span-1 p-8 bg-indigo-50 rounded-2xl border border-indigo-100">
            <span className="text-indigo-600 text-sm font-bold uppercase tracking-wider">Total Value</span>
            <span className="text-4xl font-black text-indigo-900 block mt-2">${totalValue.toLocaleString()}</span>
          </div>
          
          <div className="md:col-span-2 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topValuedItems} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" fontSize={10} width={100} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
