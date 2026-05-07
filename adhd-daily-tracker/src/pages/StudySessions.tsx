import React from 'react';
import { Play, Pause, Square, Plus, Trash2, Clock, BookOpen, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { StudySession } from '../types';
import { format } from 'date-fns';

export default function StudySessions() {
  const [sessions, setSessions] = React.useState<StudySession[]>([]);
  const [isAdding, setIsAdding] = React.useState(false);
  const [activeSession, setActiveSession] = React.useState<StudySession | null>(null);
  const [timeLeft, setTimeLeft] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  
  const userId = "demo-user";

  React.useEffect(() => {
    const q = query(collection(db, `users/${userId}/studies`), orderBy('startTime', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSessions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StudySession)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${userId}/studies`);
    });
    return () => unsubscribe();
  }, []);

  React.useEffect(() => {
    let interval: any;
    if (activeSession && !isPaused && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && activeSession) {
      handleComplete(activeSession.id!);
    }
    return () => clearInterval(interval);
  }, [activeSession, isPaused, timeLeft]);

  const handleStart = (session: StudySession) => {
    setActiveSession(session);
    setTimeLeft(session.durationMinutes * 60);
    setIsPaused(false);
  };

  const handleComplete = async (id: string) => {
    try {
        await updateDoc(doc(db, `users/${userId}/studies/${id}`), { completed: true });
        setActiveSession(null);
        alert("Study session completed! Great job!");
    } catch(e) { console.error(e); }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-8 pb-10">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Study Sessions</h2>
          <p className="text-gray-500">Focus blocking & session management</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 bg-[#141414] text-white px-6 py-3 rounded-full font-bold shadow-xl hover:scale-105 transition-all"
        >
          <Plus size={20} />
          New Session
        </button>
      </header>

      {/* Active Session Timer */}
      <AnimatePresence>
        {activeSession && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mb-8"
          >
            <div className="bg-[#141414] text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-10">
                  <BookOpen size={160} />
               </div>
               <div className="relative z-10 space-y-6 flex flex-col items-center">
                  <div className="flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full backdrop-blur-md">
                     <AlertCircle size={14} className="text-orange-400" />
                     <span className="text-[10px] font-bold uppercase tracking-widest">Distraction blocking active</span>
                  </div>
                  
                  <div className="text-center">
                    <h3 className="text-4xl font-black mb-2">{activeSession.subject}</h3>
                    <p className="text-gray-400 text-sm">Session in progress...</p>
                  </div>

                  <div className="text-8xl font-black tracking-tighter tabular-nums py-4">
                    {formatTime(timeLeft)}
                  </div>

                  <div className="flex gap-4">
                    <button 
                        onClick={() => setIsPaused(!isPaused)}
                        className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                    >
                        {isPaused ? <Play fill="white" /> : <Pause fill="white" />}
                    </button>
                    <button 
                        onClick={() => setActiveSession(null)}
                        className="w-16 h-16 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center hover:bg-red-500/30 transition-colors"
                    >
                        <Square fill="currentColor" size={24} />
                    </button>
                  </div>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Session List */}
      <div className="space-y-4">
        <h3 className="font-bold flex items-center gap-2 text-gray-400 uppercase text-xs tracking-widest">
            Upcoming & Completed
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sessions.map(session => (
            <div 
                key={session.id} 
                className={cn(
                    "p-6 rounded-3xl border transition-all h-full flex flex-col group",
                    session.completed ? "bg-gray-50 border-gray-100 opacity-60" : "bg-white border-gray-200 shadow-sm"
                )}
            >
                <div className="flex justify-between items-start mb-4">
                    <div className={cn(
                        "p-2 rounded-xl",
                        session.completed ? "bg-gray-200 text-gray-500" : "bg-purple-50 text-purple-600"
                    )}>
                        <BookOpen size={20} />
                    </div>
                    <button 
                        onClick={async () => {
                            if(window.confirm("Delete session?")) await deleteDoc(doc(db, `users/${userId}/studies/${session.id}`));
                        }}
                        className="opacity-0 group-hover:opacity-100 p-2 text-gray-300 hover:text-red-500 transition-all"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>

                <h4 className="font-bold text-lg mb-1">{session.subject}</h4>
                <div className="flex items-center gap-2 text-xs text-gray-400 mb-4 font-mono">
                    <Clock size={12} />
                    <span>{session.durationMinutes} minutes</span>
                    {session.completed && <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded ml-auto text-[10px] font-bold">DONE</span>}
                </div>

                {session.notes && <p className="text-xs text-gray-500 italic flex-1 mb-4">"{session.notes}"</p>}

                {!session.completed && !activeSession && (
                    <button 
                        onClick={() => handleStart(session)}
                        className="w-full mt-auto bg-gray-50 text-[#141414] py-3 rounded-xl font-bold text-sm hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
                    >
                        <Play size={16} fill="currentColor" />
                        Start Session
                    </button>
                )}
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {isAdding && (
          <StudyModal 
            onClose={() => setIsAdding(false)} 
            onSave={async (data: any) => {
                await addDoc(collection(db, `users/${userId}/studies`), {
                    ...data,
                    userId,
                    startTime: new Date().toISOString(),
                    completed: false
                });
                setIsAdding(false);
            }} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function StudyModal({ onClose, onSave }: any) {
    const [subject, setSubject] = React.useState('');
    const [duration, setDuration] = React.useState(25);
    const [notes, setNotes] = React.useState('');

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl"
            >
                <div className="p-8 space-y-6">
                    <h3 className="text-2xl font-bold">New Session</h3>
                    <div className="space-y-4">
                        <input 
                            value={subject} 
                            onChange={e => setSubject(e.target.value)}
                            placeholder="Subject (e.g. Math, History)" 
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-black"
                        />
                        <div className="flex items-center gap-4">
                            <label className="text-xs font-bold text-gray-400">DURATION</label>
                            <div className="flex gap-2">
                                {[25, 50, 90].map(m => (
                                    <button 
                                        key={m} 
                                        onClick={() => setDuration(m)}
                                        className={cn(
                                            "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                                            duration === m ? "bg-[#141414] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                                        )}
                                    >
                                        {m}m
                                    </button>
                                ))}
                            </div>
                        </div>
                        <textarea 
                            value={notes} 
                            onChange={e => setNotes(e.target.value)}
                            placeholder="Optional notes or goals..." 
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none h-20 text-sm"
                        />
                    </div>
                    <div className="flex gap-4 pt-2">
                        <button onClick={onClose} className="flex-1 px-4 py-3 rounded-xl border border-gray-200 font-bold text-gray-500">Cancel</button>
                        <button 
                            onClick={() => onSave({ subject, durationMinutes: duration, notes })}
                            className="flex-1 px-4 py-3 rounded-xl bg-[#141414] text-white font-bold"
                        >
                            Create
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

function cn(...inputs: any[]) { return inputs.filter(Boolean).join(' '); }
