
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface PaymentProps {
  onSuccess: () => void;
}

const Payment: React.FC<PaymentProps> = ({ onSuccess }) => {
  const { auth, upgradeToPremium } = useAuth();
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<'selection' | 'checkout' | 'success'>('selection');

  const isPremium = !!auth.user?.isPremium;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      upgradeToPremium();
      setIsLoading(false);
      setStep('success');
      onSuccess();
    }, 2500);
  };

  if (isPremium && step !== 'success') {
    return (
      <div className="max-w-4xl mx-auto py-12 px-6 bg-white rounded-3xl border border-slate-100 shadow-sm text-center">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        </div>
        <h2 className="text-3xl font-black text-slate-900 mb-2">You are on the Pro Plan!</h2>
        <p className="text-slate-500 mb-8">Enjoy unlimited products, advanced AI insights, and priority support.</p>
        <div className="p-6 bg-slate-50 rounded-2xl max-w-sm mx-auto border border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm font-bold text-slate-700">Next Billing Date</span>
            <span className="text-sm text-slate-500">Oct 24, 2024</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-bold text-slate-700">Amount Due</span>
            <span className="text-sm font-bold text-slate-900">$29.00</span>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div className="max-w-2xl mx-auto py-20 bg-white rounded-3xl border border-slate-100 shadow-xl text-center animate-in zoom-in-95 duration-500">
        <div className="w-24 h-24 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h2 className="text-4xl font-black text-slate-900 mb-4">Payment Successful!</h2>
        <p className="text-slate-500 mb-10 text-lg">Welcome to Z-Inventory Premium. Your account has been upgraded.</p>
        <button 
          onClick={() => window.location.reload()}
          className="px-10 py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {step === 'selection' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-10 rounded-3xl border border-slate-100 shadow-sm flex flex-col opacity-60">
            <h4 className="text-slate-500 font-bold uppercase tracking-widest text-xs mb-4">Current Plan</h4>
            <h3 className="text-3xl font-black text-slate-900 mb-2">Basic</h3>
            <p className="text-slate-500 mb-8">For small factories and personal projects.</p>
            <div className="text-4xl font-black text-slate-900 mb-10">$0<span className="text-lg text-slate-400 font-normal">/mo</span></div>
            <ul className="space-y-4 mb-auto">
              {['Up to 50 Products', 'Basic Dashboard', '1 Supplier Account', 'Standard Support'].map(feature => (
                <li key={feature} className="flex items-center gap-3 text-slate-600">
                  <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/></svg>
                  {feature}
                </li>
              ))}
            </ul>
            <button disabled className="mt-12 w-full py-4 bg-slate-100 text-slate-400 font-bold rounded-2xl cursor-not-allowed">
              Current Plan
            </button>
          </div>

          <div className="bg-indigo-600 p-10 rounded-3xl text-white shadow-2xl shadow-indigo-200 flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            </div>
            <h4 className="text-indigo-200 font-bold uppercase tracking-widest text-xs mb-4">Recommended</h4>
            <h3 className="text-3xl font-black mb-2">Professional</h3>
            <p className="text-indigo-100 mb-8">Advanced tools for growing manufacturers.</p>
            <div className="text-4xl font-black mb-10">$29<span className="text-lg text-indigo-300 font-normal">/mo</span></div>
            <ul className="space-y-4 mb-auto">
              {['Unlimited Products', 'Advanced AI Insights', 'Unlimited Suppliers', 'CSV Export Reports', 'Priority 24/7 Support'].map(feature => (
                <li key={feature} className="flex items-center gap-3 text-white">
                  <svg className="w-5 h-5 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/></svg>
                  {feature}
                </li>
              ))}
            </ul>
            <button 
              onClick={() => setStep('checkout')}
              className="mt-12 w-full py-4 bg-white text-indigo-600 font-black rounded-2xl hover:bg-indigo-50 transition-all shadow-xl"
            >
              Upgrade Now
            </button>
          </div>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden">
          <div className="p-8 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
            <button onClick={() => setStep('selection')} className="text-slate-400 hover:text-indigo-600 font-bold flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              Go Back
            </button>
            <div className="text-right">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Total to Pay</p>
              <p className="text-2xl font-black text-slate-900">$29.00</p>
            </div>
          </div>
          <form onSubmit={handleCheckout} className="p-10 space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Account Email</label>
              <input type="email" defaultValue={auth.user?.email} readOnly className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 outline-none" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Card Details</label>
              <input 
                type="text" required placeholder="0000 0000 0000 0000"
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-mono"
                value={cardNumber} onChange={(e) => setCardNumber(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <input type="text" placeholder="MM/YY" className="px-4 py-3 border border-slate-200 rounded-xl font-mono" value={expiry} onChange={(e) => setExpiry(e.target.value)} />
              <input type="password" placeholder="CVC" className="px-4 py-3 border border-slate-200 rounded-xl font-mono" value={cvc} onChange={(e) => setCvc(e.target.value)} />
            </div>
            <button type="submit" disabled={isLoading} className="w-full py-5 bg-indigo-600 text-white font-black text-lg rounded-2xl hover:bg-indigo-700 flex items-center justify-center gap-3 shadow-xl">
              {isLoading ? 'Processing...' : 'Securely Pay $29.00'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Payment;
