import React from 'react';
import { User, Bell, Target, Shield, LogOut } from 'lucide-react';
import { motion } from 'motion/react';

export default function Settings() {
  return (
    <div className="space-y-8 pb-10">
      <header>
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
        <p className="text-gray-500">Manage your profile & application goals</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Profile */}
        <section className="bg-white p-8 rounded-[3rem] shadow-sm border border-gray-100 space-y-6">
            <h3 className="font-bold flex items-center gap-2"><User size={20} className="text-blue-500" /> Account Profile</h3>
            <div className="flex items-center gap-6 pb-6 border-b">
                <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center text-3xl font-black text-blue-600">
                    U
                </div>
                <div>
                    <h4 className="text-xl font-bold">User Name</h4>
                    <p className="text-sm text-gray-400">bintowfiqnajib@gmail.com</p>
                </div>
            </div>
            <div className="space-y-4 pt-4">
                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Display Name</label>
                    <input type="text" placeholder="Your Name" className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 outline-none" defaultValue="User" />
                </div>
                <button className="w-full py-3 rounded-2xl bg-[#141414] text-white font-bold hover:scale-[1.02] transition-transform">Update Account</button>
            </div>
        </section>

        {/* Goals */}
        <section className="bg-white p-8 rounded-[3rem] shadow-sm border border-gray-100 space-y-6">
            <h3 className="font-bold flex items-center gap-2"><Target size={20} className="text-orange-500" /> Daily Targets</h3>
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Calories (kcal)</label>
                        <input type="number" className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 outline-none" defaultValue={2500} />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Sleep (hrs)</label>
                        <input type="number" className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 outline-none" defaultValue={8} />
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Study Goal (mins)</label>
                    <input type="number" className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 outline-none" defaultValue={120} />
                </div>
                <button className="w-full py-3 rounded-2xl bg-[#141414] text-white font-bold hover:scale-[1.02] transition-transform">Save Goals</button>
            </div>
        </section>

        {/* Preferences */}
        <section className="bg-white p-8 rounded-[3rem] shadow-sm border border-gray-100 space-y-6">
            <h3 className="font-bold flex items-center gap-2"><Bell size={20} className="text-purple-500" /> Notifications</h3>
            <div className="space-y-4">
                <ToggleItem label="Medication Reminders" description="Get notified for your scheduled meds" active />
                <ToggleItem label="Study Session Alerts" description="Reminders 5 mins before sessions" active />
                <ToggleItem label="Bedtime Reminder" description="Wind down notification" active />
                <ToggleItem label="AI Accountability" description="Periodic check-ins from assistant" />
            </div>
        </section>

        {/* Security / System */}
        <section className="bg-white p-8 rounded-[3rem] shadow-sm border border-gray-100 space-y-6">
            <h3 className="font-bold flex items-center gap-2"><Shield size={20} className="text-green-500" /> Security & Privacy</h3>
            <div className="space-y-4">
               <button className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:bg-gray-100 transition-colors">
                  <span className="text-sm font-semibold">Privacy Policy</span>
                  <Shield size={16} className="text-gray-400" />
               </button>
               <button className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:bg-gray-100 transition-colors">
                  <span className="text-sm font-semibold text-red-500">Sign Out</span>
                  <LogOut size={16} className="text-red-500" />
               </button>
            </div>
        </section>
      </div>
    </div>
  );
}

function ToggleItem({ label, description, active = false }: any) {
    const [isOn, setIsOn] = React.useState(active);
    return (
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
            <div>
                <p className="text-sm font-bold">{label}</p>
                <p className="text-[10px] text-gray-400 uppercase tracking-wider">{description}</p>
            </div>
            <button 
                onClick={() => setIsOn(!isOn)}
                className={cn(
                    "w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-300",
                    isOn ? "bg-black" : "bg-gray-300"
                )}
            >
                <motion.div 
                    animate={{ x: isOn ? 24 : 0 }}
                    className="w-4 h-4 bg-white rounded-full shadow-sm"
                />
            </button>
        </div>
    );
}

function cn(...inputs: any[]) { return inputs.filter(Boolean).join(' '); }
