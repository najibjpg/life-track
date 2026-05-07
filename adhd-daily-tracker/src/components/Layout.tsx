import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Dumbbell, 
  Utensils, 
  BookOpen, 
  Pill, 
  Moon, 
  Settings as SettingsIcon,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Gym', path: '/gym', icon: Dumbbell },
  { name: 'Meals', path: '/meals', icon: Utensils },
  { name: 'Study', path: '/study', icon: BookOpen },
  { name: 'Medication', path: '/medication', icon: Pill },
  { name: 'Sleep', path: '/sleep', icon: Moon },
  { name: 'Settings', path: '/settings', icon: SettingsIcon },
];

export default function Layout() {
  const [isNavOpen, setIsNavOpen] = React.useState(true);

  return (
    <div className="flex h-screen bg-[#050505] text-[#e0e0e0] font-sans overflow-hidden">
      {/* Main Content Area */}
      <main className="flex-1 h-screen overflow-y-auto custom-scrollbar relative px-6 py-6 md:px-10">
        <div className="max-w-6xl mx-auto">
           <Outlet />
        </div>
      </main>

      {/* Right: Immersive Navigation Rail */}
      <div className="w-16 md:w-20 bg-[#0d0d0d] border-l border-white/10 flex flex-col items-center py-8 gap-8 z-50">
        <NavLink to="/" className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition-all group">
          <LayoutDashboard size={20} className="text-white group-hover:scale-110 transition-transform" />
        </NavLink>
        
        <div className="flex flex-col gap-6">
          {navItems.slice(1, -1).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              title={item.name}
              className={({ isActive }) => cn(
                "w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center transition-all group",
                isActive 
                  ? "bg-white/10 text-white border border-white/20" 
                  : "text-white/30 hover:bg-white/5 hover:text-white/60"
              )}
            >
              <item.icon size={20} className="group-hover:scale-110 transition-transform" />
            </NavLink>
          ))}
        </div>

        <NavLink 
          to="/settings"
          className={({ isActive }) => cn(
            "w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center mt-auto transition-all group",
            isActive ? "text-blue-400" : "text-white/20 hover:text-white/40"
          )}
        >
          <SettingsIcon size={20} className="group-hover:rotate-45 transition-transform" />
        </NavLink>
      </div>
    </div>
  );
}
