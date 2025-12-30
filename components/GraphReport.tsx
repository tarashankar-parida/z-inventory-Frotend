import React, { useMemo } from 'react';
import { Transaction, Product } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface Props { transactions: Transaction[]; products: Product[] }

const GraphReport: React.FC<Props> = ({ transactions, products }) => {
  // Build last-7-days summary
  const data = useMemo(() => {
    const days: { label: string; in: number; out: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const label = d.toLocaleDateString(undefined, { weekday: 'short' });
      days.push({ label, in: 0, out: 0 });
    }
    transactions.forEach(t => {
      const d = new Date(t.date || t.createdAt || Date.now());
      const label = d.toLocaleDateString(undefined, { weekday: 'short' });
      const day = days.find(x => x.label === label);
      if (!day) return;
      if (t.type === 'IN') day.in += t.quantity || 0;
      else day.out += t.quantity || 0;
    });
    return days;
  }, [transactions]);

  const topProducts = useMemo(() => {
    const counts: Record<string, number> = {};
    transactions.forEach(t => { if (!t.productId) return; counts[t.productId] = (counts[t.productId] || 0) + (t.quantity||0); });
    const arr = Object.entries(counts).map(([id, qty]) => ({ id, qty }));
    arr.sort((a,b)=> b.qty - a.qty);
    return arr.slice(0,3).map(a => {
      const p = products.find(pp => pp._id === a.id) || { name: a.id } as any;
      return { name: p.name || a.id, qty: a.qty };
    });
  }, [transactions, products]);

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-slate-800">Weekly Transactions</h3>
        <span className="text-xs text-slate-400">Last 7 days</span>
      </div>
      <div className="h-40 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="label" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} />
            <Tooltip />
            <Bar dataKey="in" stackId="a" fill="#10B981" barSize={12} />
            <Bar dataKey="out" stackId="a" fill="#EF4444" barSize={12} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4">
        <h4 className="text-sm text-slate-500 mb-2">Top Movers</h4>
        <ul className="space-y-2 text-sm">
          {topProducts.length === 0 && <li className="text-slate-400">No transactions yet</li>}
          {topProducts.map(tp => (
            <li key={tp.name} className="flex justify-between">
              <span className="truncate">{tp.name}</span>
              <span className="font-medium">{tp.qty}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default GraphReport;
