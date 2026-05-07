import React from 'react';
import { format } from 'date-fns';

export default function RealTimeClock() {
  const [time, setTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col md:flex-row md:items-end gap-3 md:gap-6" id="real-time-clock">
      <div className="flex flex-col">
        <h2 className="text-3xl md:text-4xl font-light tracking-tight">
          {format(time, 'MMMM dd, ')} 
          <span className="font-bold">{format(time, 'EEEE')}</span>
        </h2>
        <p className="text-[10px] text-blue-400 font-mono tracking-[0.2em] uppercase">
          ADHD Focus Period: Active
        </p>
      </div>
      <div className="text-left md:text-right md:ml-auto">
        <div className="text-4xl md:text-5xl font-mono font-black tracking-tighter text-white glow-blue">
          {format(time, 'HH:mm:ss')}
        </div>
        <div className="text-[10px] text-white/20 tracking-[0.2em] uppercase font-bold">
          System Time / Atlas
        </div>
      </div>
    </div>
  );
}
