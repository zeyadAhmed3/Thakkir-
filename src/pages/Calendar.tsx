import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, RefreshCcw, Calendar as CalendarIcon, Plus, ArrowRight, X, Trash2, CalendarDays, Bell } from 'lucide-react';
import moment from 'moment-hijri';
import clsx from 'clsx';
import { TimePicker } from '../components/TimePicker';

// Set locale to Arabic for moment
moment.locale('ar-SA');

const weekDays = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

const upcomingEvents = [
  { title: 'عيد الفطر', hijriDate: 'الجمعة 1 شوال (10) 1447', gregorianDate: '20 مارس (آذار) 2026', daysRemaining: 19 },
  { title: 'بداية فصل الربيع', hijriDate: 'الجمعة 1 شوال (10) 1447', gregorianDate: '20 مارس (آذار) 2026', daysRemaining: 19 },
  { title: 'يوم عرفة', hijriDate: 'الثلاثاء 9 ذو الحجة (12) 1447', gregorianDate: '26 مايو (أيار) 2026', daysRemaining: 87 },
  { title: 'عيد الأضحى', hijriDate: 'الأربعاء 10 ذو الحجة (12) 1447', gregorianDate: '27 مايو (أيار) 2026', daysRemaining: 88 },
];

interface UserEvent {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  notificationTime?: string; // HH:mm
}

