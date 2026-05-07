import React from 'react';
import RealTimeClock from '../components/RealTimeClock';
import { motion } from 'motion/react';
import { 
  Mic,
  Volume2,
  VolumeX,
  Plus, 
  Send, 
  Dumbbell, 
  Utensils, 
  BookOpen, 
  Pill,
  Bot,
  ChevronRight
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, where, limit } from 'firebase/firestore';
import { getAiResponse } from '../services/geminiService';
import { ChatMessage, GymWorkout, MealEntry, StudySession, Medication, UserProfile } from '../types';
import ReactMarkdown from 'react-markdown';

export default function Dashboard() {
  const [messages, setMessages] = React.useState<any[]>([]);
  const [input, setInput] = React.useState('');
  const [isTyping, setIsTyping] = React.useState(false);
  const [isListening, setIsListening] = React.useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = React.useState(true);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  // Speech Recognition Setup
  const recognitionRef = React.useRef<any>(null);

  React.useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const speak = (text: string) => {
    if (!isVoiceEnabled) return;
    // Cancel ongoing speech
    window.speechSynthesis.cancel();
    
    // Clean text for speech (remove markdown)
    const cleanText = text.replace(/[#*`_~]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.1; // Slightly faster for ADHD pace
    utterance.pitch = 0.9; // Lower pitch for a "cooler" Atlas vibe
    window.speechSynthesis.speak(utterance);
  };

  const [summary, setSummary] = React.useState({
    nextMed: "Vyvanse 30mg",
    studyMinutes: 45,
    calories: 1850,
    gymDone: false
  });

  React.useEffect(() => {
    const userId = "demo-user";
    const q = query(
      collection(db, `users/${userId}/chatHistory`),
      orderBy('timestamp', 'asc'),
      limit(50)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${userId}/chatHistory`);
    });
    return () => unsubscribe();
  }, []);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;
    const userId = "demo-user";
    const userMsg = input.trim();
    setInput('');
    try {
      await addDoc(collection(db, `users/${userId}/chatHistory`), {
        role: 'user',
        text: userMsg,
        timestamp: serverTimestamp()
      });
      setIsTyping(true);
      const history = messages.map(m => ({ role: m.role, text: m.text }));
      const context = `Current date: ${new Date().toLocaleDateString()}. Summary: ${JSON.stringify(summary)}.`;
      const aiResponse = await getAiResponse(history, userMsg, context);
      await addDoc(collection(db, `users/${userId}/chatHistory`), {
        role: 'model',
        text: aiResponse,
        timestamp: serverTimestamp()
      });
      speak(aiResponse);
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="space-y-8 pb-10">
      <header className="bg-[#0d0d0d] border border-white/10 rounded-2xl p-6 md:p-8 shadow-2xl">
        <RealTimeClock />
      </header>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: AI Accountability Sidecar */}
        <div className="lg:col-span-4 flex flex-col h-[600px] bg-[#0d0d0d] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
          <div className="p-5 border-b border-white/10 bg-gradient-to-r from-blue-600/10 to-transparent flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse shadow-[0_0_8px_rgba(96,165,250,0.5)]"></div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-400">Atlas AI Assistant</span>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
                className={cn(
                  "p-2 rounded-lg transition-colors",
                  isVoiceEnabled ? "text-blue-400 bg-blue-400/10" : "text-white/20 bg-white/5"
                )}
                title={isVoiceEnabled ? "Mute Atlas" : "Unmute Atlas"}
              >
                {isVoiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
              <Bot size={16} className="text-blue-400/50" />
            </div>
          </div>
          
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar bg-black/20">
            {messages.length === 0 && (
              <div className="text-center text-white/30 py-10 italic text-sm">
                Awaiting your command, User.
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={cn(
                "flex",
                msg.role === 'user' ? "justify-end" : "justify-start"
              )}>
                <div className={cn(
                  "max-w-[90%] rounded-2xl p-4 text-sm leading-relaxed",
                  msg.role === 'user' 
                    ? "bg-blue-600 text-white rounded-tr-none shadow-lg shadow-blue-900/20" 
                    : "bg-white/5 border border-white/10 text-white/90 rounded-tl-none border-l-2 border-l-blue-500"
                )}>
                  <div className="markdown-body prose prose-invert prose-sm max-w-none text-inherit">
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 rounded-tl-none flex gap-1">
                  <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 0.8 }} className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
                  <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 0.8, delay: 0.2 }} className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
                  <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 0.8, delay: 0.4 }} className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
                </div>
              </div>
            )}
          </div>

          <div className="p-4 bg-black/40 border-t border-white/5">
            <div className="flex gap-2 p-1.5 bg-white/5 rounded-2xl border border-white/10 focus-within:border-blue-500/50 transition-colors">
              <button 
                onClick={toggleListening}
                className={cn(
                  "p-2.5 rounded-xl transition-all",
                  isListening 
                    ? "bg-red-500 text-white animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.4)]" 
                    : "text-white/40 hover:bg-white/5 hover:text-white/60"
                )}
              >
                <Mic size={18} />
              </button>
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder={isListening ? "Listening..." : "Message Atlas..."}
                className="flex-1 px-2 py-2 bg-transparent outline-none text-sm text-white placeholder:text-white/20"
              />
              <button 
                onClick={handleSendMessage}
                className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-500 transition-all shadow-lg shadow-blue-900/40"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Center/Right: Dashboard Focus */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SummaryCard 
              title="Medication" 
              value={summary.nextMed}
              subValue="Next: 02:00 PM"
              icon={Pill}
              color="bg-blue-500/10 border-blue-500/30 text-blue-400"
            />
            <SummaryCard 
              title="Focus Period" 
              value={`${summary.studyMinutes}m`}
              subValue="Goal: 120m"
              icon={BookOpen}
              color="bg-indigo-500/10 border-indigo-500/30 text-indigo-400"
            />
            <SummaryCard 
              title="Energy Balance" 
              value={`${summary.calories} kcal`}
              subValue="Budget: 2400"
              icon={Utensils}
              color="bg-orange-500/10 border-orange-500/30 text-orange-400"
            />
            <SummaryCard 
              title="Strength Status" 
              value={summary.gymDone ? "Verified" : "Pending"}
              subValue="Powerlifting Day 3"
              icon={Dumbbell}
              color="bg-green-500/10 border-green-500/30 text-green-400"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="bg-[#0d0d0d] border border-white/10 rounded-3xl p-6 shadow-xl">
               <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-6">Quick Diagnostics</h3>
               <div className="grid grid-cols-2 gap-3">
                 <QuickActionBtn icon={Dumbbell} label="Workout" />
                 <QuickActionBtn icon={Utensils} label="Meal" />
                 <QuickActionBtn icon={BookOpen} label="Study" />
                 <QuickActionBtn icon={Pill} label="Med" />
               </div>
             </div>

             <div className="bg-[#0d0d0d] border border-white/10 rounded-3xl p-6 shadow-xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                 <Bot size={100} />
               </div>
               <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-6">Real-time Telemetry</h3>
               <div className="space-y-4">
                 <ActivityItem text="Bench Press (100kg x 5)" time="2h ago" icon={Dumbbell} />
                 <ActivityItem text="Computer Architecture Study" time="4h ago" icon={BookOpen} />
                 <ActivityItem text="Lunch Protocol (600 kcal)" time="6h ago" icon={Utensils} />
               </div>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
}

function SummaryCard({ title, value, subValue, icon: Icon, color }: any) {
  return (
    <motion.div 
      whileHover={{ y: -4, backgroundColor: 'rgba(255,255,255,0.02)' }}
      className={cn("bg-[#0d0d0d] p-6 rounded-2xl border flex items-center gap-5 transition-shadow", color)}
    >
      <div className="p-3.5 rounded-xl bg-black/40 border border-white/5">
        <Icon size={24} />
      </div>
      <div>
        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 mb-1">{title}</h4>
        <div className="flex flex-col">
          <span className="text-lg font-bold tracking-tight text-white">{value}</span>
          <span className="text-[10px] opacity-40 font-mono">{subValue}</span>
        </div>
      </div>
    </motion.div>
  );
}

function QuickActionBtn({ icon: Icon, label }: any) {
  return (
    <button className="flex flex-col items-center justify-center gap-3 p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all group active:scale-95 shadow-sm">
      <Icon size={22} className="text-white/40 group-hover:text-blue-400 group-hover:scale-110 transition-all" />
      <span className="text-[10px] font-black uppercase tracking-widest opacity-60 group-hover:opacity-100">{label}</span>
    </button>
  );
}

function ActivityItem({ text, time, icon: Icon }: any) {
  return (
    <div className="flex items-center gap-4 group">
      <div className="p-2.5 bg-white/5 rounded-xl border border-white/5 group-hover:border-blue-500/30 transition-colors">
        <Icon size={16} className="text-white/20 group-hover:text-blue-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-white/70 truncate tracking-tight">{text}</p>
        <p className="text-[10px] text-white/20 font-mono">{time}</p>
      </div>
      <ChevronRight size={14} className="text-white/10 group-hover:text-white/40 transition-colors" />
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
