import React from 'react';
import { Plus, Pill, Bell, CheckCircle2, History, Trash2, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, deleteDoc, doc, updateDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Medication, MedicationLog } from '../types';
import { format } from 'date-fns';

export default function MedicationReminders() {
  const [meds, setMeds] = React.useState<Medication[]>([]);
  const [logs, setLogs] = React.useState<MedicationLog[]>([]);
  const [isAdding, setIsAdding] = React.useState(false);
  
  const userId = "demo-user";

  React.useEffect(() => {
    const qMeds = query(collection(db, `users/${userId}/medications`));
    const unsubscribeMeds = onSnapshot(qMeds, (snapshot) => {
      setMeds(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Medication)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${userId}/medications`);
    });

    const qLogs = query(collection(db, `users/${userId}/medicationLogs`), orderBy('timestamp', 'desc'));
    const unsubscribeLogs = onSnapshot(qLogs, (snapshot) => {
      setLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MedicationLog)));
    }, (error) => {
       console.error(error);
    });

    return () => { unsubscribeMeds(); unsubscribeLogs(); };
  }, []);

  const handleMarkTaken = async (med: Medication) => {
    try {
        await addDoc(collection(db, `users/${userId}/medicationLogs`), {
            userId,
            medicationId: med.id,
            timestamp: new Date().toISOString(),
            status: 'taken'
        });
        alert(`Logged: ${med.name} taken.`);
    } catch(e) { console.error(e); }
  };

  const handleDeleteMed = async (id: string) => {
    if(window.confirm("Delete this medication?")) {
        await deleteDoc(doc(db, `users/${userId}/medications/${id}`));
    }
  };

  return (
    <div className="space-y-8 pb-10">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Medications</h2>
          <p className="text-gray-500">Schedule & reminders</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 bg-[#141414] text-white px-6 py-3 rounded-full font-bold shadow-xl hover:scale-105 transition-all"
        >
          <Plus size={20} />
          Add Med
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Active Schedule */}
        <div className="space-y-4">
            <h3 className="font-bold flex items-center gap-2 text-gray-400 text-xs uppercase tracking-widest">
                <Bell size={14} /> Active Schedule
            </h3>
            <div className="space-y-4">
                {meds.length === 0 && (
                    <div className="p-10 border-2 border-dashed border-gray-200 rounded-[3rem] text-center text-gray-400 italic">
                        No medications scheduled.
                    </div>
                )}
                {meds.map(med => (
                    <div key={med.id} className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col sm:flex-row items-start sm:items-center gap-6 group">
                        <div className="p-4 rounded-3xl bg-blue-50 text-blue-600">
                            <Pill size={32} />
                        </div>
                        <div className="flex-1">
                            <div className="flex justify-between items-start">
                                <h4 className="text-xl font-bold">{med.name}</h4>
                                <button onClick={() => handleDeleteMed(med.id!)} className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all p-1">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                            <p className="text-sm text-gray-400 font-medium mb-3">{med.dosage}</p>
                            <div className="flex flex-wrap gap-2">
                                {med.reminderTimes.map((time, i) => (
                                    <span key={i} className="px-2 py-1 bg-gray-100 rounded-lg text-[10px] font-bold text-gray-500 flex items-center gap-1">
                                        <Clock size={10} /> {time}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <button 
                            onClick={() => handleMarkTaken(med)}
                            className="bg-blue-600 text-white p-4 rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-md shadow-blue-200"
                            title="Mark as taken"
                        >
                            <CheckCircle2 size={24} />
                        </button>
                    </div>
                ))}
            </div>
        </div>

        {/* History / Logs */}
        <div className="space-y-4">
            <h3 className="font-bold flex items-center gap-2 text-gray-400 text-xs uppercase tracking-widest">
                <History size={14} /> Taken History
            </h3>
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-6 h-[500px] overflow-y-auto custom-scrollbar">
                {logs.length === 0 && <p className="text-center text-gray-400 py-10 italic">No logs yet.</p>}
                <div className="space-y-6">
                    {logs.map(log => {
                        const med = meds.find(m => m.id === log.medicationId);
                        return (
                            <div key={log.id} className="flex gap-4 relative">
                                <div className="absolute left-3 top-8 bottom-0 w-px bg-gray-100" />
                                <div className="z-10 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center border-2 border-white">
                                    <CheckCircle2 size={12} className="text-green-600" />
                                </div>
                                <div>
                                    <h5 className="text-sm font-bold">{med?.name || "Unknown Med"}</h5>
                                    <p className="text-[10px] text-gray-400 font-mono">{format(new Date(log.timestamp), 'MMM dd, HH:mm')}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
      </div>

      <AnimatePresence>
        {isAdding && (
          <MedModal 
            onClose={() => setIsAdding(false)} 
            onSave={async (data: any) => {
                await addDoc(collection(db, `users/${userId}/medications`), {
                    ...data,
                    userId,
                    isActive: true
                });
                setIsAdding(false);
            }} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function MedModal({ onClose, onSave }: any) {
    const [name, setName] = React.useState('');
    const [dosage, setDosage] = React.useState('');
    const [times, setTimes] = React.useState(['08:00']);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-[2.5rem] w-full max-w-sm overflow-hidden shadow-2xl"
            >
                <div className="p-8 space-y-6">
                    <h3 className="text-2xl font-bold">Add Medication</h3>
                    <div className="space-y-4">
                        <input 
                            value={name} onChange={e => setName(e.target.value)}
                            placeholder="Medication Name" 
                            className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-blue-500"
                        />
                        <input 
                            value={dosage} onChange={e => setDosage(e.target.value)}
                            placeholder="Dosage (e.g. 20mg)" 
                            className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-blue-500"
                        />
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Reminders</label>
                            {times.map((t, i) => (
                                <div key={i} className="flex gap-2">
                                    <input 
                                        type="time" 
                                        value={t} 
                                        onChange={e => {
                                            const newTimes = [...times];
                                            newTimes[i] = e.target.value;
                                            setTimes(newTimes);
                                        }}
                                        className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 outline-none"
                                    />
                                    {times.length > 1 && (
                                        <button onClick={() => setTimes(times.filter((_, idx) => idx !== i))} className="p-2 text-gray-300 hover:text-red-500">
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>
                            ))}
                            <button onClick={() => setTimes([...times, '12:00'])} className="text-[10px] font-bold text-blue-500 uppercase tracking-widest hover:underline">+ Add Time</button>
                        </div>
                    </div>
                    <div className="flex gap-4 pt-2">
                        <button onClick={onClose} className="flex-1 px-4 py-3 rounded-2xl border border-gray-200 font-bold text-gray-500">Cancel</button>
                        <button onClick={() => onSave({ name, dosage, reminderTimes: times })} className="flex-1 px-4 py-3 rounded-2xl bg-[#141414] text-white font-bold">Add</button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

function cn(...inputs: any[]) { return inputs.filter(Boolean).join(' '); }
