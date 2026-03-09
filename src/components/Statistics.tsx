import React, { useState, useMemo } from 'react';
import { useAppContext, DailyRecord } from '../context/AppContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { Calendar, BookOpen, CheckSquare, Moon, ChevronRight, ChevronLeft, Filter } from 'lucide-react';
import { format, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval, parseISO, isSameDay, eachDayOfInterval } from 'date-fns';
import { ar } from 'date-fns/locale';
import clsx from 'clsx';

type Period = 'today' | 'yesterday' | 'week' | 'two_weeks' | 'month' | 'custom';

export const Statistics: React.FC = () => {
  const { state } = useAppContext();
  const [period, setPeriod] = useState<Period>('week');
  const [customDate, setCustomDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const history = useMemo(() => {
    // Combine history with current day's live data
    const todayStr = new Date().toISOString().split('T')[0];
    
    // Check if today is already in history (it shouldn't be, but just in case)
    const historyHasToday = state.history?.some(h => h.date === todayStr);

    const todayRecord: DailyRecord = {
      date: todayStr,
      dailyPrayers: state.dailyPrayers,
      quranPagesReadToday: state.quranPagesReadToday,
      tasksCompleted: state.tasks.filter(t => t.isCompleted && t.lastUpdatedDate === todayStr).length,
      points: state.points
    };

    const combined = [...(state.history || [])];
    if (!historyHasToday) {
      combined.push(todayRecord);
    }
    
    // Sort by date just to be safe
    return combined.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [state.history, state.dailyPrayers, state.quranPagesReadToday, state.tasks, state.points]);

  const filteredData = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    
    let startDate: Date;
    let endDate: Date = now;

    if (period === 'today') {
      startDate = now;
    } else if (period === 'yesterday') {
      startDate = subDays(now, 1);
      endDate = subDays(now, 1);
    } else if (period === 'week') {
      startDate = subDays(now, 6); // Last 7 days including today
    } else if (period === 'two_weeks') {
      startDate = subDays(now, 13); // Last 14 days including today
    } else if (period === 'month') {
      startDate = subDays(now, 29); // Last 30 days including today
    } else if (period === 'custom') {
      startDate = parseISO(customDate);
      endDate = parseISO(customDate);
    } else {
      startDate = subDays(now, 6);
    }

    // Generate all dates in the range
    // We use startOfDay to avoid time issues
    const allDates = eachDayOfInterval({ 
      start: new Date(startDate.setHours(0,0,0,0)), 
      end: new Date(endDate.setHours(0,0,0,0)) 
    });

    return allDates.map(date => {
      // Use local date string for lookup to match user's calendar day
      // This fixes issues where local "Today" (e.g. 27th) becomes "Yesterday" (26th) in UTC
      // when using toISOString() on a local midnight date.
      const dateStr = format(date, 'yyyy-MM-dd');
      
      // Try to find record by local date string first
      let record = history.find(h => h.date === dateStr);

      // Fallback: If it's "Today", try to find the record by the app's internal "today" key (UTC)
      // This handles cases where AppContext uses UTC date which might differ from Local Date
      if (!record && isSameDay(date, new Date())) {
         const utcTodayStr = new Date().toISOString().split('T')[0];
         record = history.find(h => h.date === utcTodayStr);
      }

      if (record) {
        // Calculate daily prayer count
        const prayers = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
        const prayerCount = prayers.reduce((acc, p) => acc + (record.dailyPrayers[p]?.fard ? 1 : 0), 0);
        
        return {
          ...record,
          prayerCount,
          displayDate: format(date, 'd MMM', { locale: ar }),
        };
      } else {
        return {
          date: dateStr,
          dailyPrayers: {
            fajr: { fard: false, sunnah: false },
            dhuhr: { fard: false, sunnah: false },
            asr: { fard: false, sunnah: false },
            maghrib: { fard: false, sunnah: false },
            isha: { fard: false, sunnah: false },
            taraweeh: false,
            fasting: false
          },
          quranPagesReadToday: 0,
          tasksCompleted: 0,
          points: 0,
          prayerCount: 0,
          displayDate: format(date, 'd MMM', { locale: ar }),
        };
      }
    });
  }, [history, period, customDate]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-stone-800 p-3 rounded-lg shadow-lg border border-stone-100 dark:border-stone-700 text-xs">
          <p className="font-bold mb-1 text-stone-700 dark:text-stone-200">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const periods: { id: Period; label: string }[] = [
    { id: 'today', label: 'اليوم' },
    { id: 'yesterday', label: 'أمس' },
    { id: 'week', label: 'آخر 7 أيام' },
    { id: 'two_weeks', label: 'آخر 14 يوم' },
    { id: 'month', label: 'آخر 30 يوم' },
    { id: 'custom', label: 'تخصيص يوم' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Global Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-100 dark:border-stone-800 flex flex-col items-center justify-center text-center shadow-sm">
          <div className="text-2xl font-bold text-teal-600 dark:text-teal-400 mb-1">
            {state.prayerStreak || 0}
          </div>
          <div className="text-xs text-stone-500 font-medium">أيام متتالية (صلوات)</div>
        </div>
        <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-100 dark:border-stone-800 flex flex-col items-center justify-center text-center shadow-sm">
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 mb-1">
            {state.completedKhatmahs || 0}
          </div>
          <div className="text-xs text-stone-500 font-medium">ختمات مكتملة</div>
        </div>
      </div>

      {/* Period Selector */}
      <div className="flex flex-col gap-4">
        <div className="flex justify-center w-full">
          <div className="flex overflow-x-auto pb-2 gap-2 no-scrollbar px-1 max-w-full" dir="rtl">
            {periods.map((p) => (
              <button
                key={p.id}
                onClick={() => setPeriod(p.id)}
                className={clsx(
                  "px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap flex-shrink-0 border",
                  period === p.id 
                    ? "bg-teal-600 text-white border-teal-600 shadow-md" 
                    : "bg-white dark:bg-stone-800 text-stone-500 dark:text-stone-400 border-stone-200 dark:border-stone-700 hover:border-teal-300"
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {period === 'custom' && (
          <div className="flex justify-center animate-in fade-in slide-in-from-top-2">
            <div className="bg-white dark:bg-stone-800 p-2 rounded-xl border border-stone-200 dark:border-stone-700 flex items-center gap-2">
              <span className="text-sm text-stone-500 px-2">اختر التاريخ:</span>
              <input 
                type="date" 
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="bg-stone-50 dark:bg-stone-900 border-none rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {filteredData.length === 0 ? (
        <div className="text-center p-12 bg-stone-50 dark:bg-stone-900 rounded-3xl border border-dashed border-stone-200 dark:border-stone-800">
          <p className="text-stone-500 font-medium">لا توجد بيانات لهذا التاريخ</p>
          <p className="text-xs text-stone-400 mt-2">حاول اختيار تاريخ آخر أو استمر في استخدام التطبيق</p>
        </div>
      ) : (
        <>
          {/* Summary Cards for Single Day View */}
          {(period === 'today' || period === 'yesterday' || period === 'custom') && filteredData.length === 1 && (
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-teal-50 dark:bg-teal-900/20 p-4 rounded-2xl border border-teal-100 dark:border-teal-800 flex flex-col items-center justify-center text-center">
                <div className="text-2xl font-bold text-teal-700 dark:text-teal-400 mb-1">
                  {filteredData[0].prayerCount}/5
                </div>
                <div className="text-xs text-teal-600 dark:text-teal-500 font-medium">الصلوات</div>
              </div>
              <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-2xl border border-amber-100 dark:border-amber-800 flex flex-col items-center justify-center text-center">
                <div className="text-2xl font-bold text-amber-700 dark:text-amber-400 mb-1">
                  {filteredData[0].quranPagesReadToday}
                </div>
                <div className="text-xs text-amber-600 dark:text-amber-500 font-medium">صفحات قرآن</div>
              </div>
              <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-800 flex flex-col items-center justify-center text-center">
                <div className="text-2xl font-bold text-indigo-700 dark:text-indigo-400 mb-1">
                  {filteredData[0].tasksCompleted}
                </div>
                <div className="text-xs text-indigo-600 dark:text-indigo-500 font-medium">مهام منجزة</div>
              </div>
            </div>
          )}

          {/* Prayers Chart */}
          <section className="bg-white dark:bg-stone-900 p-6 rounded-3xl border border-stone-100 dark:border-stone-800 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-teal-50 dark:bg-teal-900/20 rounded-full text-teal-600 dark:text-teal-400">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-stone-800 dark:text-stone-200">الصلوات</h3>
            </div>
            <div className="h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={filteredData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" opacity={0.5} />
                  <XAxis 
                    dataKey="displayDate" 
                    tick={{ fontSize: 10, fill: '#78716c' }} 
                    axisLine={false}
                    tickLine={false}
                    minTickGap={30}
                  />
                  <YAxis 
                    hide 
                    domain={[0, 5]} 
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
                  <Bar 
                    dataKey="prayerCount" 
                    name="الصلوات المكتملة" 
                    fill="#0d9488" 
                    radius={[4, 4, 0, 0]} 
                    barSize={filteredData.length === 1 ? 60 : 20}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Quran Chart */}
          <section className="bg-white dark:bg-stone-900 p-6 rounded-3xl border border-stone-100 dark:border-stone-800 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-amber-50 dark:bg-amber-900/20 rounded-full text-amber-600 dark:text-amber-400">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-stone-800 dark:text-stone-200">القرآن الكريم</h3>
            </div>
            <div className="h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={filteredData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" opacity={0.5} />
                  <XAxis 
                    dataKey="displayDate" 
                    tick={{ fontSize: 10, fill: '#78716c' }} 
                    axisLine={false}
                    tickLine={false}
                    minTickGap={30}
                  />
                  <YAxis hide />
                  <Tooltip content={<CustomTooltip />} />
                  <Line 
                    type="monotone" 
                    dataKey="quranPagesReadToday" 
                    name="الصفحات المقروءة" 
                    stroke="#d97706" 
                    strokeWidth={3}
                    dot={{ fill: '#d97706', strokeWidth: 2, r: 4, stroke: '#fff' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Tasks Chart */}
          <section className="bg-white dark:bg-stone-900 p-6 rounded-3xl border border-stone-100 dark:border-stone-800 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-full text-indigo-600 dark:text-indigo-400">
                <CheckSquare className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-stone-800 dark:text-stone-200">المهام المنجزة</h3>
            </div>
            <div className="h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={filteredData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" opacity={0.5} />
                  <XAxis 
                    dataKey="displayDate" 
                    tick={{ fontSize: 10, fill: '#78716c' }} 
                    axisLine={false}
                    tickLine={false}
                    minTickGap={30}
                  />
                  <YAxis hide />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
                  <Bar 
                    dataKey="tasksCompleted" 
                    name="المهام" 
                    fill="#4f46e5" 
                    radius={[4, 4, 0, 0]} 
                    barSize={filteredData.length === 1 ? 60 : 20}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Fasting Summary - Only show for ranges > 1 day */}
          {filteredData.length > 1 && (
            <section className="bg-white dark:bg-stone-900 p-6 rounded-3xl border border-stone-100 dark:border-stone-800 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-50 dark:bg-purple-900/20 rounded-full text-purple-600 dark:text-purple-400">
                  <Moon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg text-stone-800 dark:text-stone-200">أيام الصيام</h3>
              </div>
              
              <div className="grid grid-cols-7 gap-2">
                {filteredData.slice(-14).map((day, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <div 
                      className={clsx(
                        "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all",
                        day.dailyPrayers.fasting 
                          ? "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800" 
                          : "bg-stone-50 dark:bg-stone-800 text-stone-300 dark:text-stone-600"
                      )}
                    >
                      {day.dailyPrayers.fasting ? <Moon className="w-4 h-4" /> : '-'}
                    </div>
                    <span className="text-[10px] text-stone-400">{day.displayDate.split(' ')[0]}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

    </div>
  );
};
