import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppContext, DailyPrayers } from '../context/AppContext';
import { Bell, X, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Reminder {
  id: string;
  title: string;
  message: string;
  actionText: string;
  onClick: () => void;
}

export const SmartReminders: React.FC = () => {
  const { state } = useAppContext();
  const navigate = useNavigate();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [dismissed, setDismissed] = useState<string[]>([]);

  useEffect(() => {
    if (!state.history || !state.prayerTimes) return;

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const getMinutes = (timeStr: string) => {
      if (!timeStr) return 0;
      const [h, m] = timeStr.split(':').map(Number);
      return h * 60 + m;
    };

    const fajrMinutes = getMinutes(state.prayerTimes.Fajr);
    const sunriseMinutes = getMinutes(state.prayerTimes.Sunrise);
    const dhuhrMinutes = getMinutes(state.prayerTimes.Dhuhr);
    const asrMinutes = getMinutes(state.prayerTimes.Asr);
    const maghribMinutes = getMinutes(state.prayerTimes.Maghrib);
    const ishaMinutes = getMinutes(state.prayerTimes.Isha);

    // Helper to check if a habit was done in the last N days
    const checkHabit = (condition: (record: any) => boolean, days: number = 3) => {
      const recentHistory = state.history.slice(-days);
      if (recentHistory.length < days) return false;
      return recentHistory.every(condition);
    };

    const newReminders: Reminder[] = [];

    // 0. Emotional Reminders & Weakness Analysis
    const prayersList = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
    const prayerNamesAr = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
    
    // Check for returning after a break
    if (state.history.length >= 2) {
      const lastRecord = state.history[state.history.length - 1];
      const allMissedYesterday = prayersList.every(p => !lastRecord.dailyPrayers[p]?.fard);
      const prayedToday = prayersList.some(p => state.dailyPrayers[p]?.fard);
      
      if (allMissedYesterday && !prayedToday && currentMinutes > fajrMinutes) {
        newReminders.push({
          id: 'welcome_back',
          title: 'رسالة خاصة 💌',
          message: 'اشتقنا لسماع تكبيرتك.. الله يفرح بتوبتك الآن، قم وصلِ.',
          actionText: 'سأصلي الآن',
          onClick: () => navigate('/')
        });
      }
    }

    // Check for prayer about to end (within 30 mins of next prayer)
    const prayerTimesList = [
      { id: 'fajr', time: fajrMinutes },
      { id: 'dhuhr', time: dhuhrMinutes },
      { id: 'asr', time: asrMinutes },
      { id: 'maghrib', time: maghribMinutes },
      { id: 'isha', time: ishaMinutes },
      { id: 'next_fajr', time: fajrMinutes + 24 * 60 }
    ];

    for (let i = 0; i < prayerTimesList.length - 1; i++) {
      const currentPrayer = prayerTimesList[i];
      const nextPrayer = prayerTimesList[i + 1];
      
      if (currentMinutes >= currentPrayer.time && currentMinutes < nextPrayer.time) {
        const timeUntilNext = nextPrayer.time - currentMinutes;
        const isCompleted = state.dailyPrayers[currentPrayer.id as keyof DailyPrayers]?.fard;
        
        if (!isCompleted && timeUntilNext <= 30 && timeUntilNext > 0) {
          newReminders.push({
            id: `ending_soon_${currentPrayer.id}`,
            title: 'الوقت يمر ⏳',
            message: `لم يبق الكثير على خروج وقت صلاة ${prayerNamesAr[currentPrayer.id as keyof typeof prayerNamesAr]}، الله ينتظرك، لا تحرم نفسك من هذه الدقائق.`,
            actionText: 'سأصلي فوراً',
            onClick: () => navigate('/')
          });
        }
        break;
      }
    }

    // Morning message
    if (currentMinutes >= fajrMinutes && currentMinutes < dhuhrMinutes && !state.dailyPrayers.dhuhr?.fard) {
      newReminders.push({
        id: 'morning_covenant',
        title: 'عهد الصباح 🌅',
        message: 'ما رأيك أن نعاهد الله اليوم ألا نترك صلاة الظهر مهما كانت مشاغلنا؟',
        actionText: 'عاهدت الله',
        onClick: () => handleDismiss('morning_covenant', { stopPropagation: () => {} } as any)
      });
    }

    // Weakness Analysis (e.g., frequently missing Asr)
    if (state.history.length >= 5) {
      const recentHistory = state.history.slice(-5);
      const suggestions: Record<string, string[]> = {
        fajr: ['هل ترغب في تفعيل منبه مزعج لصلاة الفجر؟', 'هل ترغب في تذكير قبل الفجر بـ 15 دقيقة؟'],
        dhuhr: ['هل ترغب في تذكير في وقت استراحة الغداء؟', 'هل ترغب في تذكير قبل خروج وقت الظهر بـ 15 دقيقة؟'],
        asr: ['هل ترغب في تذكير في وقت استراحة العمل؟', 'هل ترغب في تذكير قبل خروج وقت العصر بـ 15 دقيقة؟'],
        maghrib: ['هل ترغب في تذكير عند غروب الشمس؟', 'هل ترغب في تذكير قبل خروج وقت المغرب بـ 15 دقيقة؟'],
        isha: ['هل ترغب في تذكير قبل النوم؟', 'هل ترغب في تذكير قبل خروج وقت العشاء بـ 15 دقيقة؟']
      };

      prayersList.forEach(prayer => {
        const missedCount = recentHistory.filter(r => !r.dailyPrayers[prayer]?.fard).length;
        if (missedCount >= 3 && !state.dailyPrayers[prayer]?.fard && currentMinutes < getMinutes(state.prayerTimes[prayer.charAt(0).toUpperCase() + prayer.slice(1)])) {
          const prayerSuggestions = suggestions[prayer] || ['هل ترغب في تذكير مخصص؟'];
          const suggestion = prayerSuggestions[Math.floor(Math.random() * prayerSuggestions.length)];
          
          newReminders.push({
            id: `weakness_${prayer}`,
            title: 'مساعدك الشخصي 🔍',
            message: `لاحظت أن صلاة ${prayerNamesAr[prayer]} تفوتك غالباً مؤخراً.. ${suggestion}`,
            actionText: 'نعم، سأنتبه لها',
            onClick: () => handleDismiss(`weakness_${prayer}`, { stopPropagation: () => {} } as any)
          });
        }
      });
    }

    // 1. Witr Reminder
    // Habit: Done Witr for the last 3 days
    // Condition: It's after Isha and before Fajr, and Witr is not done today
    const isWitrHabit = checkHabit(r => r.dailyPrayers?.witr?.completed);
    const isAfterIsha = currentMinutes >= ishaMinutes;
    const isBeforeFajr = currentMinutes < fajrMinutes;
    if (isWitrHabit && !state.dailyPrayers.witr?.completed && (isAfterIsha || isBeforeFajr)) {
      newReminders.push({
        id: 'witr',
        title: 'لا تفوت الوتر',
        message: 'لقد حافظت على صلاة الوتر لعدة أيام متتالية، لا تحرم نفسك أجرها الليلة.',
        actionText: 'تمت الصلاة',
        onClick: () => {
          // We can navigate to home or just let them do it there
          navigate('/');
        }
      });
    }

    // 2. Duha Reminder
    // Habit: Done Duha for the last 3 days
    // Condition: It's after Sunrise and before Dhuhr, and Duha is not done today
    const isDuhaHabit = checkHabit(r => (r.dailyPrayers?.duha || 0) > 0);
    const isAfterSunrise = currentMinutes >= sunriseMinutes;
    const isBeforeDhuhr = currentMinutes < dhuhrMinutes;
    if (isDuhaHabit && (state.dailyPrayers.duha || 0) === 0 && isAfterSunrise && isBeforeDhuhr) {
      newReminders.push({
        id: 'duha',
        title: 'صلاة الضحى',
        message: 'حان وقت صلاة الضحى، حافظ على روتينك اليومي.',
        actionText: 'سجل صلاتك',
        onClick: () => navigate('/')
      });
    }

    // 3. Morning Adhkar Reminder
    // Habit: Done Morning Adhkar for the last 3 days
    // Condition: It's after Fajr and before Dhuhr, and not done today
    const isMorningAdhkarHabit = checkHabit(r => r.morningAdhkarCompleted);
    const isAfterFajr = currentMinutes >= fajrMinutes;
    if (isMorningAdhkarHabit && !state.morningAdhkarCompleted && isAfterFajr && isBeforeDhuhr) {
      newReminders.push({
        id: 'morning_adhkar',
        title: 'أذكار الصباح',
        message: 'لا تنسَ أذكار الصباح لتحصين يومك كما اعتدت.',
        actionText: 'اقرأ الأذكار',
        onClick: () => navigate('/adhkar')
      });
    }

    // 4. Evening Adhkar Reminder
    // Habit: Done Evening Adhkar for the last 3 days
    // Condition: It's after Asr and before Maghrib (or Isha), and not done today
    const isEveningAdhkarHabit = checkHabit(r => r.eveningAdhkarCompleted);
    const isAfterAsr = currentMinutes >= asrMinutes;
    if (isEveningAdhkarHabit && !state.eveningAdhkarCompleted && isAfterAsr && currentMinutes < ishaMinutes) {
      newReminders.push({
        id: 'evening_adhkar',
        title: 'أذكار المساء',
        message: 'اقترب المساء، حافظ على وردك من أذكار المساء.',
        actionText: 'اقرأ الأذكار',
        onClick: () => navigate('/adhkar')
      });
    }

    // 5. Post-Prayer Adhkar Reminders
    const prayers = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
    const prayerNames = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
    
    prayers.forEach(prayer => {
      const isAdhkarHabit = checkHabit(r => r.dailyPrayers?.[prayer]?.adhkar);
      const isPrayerDone = state.dailyPrayers[prayer]?.fard;
      const isAdhkarDone = state.dailyPrayers[prayer]?.adhkar;
      
      if (isAdhkarHabit && isPrayerDone && !isAdhkarDone) {
        newReminders.push({
          id: `adhkar_${prayer}`,
          title: `أذكار ما بعد صلاة ${prayerNames[prayer]}`,
          message: 'لقد صليت الفرض، لا تنسَ الأذكار التي اعتدت عليها.',
          actionText: 'اقرأ الأذكار',
          onClick: () => navigate(`/post-prayer/${prayer}`)
        });
      }
    });

    // Filter out dismissed reminders
    const activeReminders = newReminders.filter(r => !dismissed.includes(r.id));
    setReminders(activeReminders);

  }, [state.history, state.prayerTimes, state.dailyPrayers, state.morningAdhkarCompleted, state.eveningAdhkarCompleted, dismissed, navigate]);

  const handleDismiss = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDismissed(prev => [...prev, id]);
  };

  if (reminders.length === 0) return null;

  const reminder = reminders[0]; // Show one reminder at a time to avoid clutter

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
        className="mb-6 bg-gradient-to-r from-teal-500 to-emerald-600 rounded-3xl p-4 shadow-lg text-white relative overflow-hidden"
      >
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full blur-xl -ml-8 -mb-8 pointer-events-none"></div>

        <div className="relative z-10 flex items-start gap-4">
          <div className="bg-white/20 p-2.5 rounded-2xl backdrop-blur-sm shrink-0">
            <Bell className="w-6 h-6 text-white" />
          </div>
          
          <div className="flex-1 pt-1">
            <div className="flex justify-between items-start">
              <h3 className="font-bold text-lg leading-tight">{reminder.title}</h3>
              <button 
                onClick={(e) => handleDismiss(reminder.id, e)}
                className="p-1 hover:bg-white/20 rounded-full transition-colors -mr-2 -mt-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-teal-50 text-sm mt-1 mb-3 leading-relaxed">
              {reminder.message}
            </p>
            
            <button 
              onClick={reminder.onClick}
              className="flex items-center gap-1.5 text-sm font-bold bg-white text-teal-600 px-4 py-2 rounded-xl shadow-sm hover:bg-teal-50 transition-colors active:scale-95"
            >
              {reminder.actionText}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
