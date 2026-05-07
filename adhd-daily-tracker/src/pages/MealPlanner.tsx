import React from 'react';
import { Plus, Trash2, PieChart, UtensilsCrossed, Clock, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, deleteDoc, doc, where } from 'firebase/firestore';
import { MealEntry } from '../types';
import { format, startOfDay, endOfDay } from 'date-fns';

export default function MealPlanner() {
  const [meals, setMeals] = React.useState<MealEntry[]>([]);
  const [isAdding, setIsAdding] = React.useState(false);
  const [dailyGoal, setDailyGoal] = React.useState(2500);
  const userId = "demo-user";

  React.useEffect(() => {
    const today = new Date();
    const q = query(
        collection(db, `users/${userId}/meals`), 
        where('date', '>=', startOfDay(today).toISOString()),
        where('date', '<=', endOfDay(today).toISOString()),
        orderBy('date', 'desc')
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMeals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MealEntry)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${userId}/meals`);
    });
    return () => unsubscribe();
  }, []);

  const totalCalories = meals.reduce((sum, meal) => sum + meal.calories, 0);
  const progressPercent = Math.min((totalCalories / dailyGoal) * 100, 100);

  const handleDelete = async (id: string) => {
    try {
        await deleteDoc(doc(db, `users/${userId}/meals/${id}`));
    } catch (e) { console.error(e); }
  };

  return (
    <div className="space-y-10 pb-10">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-4xl font-light tracking-tight">Fuel <span className="font-bold">Log</span></h2>
          <p className="text-white/40 text-xs font-mono uppercase tracking-[0.2em] mt-1">Nutritional Intake Protocols</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-3 bg-orange-600 text-white px-8 py-4 rounded-xl font-black uppercase tracking-widest shadow-2xl shadow-orange-900/40 hover:bg-orange-500 transition-all active:scale-95"
        >
          <Plus size={20} />
          Register Meal
        </button>
      </header>

      {/* Progress Summary Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#0d0d0d] border border-white/10 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden flex flex-col justify-between">
           <div className="absolute top-0 right-0 p-8 opacity-10">
             <UtensilsCrossed size={120} className="text-orange-500" />
           </div>
           
           <div className="relative z-10 space-y-6">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white/30">Caloric Intake Progress</h3>
              <div className="flex items-baseline gap-3">
                  <span className="text-6xl font-black text-white glow-orange tracking-tighter">{totalCalories}</span>
                  <span className="text-xl text-white/20 font-bold uppercase tracking-widest">/ {dailyGoal} kcal</span>
              </div>
              <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent}%` }}
                  className={cn(
                    "h-full transition-all duration-1000",
                    progressPercent > 90 ? "bg-red-500" : "bg-orange-500"
                  )}
                />
              </div>
           </div>
           <p className="relative z-10 text-[10px] font-mono text-white/40 uppercase tracking-[0.2em] mt-8">
              System Status: {progressPercent > 100 ? "Limit Exceeded" : "Optimal"}
           </p>
        </div>

        <div className="bg-[#0d0d0d] border border-white/10 rounded-[2.5rem] p-8 shadow-2xl flex flex-col items-center justify-center text-center">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 mb-6">Efficiency Score</h3>
            <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-white/5" />
                  <motion.circle 
                    cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="6" fill="transparent" 
                    className="text-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]"
                    strokeDasharray={2 * Math.PI * 58}
                    initial={{ strokeDashoffset: 2 * Math.PI * 58 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 58 * (1 - progressPercent / 100) }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-black text-white">{Math.round(progressPercent)}%</span>
                    <span className="text-[8px] text-white/30 font-bold uppercase tracking-widest">Hydrated</span>
                </div>
            </div>
        </div>
      </div>

      {/* Meal List */}
      <div className="space-y-6">
        <h3 className="text-xs font-black text-white/40 uppercase tracking-[0.3em] flex items-center gap-3 italic">
            <Clock size={16} className="text-white/10" />
            Consumption Feed
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {meals.length === 0 && (
            <div className="col-span-full text-center py-20 bg-white/5 rounded-[2.5rem] border border-dashed border-white/10 text-white/20 text-sm font-mono uppercase tracking-widest italic">
                Awaiting first entry...
            </div>
          )}
          {meals.map(meal => (
            <div key={meal.id} className="bg-[#0d0d0d] border border-white/5 p-6 rounded-[2rem] shadow-xl hover:border-orange-500/20 transition-all flex flex-col gap-6 group relative overflow-hidden">
               <div className="flex justify-between items-start">
                  <div className="w-14 h-14 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 font-black text-xs shadow-inner">
                      {meal.calories}
                  </div>
                  <button onClick={() => handleDelete(meal.id!)} className="p-2 text-white/5 hover:text-red-500/80 transition-colors">
                    <Trash2 size={18} />
                  </button>
               </div>
               
               <div>
                 <h4 className="font-bold text-xl tracking-tight mb-1">{meal.mealName}</h4>
                 <p className="text-xs text-white/40 leading-relaxed truncate">{meal.foodItems}</p>
               </div>
               
               <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                  <div className="flex items-center gap-2 text-[10px] font-mono text-white/20 uppercase tracking-widest">
                     <Clock size={12} />
                     {format(new Date(meal.date), 'HH:mm')}
                  </div>
                  <ChevronRight size={14} className="text-white/5 group-hover:text-white/40 transition-colors" />
               </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Meal Modal */}
      <AnimatePresence>
        {isAdding && (
            <AddMealModal 
                onClose={() => setIsAdding(false)} 
                onSave={async (name: string, items: string, cal: number) => {
                    await addDoc(collection(db, `users/${userId}/meals`), {
                        userId,
                        date: new Date().toISOString(),
                        mealName: name,
                        foodItems: items,
                        calories: cal
                    });
                    setIsAdding(false);
                }} 
            />
        )}
      </AnimatePresence>
    </div>
  );
}

function AddMealModal({ onClose, onSave }: any) {
  const [name, setName] = React.useState('');
  const [items, setItems] = React.useState('');
  const [cal, setCal] = React.useState(0);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#050505]/80 backdrop-blur-xl">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="bg-[#0d0d0d] border border-white/10 rounded-[2.5rem] w-full max-w-md overflow-hidden shadow-2xl"
      >
        <div className="p-10 space-y-8">
          <div>
            <h3 className="text-3xl font-light text-white tracking-tight">Register <span className="font-bold">Meal</span></h3>
            <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] mt-1">Telemetry Input Protocol</p>
          </div>
          
          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3">Meal Designation</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 outline-none focus:border-orange-500/50 transition-colors text-white"
                placeholder="Breakfast, Snack, etc."
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3">Input Data (Items)</label>
              <textarea 
                value={items}
                onChange={(e) => setItems(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 outline-none h-24 text-sm text-white focus:border-orange-500/50 transition-colors"
                placeholder="List ingredients..."
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3">Energy Yield (kCal)</label>
              <input 
                type="number" 
                value={cal}
                onChange={(e) => setCal(Number(e.target.value))}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 outline-none focus:border-orange-500/50 transition-colors text-white font-mono"
              />
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button onClick={onClose} className="flex-1 px-6 py-4 rounded-xl border border-white/10 font-bold text-white/40 uppercase text-xs tracking-widest hover:bg-white/5 transition-all">Abort</button>
            <button onClick={() => onSave(name, items, cal)} className="flex-1 px-6 py-4 rounded-xl bg-orange-600 text-white font-black uppercase text-xs tracking-widest hover:bg-orange-500 shadow-lg shadow-orange-900/40 active:scale-95 transition-all">Confirm Entry</button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(' ');
}
