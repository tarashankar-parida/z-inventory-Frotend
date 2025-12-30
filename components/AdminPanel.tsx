
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

const AdminPanel: React.FC = () => {
  const { allUsers, activities, deleteUser, clearActivities, refreshUsers, refreshActivities } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [isClearing, setIsClearing] = useState(false);
  
  // Refresh data on mount and periodically
  useEffect(() => {
    refreshUsers();
    refreshActivities();
    
    // Refresh every 10 seconds for real-time monitoring
    const interval = setInterval(() => {
      refreshUsers();
      refreshActivities();
    }, 10000);
    
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  const onlineCount = allUsers.filter(u => u.status === 'ONLINE').length;
  
  const filteredUsers = allUsers.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteUser = async (userId: string) => {
    if (!confirm(`Remove access for this user?`)) return;
    
    setIsDeleting(userId);
    try {
      await deleteUser(userId);
    } catch (error: any) {
      alert(error.message || 'Failed to delete user');
    } finally {
      setIsDeleting(null);
    }
  };

  const handleClearActivities = async () => {
    if (!confirm('Clear all activity logs?')) return;
    
    setIsClearing(true);
    try {
      await clearActivities();
    } catch (error: any) {
      alert(error.message || 'Failed to clear activities');
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Registered Personnel" value={allUsers.length} color="indigo" />
        <StatCard title="Active Terminals" value={onlineCount} color="emerald" pulse />
        <StatCard title="Session History" value={activities.length} color="blue" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* User Directory */}
        <div className="xl:col-span-2 bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
          <div className="px-8 py-6 border-b border-slate-50 flex flex-col md:flex-row justify-between items-md-center gap-4 bg-slate-50/30">
            <div>
              <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Access Control List</h3>
              <p className="text-xs text-slate-400 font-medium">Manage user permissions and system access</p>
            </div>
            <div className="relative">
              <input 
                type="text" 
                placeholder="Search operators..."
                className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none w-full md:w-64 transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <svg className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 text-slate-400 text-[10px] uppercase font-black tracking-widest border-b border-slate-50">
                  <th className="px-8 py-5">Operator</th>
                  <th className="px-8 py-5">Classification</th>
                  <th className="px-8 py-5">Last Activity</th>
                  <th className="px-8 py-5 text-right">Connectivity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredUsers.length > 0 ? filteredUsers.map(user => {
                  const userId = user._id || user.id || '';
                  return (
                    <tr key={userId} className="hover:bg-slate-50/50 transition-all group">
                      <td className="px-8 py-4">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 text-slate-600 flex items-center justify-center font-black text-sm border border-slate-200 group-hover:scale-105 transition-transform">
                            {user.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-black text-slate-800 text-sm tracking-tight">{user.name}</p>
                            <p className="text-[11px] text-slate-400 font-medium">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-4">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-wider ${
                            user.role === 'ADMIN' ? 'bg-indigo-100 text-indigo-700' :
                            user.role === 'MANAGER' ? 'bg-blue-100 text-blue-700' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            {user.role}
                          </span>
                          {user.isPremium && (
                            <span className="text-[9px] font-black bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded border border-amber-200">PRO</span>
                          )}
                        </div>
                      </td>
                      <td className="px-8 py-4">
                        <p className="text-[11px] text-slate-500 font-bold uppercase tracking-tight">
                          {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Never'}
                        </p>
                      </td>
                      <td className="px-8 py-4 text-right">
                        <div className="flex items-center justify-end gap-5">
                          <div className="flex items-center gap-2">
                            <span className={`flex h-2 w-2 relative`}>
                              {user.status === 'ONLINE' && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>}
                              <span className={`relative inline-flex rounded-full h-2 w-2 ${user.status === 'ONLINE' ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                            </span>
                            <span className={`text-[10px] font-black uppercase tracking-widest ${user.status === 'ONLINE' ? 'text-emerald-600' : 'text-slate-400'}`}>
                              {user.status || 'OFFLINE'}
                            </span>
                          </div>
                          <button 
                            onClick={() => handleDeleteUser(userId)}
                            disabled={isDeleting === userId}
                            title="Revoke Access"
                            className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50"
                          >
                            {isDeleting === userId ? (
                              <div className="w-4 h-4 border-2 border-red-300 border-t-red-500 rounded-full animate-spin"></div>
                            ) : (
                              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }) : (
                  <tr>
                    <td colSpan={4} className="px-8 py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs italic">
                      No matching personnel found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Activity Stream */}
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm flex flex-col h-fit">
          <div className="px-8 py-6 border-b border-slate-50 flex justify-between items-center">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Audit Trail</h3>
            <button 
              onClick={handleClearActivities}
              disabled={isClearing}
              className="text-[9px] font-black text-red-500 hover:bg-red-50 px-2 py-1 rounded-lg border border-transparent hover:border-red-100 transition-all uppercase disabled:opacity-50"
            >
              {isClearing ? 'Clearing...' : 'Purge Logs'}
            </button>
          </div>
          <div className="p-6 space-y-6 max-h-[600px] overflow-y-auto custom-scrollbar">
            {activities.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-slate-300 text-xs font-bold uppercase tracking-widest">No recent traffic</p>
              </div>
            ) : activities.map((act) => {
              const activityId = act._id || act.id || '';
              return (
              <div key={activityId} className="relative flex gap-4 group">
                <div className="flex flex-col items-center">
                  <div className={`h-8 w-8 rounded-xl border-2 border-white shadow-sm flex-shrink-0 flex items-center justify-center transition-transform group-hover:scale-110 ${act.type === 'LOGIN' ? 'bg-indigo-600 text-white' : 'bg-slate-400 text-white'}`}>
                    {act.type === 'LOGIN' ? (
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/></svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
                    )}
                  </div>
                  <div className="w-px h-full bg-slate-100 mt-2"></div>
                </div>
                <div className="flex-1 pb-4">
                  <div className="flex justify-between items-start">
                    <p className="text-sm font-black text-slate-800 tracking-tight">{act.userName}</p>
                    <span className="text-[9px] text-slate-400 font-black uppercase tracking-tighter">
                      {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-bold uppercase tracking-widest">
                    Manual {act.type.toLowerCase()} event
                  </p>
                </div>
              </div>
            );
            })}
          </div>
        </div>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};

const StatCard = ({ title, value, color, pulse = false }: any) => {
  const bgClasses = { 
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100', 
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100', 
    blue: 'bg-blue-50 text-blue-600 border-blue-100' 
  }[color as 'indigo' | 'emerald' | 'blue'];

  return (
    <div className="bg-white p-7 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all">
      <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">{title}</p>
      <div className="flex items-center justify-between">
        <h3 className="text-4xl font-black text-slate-900 tracking-tighter">{value}</h3>
        <div className={`p-4 rounded-[1.5rem] border ${bgClasses}`}>
          {pulse ? (
            <span className="flex h-5 w-5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-5 w-5 bg-emerald-500"></span>
            </span>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>
            </svg>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
