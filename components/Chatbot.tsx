import React, { useEffect, useState } from 'react';

interface Message { id: string; from: 'user' | 'bot'; text: string; time: string }

const STORAGE_KEY = 'z_inventory_chat_messages_v1';

const Chatbot: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setMessages(JSON.parse(raw));
    } catch { }
  }, []);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(messages)); } catch {}
  }, [messages]);

  const send = async () => {
    if (!text.trim()) return;
    const msg: Message = { id: Date.now().toString(), from: 'user', text: text.trim(), time: new Date().toISOString() };
    setMessages(prev => [...prev, msg]);
    setText('');

    // Simple local bot reply (no external API required)
    const replyText = generateReply(msg.text);
    const bot: Message = { id: (Date.now()+1).toString(), from: 'bot', text: replyText, time: new Date().toISOString() };
    setTimeout(() => setMessages(prev => [...prev, bot]), 600);
  };

  const generateReply = (userText: string) => {
    const t = userText.toLowerCase();
    if (t.includes('low') || t.includes('stock')) return 'Check the Low Stock report to see SKUs below threshold. Consider reorder points.';
    if (t.includes('report')) return 'Open the Reports tab to export CSVs and view monthly summaries.';
    if (t.includes('hello') || t.includes('hi')) return 'Hi — I can show quick tips: ask about low stock, top products, or reports.';
    return "I'm a helper. Try: 'low stock', 'top products', or 'reports'.";
  };

  return (
    <div>
      <div className="fixed right-6 bottom-6 z-50">
        {open && (
          <div className="w-80 h-96 bg-white rounded-xl shadow-lg flex flex-col overflow-hidden">
            <div className="p-3 bg-indigo-600 text-white flex items-center justify-between">
              <div className="font-bold">Assistant</div>
              <button onClick={() => setOpen(false)} className="text-white/80">Close</button>
            </div>
            <div className="p-3 flex-1 overflow-y-auto space-y-2 text-sm">
              {messages.length === 0 && <div className="text-slate-400">Ask me about inventory, reports, or tips.</div>}
              {messages.map(m => (
                <div key={m.id} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`${m.from === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-800'} p-2 rounded-md max-w-[80%]`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-2 border-t">
              <div className="flex gap-2">
                <input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{ if (e.key === 'Enter') send(); }} className="flex-1 px-3 py-2 rounded-md border" placeholder="Ask a question..." />
                <button onClick={send} className="px-3 py-2 bg-indigo-600 text-white rounded-md">Send</button>
              </div>
            </div>
          </div>
        )}

        <button onClick={() => setOpen(o => !o)} className="w-14 h-14 rounded-full bg-indigo-600 text-white shadow-xl flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
        </button>
      </div>
    </div>
  );
};

export default Chatbot;
