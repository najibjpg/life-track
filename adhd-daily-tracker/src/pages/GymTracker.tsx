import React from 'react';
import { 
  Plus, 
  Trash2, 
  ChevronRight, 
  BarChart2, 
  BrainCircuit,
  History,
  TrendingUp,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { GymWorkout } from '../types';
import { format } from 'date-fns';
import { generatePowerliftingPrompt } from '../services/geminiService';

export default function GymTracker() {
  const [workouts, setWorkouts] = React.useState<GymWorkout[]>([]);
  const [isAdding, setIsAdding] = React.useState(false);
  const [studyMode, setStudyMode] = React.useState(false);
  const [aiPrompt, setAiPrompt] = React.useState("");

  const userId = "demo-user";

  React.useEffect(() => {
    const q = query(collection(db, `users/${userId}/workouts`), orderBy('date', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setWorkouts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GymWorkout)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${userId}/workouts`);
    });
    return () => unsubscribe();
  }, []);

  const calculate1RM = (weight: number, reps: number) => {
    if (reps === 1) return weight;
    return Math.round(weight * (1 + reps / 30));
  };

  const calculateVolume = (workout: GymWorkout) => {
    return workout.sets.reduce((total, set) => total + (set.weight * set.reps), 0);
  };

  const chartData = [...workouts].reverse().map(w => ({
    date: format(new Date(w.date), 'MMM dd'),
    oneRM: calculate1RM(w.sets[0]?.weight || 0, w.sets[0]?.reps || 0),
    volume: calculateVolume(w),
    exercise: w.exerciseName
  }));

  const handleCreatePrompt = async () => {
    const recent = workouts.slice(0, 2);
    const dataSummary = {
        recent,
        trends: "Analysis from graphs: Strength trend is currently stable."
    };
    const prompt = await generatePowerliftingPrompt(dataSummary);
    setAiPrompt(prompt);
  };

  return (
    <div className="space-y-8 pb-10">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-4xl font-light tracking-tight">Gym <span className="font-bold">Telemetry</span></h2>
          <p className="text-white/40 text-xs font-mono uppercase tracking-[0.2em] mt-1">Strength & Powerlifting Protocols</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-3 bg-blue-600 text-white px-8 py-4 rounded-xl font-black uppercase tracking-widest shadow-2xl shadow-blue-900/40 hover:bg-blue-500 hover:-translate-y-1 transition-all active:translate-y-0"
        >
          <Plus size={20} />
          Log Session
        </button>
      </header>

      {/* Progress Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[#0d0d0d] border border-blue-500/20 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
          <div className="flex justify-between items-center mb-8 relative z-10">
             <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white/40 flex items-center gap-3">
               <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
               Strength Velocity 1RM
             </h3>
             <button 
                onClick={() => setStudyMode(!studyMode)}
                className={cn(
                    "flex items-center gap-2 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border transition-all",
                    studyMode ? "bg-blue-500 border-blue-400 text-white" : "bg-white/5 border-white/10 text-white/30"
                )}
             >
                <BrainCircuit size={14} />
                {studyMode ? "Analysis Active" : "Study Mode"}
             </button>
          </div>
          
          <div className="h-[280px] w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRM" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0d0d0d', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
                  itemStyle={{ color: '#60A5FA' }}
                />
                <Area type="monotone" dataKey="oneRM" stroke="#3B82F6" fillOpacity={1} fill="url(#colorRM)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <AnimatePresence>
            {studyMode && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-[#0d0d0d]/90 backdrop-blur-md z-20 p-8 flex flex-col justify-center"
              >
                <div className="flex items-center gap-3 mb-4 text-blue-400">
                    <BrainCircuit size={24} />
                    <h4 className="text-sm font-black uppercase tracking-[0.2em]">Atlas Neural Analysis</h4>
                </div>
                <div className="bg-white/5 border border-white/10 p-5 rounded-2xl">
                    <p className="text-sm text-white/70 leading-relaxed font-medium">
                        Your Squat 1RM has increased by 12% over the last 4 weeks. Volume is peaking, indicating a need for a deload cycle to manage CNS fatigue. Recommended: reduce intensity by 20% next microcycle.
                    </p>
                </div>
                <button 
                    onClick={() => setStudyMode(false)}
                    className="mt-8 px-6 py-3 bg-blue-600/20 border border-blue-500/40 text-blue-400 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all"
                >
                    Acknowledge Report
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="bg-[#0d0d0d] border border-white/10 rounded-[2.5rem] p-8 shadow-2xl">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white/40 mb-8 flex items-center gap-3">
             <BarChart2 size={18} className="text-white/20" />
             Volume Load Aggregate
          </h3>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0d0d0d', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
                  itemStyle={{ color: '#34D399' }}
                />
                <Line type="stepAfter" dataKey="volume" stroke="#10B981" strokeWidth={3} dot={{ fill: '#10B981', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AI Report Console */}
      <div className="bg-[#0d0d0d] border border-white/10 rounded-[2.5rem] p-8 shadow-2xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
             <div className="space-y-1">
                <h3 className="text-xl font-bold tracking-tight">AI Coaching Sync</h3>
                <p className="text-xs text-white/30 font-mono uppercase tracking-[0.1em]">Translate metrics into actionable coaching advice</p>
             </div>
             <button 
                onClick={handleCreatePrompt}
                className="bg-white text-black px-8 py-3.5 rounded-xl font-black uppercase tracking-widest flex items-center gap-3 hover:bg-blue-400 hover:text-white transition-all shadow-lg"
                id="generate-ai-prompt"
             >
                <BrainCircuit size={18} />
                Generate Sync Prompt
             </button>
        </div>
        {aiPrompt && (
            <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 bg-black/40 border border-white/5 rounded-2xl p-6 relative"
            >
                <div className="flex items-center gap-2 mb-4">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                    <p className="text-[10px] font-black font-mono text-white/30 uppercase tracking-[0.2em]">Atlas Generated Report</p>
                </div>
                <div className="text-sm text-white/70 whitespace-pre-wrap leading-relaxed max-h-[400px] overflow-y-auto pr-3 custom-scrollbar font-sans">
                    {aiPrompt}
                </div>
                <button 
                    onClick={() => {
                        navigator.clipboard.writeText(aiPrompt);
                        alert("Coaching report copied to clipboard!");
                    }}
                    className="mt-6 flex items-center gap-3 text-blue-400 font-black text-[10px] uppercase tracking-widest hover:text-blue-300 transition-colors"
                >
                    <FileText size={16} />
                    Copy Telemetry to Clipboard
                </button>
            </motion.div>
        )}
      </div>

      {/* History */}
      <div className="space-y-6">
        <h3 className="text-xs font-black text-white/40 uppercase tracking-[0.3em] flex items-center gap-3">
            <History size={18} className="text-white/10" />
            Historical Logs
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workouts.map(workout => (
            <WorkoutCard key={workout.id} workout={workout} />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {isAdding && (
          <WorkoutModal onClose={() => setIsAdding(false)} onSave={() => setIsAdding(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}

function WorkoutCard({ workout }: { workout: GymWorkout }) {
  const handleDelete = async () => {
    if (!window.confirm("Purge this training log from core memory?")) return;
    try {
        await deleteDoc(doc(db, `users/demo-user/workouts/${workout.id}`));
    } catch (e) {
        console.error(e);
    }
  };

  return (
    <div className="bg-[#0d0d0d] border border-white/5 p-6 rounded-[2rem] shadow-xl hover:border-white/20 transition-all flex flex-col gap-6 group">
      <div className="flex justify-between items-start">
        <div>
          <h4 className="font-bold text-xl tracking-tight mb-1">{workout.exerciseName}</h4>
          <p className="text-[10px] font-mono text-white/30 uppercase tracking-[0.1em]">{format(new Date(workout.date), 'PPPP')}</p>
        </div>
        <button onClick={handleDelete} className="p-2 text-white/10 hover:text-red-500/80 transition-colors">
          <Trash2 size={18} />
        </button>
      </div>
      
      <div className="space-y-2">
        {workout.sets.map((set, i) => (
          <div key={i} className="px-4 py-2.5 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between group-hover:bg-white/[0.08] transition-colors">
             <div className="flex items-center gap-4">
                <span className="text-[10px] font-black text-white/30 tracking-widest">#{i+1}</span>
                <span className="text-sm font-bold text-white">{set.weight}kg <span className="text-white/40 opacity-60">×</span> {set.reps}</span>
             </div>
             {set.rpe > 0 && <span className="text-[10px] font-black bg-blue-500/10 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-md">RPE {set.rpe}</span>}
          </div>
        ))}
      </div>

      {workout.notes && (
        <div className="text-xs text-white/40 bg-black/40 p-4 rounded-xl italic leading-relaxed border-l border-white/10">
          "{workout.notes}"
        </div>
      )}
    </div>
  );
}

function WorkoutModal({ onClose, onSave }: any) {
  const [exercise, setExercise] = React.useState('Squat');
  const [sets, setSets] = React.useState([{ weight: 100, reps: 5, rpe: 8, restTime: 180 }]);
  const [notes, setNotes] = React.useState('');

  const handleSave = async () => {
    const workout: GymWorkout = {
        date: new Date().toISOString(),
        exerciseName: exercise,
        isMainLift: true,
        sets,
        notes
    };

    try {
        await addDoc(collection(db, `users/demo-user/workouts`), workout);
        onSave();
    } catch(e) {
        console.error(e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl"
      >
        <div className="p-8 space-y-6">
          <h3 className="text-2xl font-bold">Log Session</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Exercise</label>
              <select 
                 value={exercise} 
                 onChange={(e) => setExercise(e.target.value)}
                 className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-black transition-colors"
                >
                <option>Squat</option>
                <option>Bench Press</option>
                <option>Deadlift</option>
                <option>Overhead Press</option>
                <option>Accessory</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Sets</label>
              <div className="space-y-2">
                {sets.map((set, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <input 
                      type="number" 
                      placeholder="kg" 
                      value={set.weight}
                      onChange={(e) => {
                          const newSets = [...sets];
                          newSets[i].weight = Number(e.target.value);
                          setSets(newSets);
                      }}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm"
                    />
                    <span className="text-gray-400">x</span>
                    <input 
                      type="number" 
                      placeholder="reps" 
                      value={set.reps}
                      onChange={(e) => {
                        const newSets = [...sets];
                        newSets[i].reps = Number(e.target.value);
                        setSets(newSets);
                      }}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm"
                    />
                    <input 
                      type="number" 
                      placeholder="RPE" 
                      max="10"
                      value={set.rpe}
                      onChange={(e) => {
                        const newSets = [...sets];
                        newSets[i].rpe = Number(e.target.value);
                        setSets(newSets);
                      }}
                      className="w-20 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                ))}
                <button 
                  onClick={() => setSets([...sets, { weight: 100, reps: 5, rpe: 8, restTime: 180 }])}
                  className="text-xs font-bold text-blue-500 hover:underline"
                >
                  + Add Set
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Notes</label>
              <textarea 
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none h-24 text-sm"
                placeholder="How did it feel?"
              />
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button onClick={onClose} className="flex-1 px-6 py-3 rounded-xl border border-gray-200 font-bold text-gray-500 hover:bg-gray-50">Cancel</button>
            <button onClick={handleSave} className="flex-1 px-6 py-3 rounded-xl bg-[#141414] text-white font-bold hover:scale-105 transition-all">Save Session</button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(' ');
}
