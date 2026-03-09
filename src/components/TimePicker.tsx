import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import clsx from 'clsx';

interface TimePickerProps {
  value: string; // Format "HH:mm" (24h)
  onChange: (value: string) => void;
}

type View = 'hours' | 'minutes';

export const TimePicker: React.FC<TimePickerProps> = ({ value, onChange }) => {
  // Parse initial value or default to current time
  const parseTime = (timeStr: string) => {
    if (!timeStr) {
      const now = new Date();
      return { hours: now.getHours(), minutes: now.getMinutes() };
    }
    const [h, m] = timeStr.split(':').map(Number);
    return { hours: isNaN(h) ? 12 : h, minutes: isNaN(m) ? 0 : m };
  };

  const [time, setTime] = useState(parseTime(value));
  const [view, setView] = useState<View>('hours');
  
  // Update internal state if prop changes
  useEffect(() => {
    setTime(parseTime(value));
  }, [value]);

  const hours12 = time.hours % 12 || 12;
  const isPm = time.hours >= 12;
  const minutesDisplay = time.minutes.toString().padStart(2, '0');

  const updateTime = (newHours: number, newMinutes: number) => {
    const newTime = { hours: newHours, minutes: newMinutes };
    setTime(newTime);
    onChange(`${newTime.hours.toString().padStart(2, '0')}:${newTime.minutes.toString().padStart(2, '0')}`);
  };

  const handleHourSelect = (val: number) => {
    let newHours = val;
    if (isPm && val !== 12) newHours += 12;
    if (!isPm && val === 12) newHours = 0;
    
    updateTime(newHours, time.minutes);
    setView('minutes'); // Auto-advance
  };

  const handleMinuteSelect = (val: number) => {
    updateTime(time.hours, val);
  };

  const setAmPm = (targetPm: boolean) => {
    if (isPm === targetPm) return;
    let newHours = time.hours;
    if (targetPm) {
      newHours += 12; // AM -> PM
    } else {
      newHours -= 12; // PM -> AM
    }
    updateTime(newHours, time.minutes);
  };

  // Clock Face Geometry
  const CLOCK_SIZE = 256;
  const RADIUS = CLOCK_SIZE / 2 - 32; // Distance from center to numbers
  const CENTER = CLOCK_SIZE / 2;

  return (
    <div className="flex flex-col items-center select-none py-4">
      {/* Digital Display Header */}
      <div className="flex items-center gap-6 mb-8">
        <div className="flex items-center text-5xl font-bold text-stone-800 dark:text-stone-100 bg-stone-100 dark:bg-stone-800 rounded-2xl p-2">
          <button
            type="button"
            onClick={() => setView('hours')}
            className={clsx(
              "p-2 rounded-xl transition-colors min-w-[80px] text-center",
              view === 'hours' ? "bg-teal-600 text-white" : "text-stone-400 hover:text-stone-600 dark:hover:text-stone-300"
            )}
          >
            {hours12}
          </button>
          <span className="pb-2 px-1 text-stone-400">:</span>
          <button
            type="button"
            onClick={() => setView('minutes')}
            className={clsx(
              "p-2 rounded-xl transition-colors min-w-[80px] text-center",
              view === 'minutes' ? "bg-teal-600 text-white" : "text-stone-400 hover:text-stone-600 dark:hover:text-stone-300"
            )}
          >
            {minutesDisplay}
          </button>
        </div>
        
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setAmPm(false)}
            className={clsx(
              "px-4 py-2 rounded-xl text-sm font-bold transition-colors border",
              !isPm 
                ? "bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-800" 
                : "text-stone-400 border-transparent hover:bg-stone-100 dark:hover:bg-stone-800"
            )}
          >
            AM
          </button>
          <button
            type="button"
            onClick={() => setAmPm(true)}
            className={clsx(
              "px-4 py-2 rounded-xl text-sm font-bold transition-colors border",
              isPm 
                ? "bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-800" 
                : "text-stone-400 border-transparent hover:bg-stone-100 dark:hover:bg-stone-800"
            )}
          >
            PM
          </button>
        </div>
      </div>

      {/* Analog Clock Face */}
      <div 
        className="relative bg-stone-100 dark:bg-stone-800 rounded-full shadow-inner"
        style={{ width: CLOCK_SIZE, height: CLOCK_SIZE }}
      >
        {/* Center Dot */}
        <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-teal-600 rounded-full -translate-x-1/2 -translate-y-1/2 z-20" />
        
        {/* Clock Hand */}
        <motion.div
          className="absolute top-1/2 left-1/2 w-0.5 bg-teal-600 origin-bottom z-10"
          style={{ 
            height: RADIUS, 
            rotate: view === 'hours' ? hours12 * 30 : time.minutes * 6,
            x: '-50%',
            y: '-100%',
          }}
          animate={{ rotate: view === 'hours' ? hours12 * 30 : time.minutes * 6 }}
          transition={{ type: "spring", stiffness: 150, damping: 15 }}
        >
          {/* Hand Tip Circle */}
          <div className="absolute -top-2 -left-2 w-4 h-4 bg-teal-600 rounded-full" />
        </motion.div>

        {/* Numbers */}
        {Array.from({ length: 12 }, (_, i) => i + 1).map(num => {
          // Geometry
          const angle = (num * 30 - 90) * (Math.PI / 180);
          const x = CENTER + RADIUS * Math.cos(angle);
          const y = CENTER + RADIUS * Math.sin(angle);
          
          // Value Logic
          const isSelected = view === 'hours' 
            ? hours12 === num 
            : (num * 5 === 60 ? 0 : num * 5) === time.minutes;
            
          const displayVal = view === 'hours' ? num : (num * 5 === 60 ? '00' : num * 5);

          return (
            <button
              key={num}
              type="button"
              onClick={() => view === 'hours' ? handleHourSelect(num) : handleMinuteSelect(num * 5 === 60 ? 0 : num * 5)}
              className={clsx(
                "absolute w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all z-20",
                isSelected 
                  ? "bg-teal-600 text-white scale-110 shadow-lg" 
                  : "text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700"
              )}
              style={{ 
                left: x - 20, 
                top: y - 20,
              }}
            >
              {displayVal}
            </button>
          );
        })}
      </div>
    </div>
  );
};
