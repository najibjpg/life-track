import React from 'react';
import { Plus, Moon, Sun, Trash2, History, TrendingUp, Goal } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { SleepLog } from '../types';
import { format, differenceInMinutes, parseISO } from 'date-fns';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function SleepTracker() {
  const [logs, setLogs] = React.useState<SleepLog[]>([]);
  const [isAdding, setIsAdding] = React.useState(false);
  const [sleepGoal, setSleepGoal] = React.useState(8);
  
  const userId = "demo-user";

  React.useEffect(() => {
    const q = query(collection(db, `users/${userId}/sleepLogs`), orderBy('wakeTime', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SleepLog)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${userId}/sleepLogs`);
    });
    return () => unsubscribe();
  }, []);

  const chartData = [...logs].reverse().slice(-7).map(log => ({
    day: format(new Date(log.wakeTime), 'EEE'),
    hours: log.durationHours
  }));

  const handleDelete = async (id: string) => {
    if(window.confirm("Delete sleep log?")) await deleteDoc(doc(db, `users/${userId}/sleepLogs/${id}`));
  };

  return (
    <div className="space-y-8 pb-10">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Sleep Tracker</h2>
          <p className="text-gray-500">Monitor rest patterns & recovery</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 bg-[#141414] text-white px-6 py-3 rounded-full font-bold shadow-xl hover:scale-105 transition-all"
        >
          <Plus size={20} />
          Log Sleep
        </button>
      </header>

      {/* Goal & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center space-y-4">
            <div className="p-4 rounded-full bg-indigo-50 text-indigo-600">
                <Goal size={32} />
            </div>
            <div>
                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Sleep Goal</h4>
                <p className="text-3xl font-black">{sleepGoal} Hours</p>
            </div>
        </div>

        <div className="md:col-span-2 bg-white p-8 rounded-[3rem] shadow-sm border border-gray-100">
            <h3 className="font-bold flex items-center gap-2 text-gray-400 text-xs uppercase tracking-widest mb-6">
                <TrendingUp size={14} /> Weekly Trend
            </h3>
            <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9CA3AF' }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9CA3AF' }} />
                        <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                        <Bar 
                            dataKey="hours" 
                            fill="#6366F1" 
                            radius={[10, 10, 0, 0]}
                            label={{ position: 'top', fontSize: 10, fill: '#9ca3af' }}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>

      {/* History */}
      <div className="space-y-4">
        <h3 className="font-bold flex items-center gap-2 text-gray-400 text-xs uppercase tracking-widest">
            <History size={14} /> Sleep History
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {logs.map(log => (
                <div key={log.id} className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex gap-2">
                             <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600"><Moon size={16} /></div>
                             <div className="p-2 rounded-lg bg-orange-50 text-orange-600"><Sun size={16} /></div>
                        </div>
                        <button onClick={() => handleDelete(log.id!)} className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 p-1">
                            <Trash2 size={16} />
                        </button>
                    </div>
                    <div className="flex justify-between items-baseline mb-4">
                        <h4 className="text-2xl font-black text-[#141414]">{log.durationHours.toFixed(1)}h</h4>
                        <span className="text-[10px] font-bold text-gray-400 uppercase">{format(new Date(log.wakeTime), 'MMM dd')}</span>
                    </div>
                    <div className="space-y-1 text-xs text-gray-400">
                        <div className="flex justify-between">
                            <span>Bedtime</span>
                            <span className="font-mono">{format(new Date(log.bedtime), 'HH:mm')}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Wake up</span>
                            <span className="font-mono">{format(new Date(log.wakeTime), 'HH:mm')}</span>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      </div>

      <AnimatePresence>
        {isAdding && (
            <SleepModal 
                onClose={() => setIsAdding(false)} 
                onSave={async (bed: string, wake: string) => {
                    const b = new Date(bed);
                    const w = new Date(wake);
                    const diff = differenceInMinutes(w, b);
                    const duration = diff / 60;
                    
                    await addDoc(collection(db, `users/${userId}/sleepLogs`), {
                        userId,
                        bedtime: b.toISOString(),
                        wakeTime: w.toISOString(),
                        durationHours: duration
                    });
                    setIsAdding(false);
                }} 
            />
        )}
      </AnimatePresence>
    </div>
  );
}

function SleepModal({ onClose, onSave }: any) {
    const [bed, setBed] = React.useState('');
    const [wake, setWake] = React.useState('');

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-[3rem] w-full max-w-sm overflow-hidden shadow-2xl"
            >
                <div className="p-10 space-y-8">
                    <h3 className="text-2xl font-bold">Log Sleep</h3>
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Bedtime</label>
                            <input 
                                type="datetime-local" 
                                value={bed} 
                                onChange={e => setBed(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 outline-none"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Wake up</label>
                            <input 
                                type="datetime-local" 
                                value={wake} 
                                onChange={e => setWake(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 outline-none"
                            />
                        </div>
                    </div>
                    <div className="flex gap-4 pt-4">
                        <button onClick={onClose} className="flex-1 px-4 py-3 rounded-2xl border border-gray-200 font-bold text-gray-500 hover:bg-gray-50">Cancel</button>
                        <button onClick={() => onSave(bed, wake)} className="flex-1 px-4 py-3 rounded-2xl bg-[#141414] text-white font-bold hover:scale-105 transition-all">Log</button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

function cn(...inputs: any[]) { return inputs.filter(Boolean).join(' '); }
