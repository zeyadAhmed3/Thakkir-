import React, { useState, useEffect } from 'react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isWithinInterval, isBefore, parseISO } from 'date-fns';
import { ar } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import clsx from 'clsx';

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onChange: (start: string, end: string) => void;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({ startDate, endDate, onChange }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selecting, setSelecting] = useState<'start' | 'end'>('start');

  // Initialize current month based on start date if available
  useEffect(() => {
    if (startDate) {
      setCurrentMonth(parseISO(startDate));
    }
  }, []);

  const handleDayClick = (day: Date) => {
    const dateStr = format(day, 'yyyy-MM-dd');
    
    if (selecting === 'start') {
      onChange(dateStr, dateStr); // Reset end date when picking new start
      setSelecting('end');
    } else {
      // Selecting end date
      if (isBefore(day, parseISO(startDate))) {
        // If clicked before start date, treat as new start date
        onChange(dateStr, dateStr);
        setSelecting('end');
      } else {
        onChange(startDate, dateStr);
        setSelecting('start'); // Reset to start for next interaction (optional)
      }
    }
  };

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDateRange = startOfWeek(monthStart, { locale: ar });
  const endDateRange = endOfWeek(monthEnd, { locale: ar });

  const dateFormat = "d";
  const rows = [];
  let days = [];
  let day = startDateRange;
  let formattedDate = "";

  const daysInMonth = eachDayOfInterval({
    start: startDateRange,
    end: endDateRange,
  });

  const weekDaysHeader = eachDayOfInterval({
    start: startOfWeek(new Date(), { locale: ar }),
    end: endOfWeek(new Date(), { locale: ar })
  }).map(d => format(d, 'EEEEE', { locale: ar }));

  return (
    <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-4 select-none">
      <div className="flex justify-between items-center mb-4">
        <button onClick={prevMonth} className="p-2 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-full transition-colors">
          <ChevronRight className="w-5 h-5 text-stone-600 dark:text-stone-400" />
        </button>
        <span className="text-lg font-bold font-serif text-stone-800 dark:text-stone-200">
          {format(currentMonth, 'MMMM yyyy', { locale: ar })}
        </span>
        <button onClick={nextMonth} className="p-2 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-full transition-colors">
          <ChevronLeft className="w-5 h-5 text-stone-600 dark:text-stone-400" />
        </button>
      </div>

      <div className="grid grid-cols-7 mb-2">
        {weekDaysHeader.map((day, i) => (
          <div key={i} className="text-center text-xs font-bold text-stone-400 py-2">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-2">
        {daysInMonth.map((day, i) => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const isStart = startDate === dateStr;
          const isEnd = endDate === dateStr;
          const isBetween = startDate && endDate && isWithinInterval(day, { start: parseISO(startDate), end: parseISO(endDate) });
          const isCurrentMonth = isSameMonth(day, monthStart);
          
          return (
            <div key={i} className="relative w-full aspect-square flex items-center justify-center">
              {/* Range Background */}
              {isBetween && !isStart && !isEnd && (
                <div className="absolute inset-0 bg-teal-100 dark:bg-teal-900/30" />
              )}
              {isStart && endDate && startDate !== endDate && (
                <div className="absolute top-0 bottom-0 left-0 right-1/2 bg-teal-100 dark:bg-teal-900/30 rounded-l-full" />
              )}
               {isEnd && startDate && startDate !== endDate && (
                <div className="absolute top-0 bottom-0 right-0 left-1/2 bg-teal-100 dark:bg-teal-900/30 rounded-r-full" />
              )}
              
              {/* Range Connectors for Start/End */}
               {isStart && endDate && startDate !== endDate && (
                 <div className="absolute inset-y-0 left-0 w-1/2 bg-teal-100 dark:bg-teal-900/30" />
               )}
               {isEnd && startDate && startDate !== endDate && (
                 <div className="absolute inset-y-0 right-0 w-1/2 bg-teal-100 dark:bg-teal-900/30" />
               )}

              <button
                onClick={() => handleDayClick(day)}
                className={clsx(
                  "relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all",
                  !isCurrentMonth && "text-stone-300 dark:text-stone-700",
                  isCurrentMonth && !isStart && !isEnd && "text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800",
                  (isStart || isEnd) && "bg-teal-600 text-white shadow-md shadow-teal-500/30 scale-110",
                  isBetween && !isStart && !isEnd && "text-teal-700 dark:text-teal-300"
                )}
              >
                {format(day, 'd')}
              </button>
            </div>
          );
        })}
      </div>
      
      <div className="mt-4 flex justify-between items-center text-xs text-stone-500 px-2">
        <div>
           <span className="font-bold text-teal-600">البدء:</span> {startDate ? format(parseISO(startDate), 'd MMMM', { locale: ar }) : '-'}
        </div>
        <div>
           <span className="font-bold text-teal-600">الانتهاء:</span> {endDate ? format(parseISO(endDate), 'd MMMM', { locale: ar }) : '-'}
        </div>
      </div>
    </div>
  );
};