export const CalendarPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, setNavVisible } = useAppContext();
  const [currentDate, setCurrentDate] = useState(moment());
  const [primaryView, setPrimaryView] = useState<'hijri' | 'gregorian'>('hijri');
  
  const [events, setEvents] = useState<UserEvent[]>(() => {
    const saved = localStorage.getItem('user_calendar_events');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedDate, setSelectedDate] = useState<moment.Moment | null>(moment());
  const [showEventModal, setShowEventModal] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [notificationTime, setNotificationTime] = useState(moment().format('HH:mm'));
  // Check actual device orientation, not just window size
const [isPortrait, setIsPortrait] = useState(
  window.matchMedia("(orientation: portrait)").matches
);

useEffect(() => {
  const mediaQuery = window.matchMedia("(orientation: portrait)");
  
  const handleOrientationChange = (e) => {
    setIsPortrait(e.matches); // e.matches is true if portrait, false if landscape
  };

  // Listen specifically for orientation changes
  mediaQuery.addEventListener('change', handleOrientationChange);
  
  return () => mediaQuery.removeEventListener('change', handleOrientationChange);
}, []);

  useEffect(() => {
    setNavVisible(!showEventModal);
    if (showEventModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      setNavVisible(true);
      document.body.style.overflow = 'unset';
    };
  }, [showEventModal]);

  useEffect(() => {
    localStorage.setItem('user_calendar_events', JSON.stringify(events));
  }, [events]);

  const goToPreviousMonth = () => {
    if (primaryView === 'hijri') {
      setCurrentDate(currentDate.clone().subtract(1, 'iMonth'));
    } else {
      setCurrentDate(currentDate.clone().subtract(1, 'month'));
    }
  };

  const goToNextMonth = () => {
    if (primaryView === 'hijri') {
      setCurrentDate(currentDate.clone().add(1, 'iMonth'));
    } else {
      setCurrentDate(currentDate.clone().add(1, 'month'));
    }
  };

  const goToToday = () => {
    setCurrentDate(moment());
    setSelectedDate(moment());
  };

  const toggleView = () => {
    setPrimaryView(prev => prev === 'hijri' ? 'gregorian' : 'hijri');
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim() || !selectedDate) return;

    const newEvent: UserEvent = {
      id: Date.now().toString(),
      date: selectedDate.format('YYYY-MM-DD'),
      title: newEventTitle.trim(),
      notificationTime: notificationTime
    };

    setEvents(prev => [...prev, newEvent]);
    setNewEventTitle('');
    setNotificationTime(moment().format('HH:mm'));
    setShowEventModal(false);
  };

  const handleDeleteEvent = (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  const openAddModal = (date?: moment.Moment) => {
    if (date) setSelectedDate(date);
    setShowEventModal(true);
  };

  // Generate calendar grid
  const generateGrid = () => {
    const grid = [];
    let startOfMonth;

    if (primaryView === 'hijri') {
      startOfMonth = currentDate.clone().startOf('iMonth');
    } else {
      startOfMonth = currentDate.clone().startOf('month');
    }

    const startDayOfWeek = startOfMonth.day(); // 0 = Sunday, 6 = Saturday
    const daysInMonth = primaryView === 'hijri' ? currentDate.iDaysInMonth() : currentDate.daysInMonth();

    // Fill empty cells before start of month
    for (let i = 0; i < startDayOfWeek; i++) {
      grid.push(null);
    }

    // Fill days
    for (let i = 1; i <= daysInMonth; i++) {
      let dayMoment;
      if (primaryView === 'hijri') {
        dayMoment = currentDate.clone().iDate(i);
      } else {
        dayMoment = currentDate.clone().date(i);
      }
      grid.push(dayMoment);
    }

    return grid;
  };

  const grid = generateGrid();
  const today = moment();

  const getMonthName = () => {
    if (primaryView === 'hijri') {
      return `${currentDate.format('iMMMM')} ${currentDate.format('iYYYY')}`;
    } else {
      return `${currentDate.format('MMMM')} ${currentDate.format('YYYY')}`;
    }
  };

  const selectedDateEvents = selectedDate 
    ? events.filter(e => e.date === selectedDate.format('YYYY-MM-DD'))
    : [];

  return (
    <div className="min-h-full bg-stone-50 dark:bg-stone-950 text-stone-800 dark:text-stone-200 pb-24 font-sans transition-colors duration-300" dir="rtl">
      {/* Header */}
      <div className="p-4 border-b border-stone-200 dark:border-stone-800/50 bg-white dark:bg-stone-900 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <button 
            onClick={() => navigate('/')}
            className="p-2 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-xl text-stone-600 dark:text-stone-300 transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <h2 className="text-lg font-bold text-stone-800 dark:text-stone-100">{getMonthName()}</h2>
          <button 
            onClick={toggleView}
            className="flex items-center gap-2 px-3 py-2 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-xl text-xs font-bold transition-colors text-stone-700 dark:text-stone-300"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
            {primaryView === 'hijri' ? 'ميلادي' : 'هجري'}
          </button>
        </div>
        
        {/* Navigation Controls */}
        <div className="flex items-center justify-between gap-2">
          <button onClick={goToPreviousMonth} className="flex-1 py-2 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-xl flex items-center justify-center transition-colors text-stone-600 dark:text-stone-300">
            <ChevronRight className="w-5 h-5" />
          </button>
          <button onClick={goToToday} className="flex-1 py-2 bg-teal-50 dark:bg-teal-900/30 hover:bg-teal-100 dark:hover:bg-teal-900/50 rounded-xl flex items-center justify-center transition-colors text-teal-700 dark:text-teal-300 font-bold text-sm">
            اليوم
          </button>
          <button onClick={goToNextMonth} className="flex-1 py-2 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-xl flex items-center justify-center transition-colors text-stone-600 dark:text-stone-300">
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="p-4">
        {/* Days of week */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekDays.map(day => (
            <div key={day} className="text-center text-xs font-bold text-stone-500 dark:text-stone-400 py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7 gap-[1px] bg-stone-200 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-800/50 rounded-lg overflow-hidden">
          {grid.map((day, index) => {
            if (!day) return <div key={`empty-${index}`} className="aspect-square bg-stone-50 dark:bg-stone-950"></div>;

            const isToday = day.isSame(today, 'day');
            const isSelected = selectedDate && day.isSame(selectedDate, 'day');
            const primaryDate = primaryView === 'hijri' ? day.format('iD') : day.format('D');
            
            const dayEvents = events.filter(e => e.date === day.format('YYYY-MM-DD'));
            const hasEvents = dayEvents.length > 0;

            return (
              <div 
                key={day.format('YYYY-MM-DD')} 
                onClick={() => setSelectedDate(day)}
                className={clsx(
                  "aspect-square p-1 flex flex-col justify-between transition-colors cursor-pointer relative",
                  isToday 
                    ? "bg-teal-600 text-white" 
                    : isSelected
                      ? "bg-teal-100 dark:bg-teal-900/40 text-teal-900 dark:text-teal-100"
                      : "bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-800/80"
                )}
              >
                <div className="flex justify-end">
                  {hasEvents && (
                    <div className={clsx("w-1.5 h-1.5 rounded-full", isToday ? "bg-white" : "bg-teal-500")}></div>
                  )}
                </div>
                <div className="text-center flex-1 flex items-center justify-center">
                  <span className={clsx("font-bold text-sm", isToday ? "text-white" : "text-stone-700 dark:text-stone-200")}>
                    {primaryDate}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Date Events */}
      <AnimatePresence>
        {selectedDate && selectedDateEvents.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 mb-6"
          >
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-sm text-stone-800 dark:text-stone-100">
                  مهام يوم {selectedDate.format('D MMMM')}
                </h3>
              </div>
              
              <div className="space-y-2">
                {selectedDateEvents.map(event => (
                  <div key={event.id} className="flex items-center justify-between p-3 bg-stone-50 dark:bg-stone-800/50 rounded-xl border border-stone-100 dark:border-stone-700/50">
                    <span className="font-medium text-stone-700 dark:text-stone-200 text-sm">{event.title}</span>
                    <button 
                      onClick={() => handleDeleteEvent(event.id)}
                      className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upcoming Events */}
      <div className="px-4 pb-6 space-y-3">
        <h3 className="font-bold text-stone-800 dark:text-stone-100 mb-2">المناسبات القادمة</h3>
        {upcomingEvents.map((event, idx) => (
          <div key={idx} className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-sm">
            <div className="bg-stone-50 dark:bg-stone-800 border border-stone-100 dark:border-stone-700 rounded-xl p-3 flex flex-col items-center justify-center min-w-[60px] h-[60px]">
              <span className="text-lg font-bold text-teal-600 dark:text-teal-400 leading-none mb-1">{event.daysRemaining}</span>
              <span className="text-[10px] text-stone-500 dark:text-stone-400">يوم</span>
            </div>
            <div className="flex-1 text-right">
              <h3 className="font-bold text-sm mb-1 text-stone-800 dark:text-stone-100">{event.title}</h3>
              <div className="flex items-center justify-end gap-1.5 text-[10px] text-stone-500 dark:text-stone-400">
                <span dir="rtl">{event.hijriDate}</span>
                <CalendarDays className="w-3 h-3" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Fixed Add Button */}
      <button 
        onClick={() => openAddModal(selectedDate || moment())}
        className="fixed bottom-[calc(var(--spacing)*30)] left-6 p-4 bg-teal-600 text-white rounded-2xl shadow-lg hover:bg-teal-700 transition-colors z-40"
      >
        <Plus className="w-6 h-6" />
      </button>
      
      {/* Add Event Modal */}
      <AnimatePresence>
        {showEventModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
<motion.div 
  initial={{ opacity: 0, y: 50 }}
  // Move it up 5% in landscape so it clears the keyboard, instead of a fixed 100px
  animate={{ opacity: 1, y: isPortrait ? 0 : "-5%" }}
  exit={{ opacity: 0, y: 50 }}
  className="bg-white dark:bg-stone-900 w-full max-w-md max-h-[85vh] flex flex-col overflow-hidden rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800"
>
              <div className="p-4 border-b border-stone-100 dark:border-stone-800 flex justify-between items-center bg-stone-50 dark:bg-stone-800/50">
                <h3 className="font-bold text-stone-800 dark:text-stone-100">إضافة مهمة جديدة</h3>
                <button 
                  onClick={() => setShowEventModal(false)}
                  className="p-2 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-full transition-colors text-stone-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleAddEvent} className="p-4 space-y-4 overflow-y-auto">
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">التاريخ</label>
                  <div className="w-full p-3 bg-stone-100 dark:bg-stone-800 rounded-xl text-stone-800 dark:text-stone-200 font-medium text-sm">
                    {selectedDate?.format('dddd D MMMM YYYY')}
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">عنوان المهمة</label>
                  <input 
                    type="text" 
                    value={newEventTitle}
                    onChange={(e) => setNewEventTitle(e.target.value)}
                    placeholder="مثال: ختم الجزء الأول..."
                    className="w-full p-3 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none text-stone-800 dark:text-stone-200 text-sm"
                    autoFocus
                  />
                </div>
                
                <div>
                  <div className="bg-stone-50 dark:bg-stone-800/50 p-4 rounded-2xl border border-stone-100 dark:border-stone-800">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="p-2 bg-teal-100 dark:bg-teal-900/30 rounded-full text-teal-600 dark:text-teal-400">
                        <Bell className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-sm text-stone-800 dark:text-stone-100">وقت التنبيه</span>
                    </div>
                    <div className="flex justify-center">
                      <TimePicker 
                        value={notificationTime}
                        onChange={setNotificationTime}
                      />
                    </div>
                  </div>
                </div>
                
                <button 
                  type="submit"
                  disabled={!newEventTitle.trim()}
                  className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-stone-300 dark:disabled:bg-stone-700 disabled:text-stone-500 text-white rounded-xl font-bold transition-colors text-sm"
                >
                  حفظ المهمة
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};