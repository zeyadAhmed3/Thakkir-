import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Circle, Plus, Minus, Moon, Sun, Sunrise, Sunset, X, Trash2, Compass, BookOpen, Quote, ChevronLeft, ChevronRight, Volume2, VolumeX, Home as HomeIcon, Trophy, CalendarDays, Users, Bell, HeartHandshake, ShieldAlert, Leaf, Sprout, TreeDeciduous } from 'lucide-react';
import clsx from 'clsx';
import axios from 'axios';
import { HadithService } from '../services/HadithService';
import { TimePicker } from '../components/TimePicker';
import { DateRangePicker } from '../components/DateRangePicker';
import { SmartReminders } from '../components/SmartReminders';
import moment from 'moment-hijri';

const MosqueIcon = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M12 2.5c2.5 0 4.5 2 4.5 4.5V10H19v11H5V10h2.5V7c0-2.5 2-4.5 4.5-4.5z" />
    <path d="M12 1.5v1" />
    <path d="M10 21v-4a2 2 0 1 1 4 0v4" />
  </svg>
);

const TaraweehIcon = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    {/* Base Building */}
    <path d="M2 12h20v10H2z" />
    
    {/* Main Dome */}
    <path d="M6 12a6 6 0 0 1 12 0" />
    
    {/* Center Crescent */}
    <path d="M12 6v-2" />
    <path d="M12 3a1 1 0 0 0-1 1 1 1 0 0 1 1-1z" />
    
    {/* Left Minaret */}
    <path d="M3 12V6h2v6" />
    <path d="M4 6V4" />
    <path d="M4 3a.5.5 0 0 0-.5.5.5.5 0 0 1 .5-.5z" />
    
    {/* Right Minaret */}
    <path d="M19 12V6h2v6" />
    <path d="M20 6V4" />
    <path d="M20 3a.5.5 0 0 0-.5.5.5.5 0 0 1 .5-.5z" />
    
    {/* Windows Row */}
    <rect x="4" y="14" width="2" height="2" />
    <rect x="8" y="14" width="2" height="2" />
    <rect x="14" y="14" width="2" height="2" />
    <rect x="18" y="14" width="2" height="2" />
    
    {/* Main Door */}
    <path d="M10 22v-3a2 2 0 0 1 4 0v3" />
  </svg>
);

const FastingIcon = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    {/* Outer ban circle */}
    <circle cx="12" cy="12" r="10" />
    
    {/* Plate */}
    <circle cx="12" cy="12" r="3" />
    
    {/* Spoon */}
    <ellipse cx="6" cy="8.5" rx="1.5" ry="2" />
    <line x1="6" y1="10.5" x2="6" y2="16" />
    
    {/* Fork */}
    <path d="M16.5 8v2a1.5 1.5 0 0 0 3 0V8" />
    <line x1="18" y1="8" x2="18" y2="16" />
    
    {/* Diagonal slash */}
    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
  </svg>
);

const prayers = [
  { id: 'fajr', name: 'الفجر', fard: 2, sunnahBefore: 2, sunnahAfter: 0, icon: Sunrise },
  { id: 'dhuhr', name: 'الظهر', fard: 4, sunnahBefore: 4, sunnahAfter: 2, icon: Sun },
  { id: 'asr', name: 'العصر', fard: 4, sunnahBefore: 4, sunnahAfter: 0, icon: Sun },
  { id: 'maghrib', name: 'المغرب', fard: 3, sunnahBefore: 0, sunnahAfter: 2, icon: Sunset },
  { id: 'isha', name: 'العشاء', fard: 4, sunnahBefore: 0, sunnahAfter: 2, icon: Moon },
] as const;

const format12Hour = (time24: string) => {
  if (!time24 || time24 === '--:--') return '--:--';
  const [hourStr, minute] = time24.split(':');
  const hour = parseInt(hourStr, 10);
  const ampm = hour >= 12 ? 'م' : 'ص';
  const h12 = hour % 12 || 12;
  return `${h12}:${minute} ${ampm}`;
};

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { state, updatePrayers, updateExtraPrayer, addPoints, addTask, deleteTask, updateTaskProgress, updateUserLocation, updateMuteStatus, toggleTheme, toggleStrugglingMode, resolveStreakGrace } = useAppContext();
  const [nextPrayer, setNextPrayer] = useState<{ id: string, name: string, time: string, timeRemaining: string } | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [newTask, setNewTask] = useState({ 
    title: '', 
    target: 1, 
    startDate: new Date().toISOString().split('T')[0], 
    endDate: new Date().toISOString().split('T')[0],
  });
  const [hadithOfTheDay, setHadithOfTheDay] = useState<any>(null);
  const [showHadithModal, setShowHadithModal] = useState(false);
  const [showFastingModal, setShowFastingModal] = useState(false);
  const [showProhibitedModal, setShowProhibitedModal] = useState(false);
  const [fastingEvent, setFastingEvent] = useState<{ name: string, daysLeft: number, hoursLeft: number, targetDate: string } | null>(null);
  const [prohibitedEventWarning, setProhibitedEventWarning] = useState<{ name: string } | null>(null);

  // Audio ref for Adhan - kept for manual playback if needed, but auto-play is handled globally
  const adhanAudioRef = React.useRef<HTMLAudioElement | null>(null);
  const isPlayingAdhanRef = React.useRef(false);
  const lastPlayedTimeRef = React.useRef<string | null>(null);
  const achievementsScrollRef = React.useRef<HTMLDivElement>(null);
  const [audioBlocked, setAudioBlocked] = useState(false);

  const [quranParts, setQuranParts] = useState(0);

  // Check for upcoming fasting days
  useEffect(() => {
    const checkUpcomingFasting = () => {
      const today = moment();
      const currentHijriMonth = today.iMonth(); // 0-indexed
      const currentHijriDay = today.iDate();
      const currentYear = today.iYear();

      // Recommended Events
      const events = [
        { name: 'يوم عرفة', month: 11, day: 9 },
        { name: 'تاسوعاء وعاشوراء', month: 0, day: 9 }, // Starts 9th
        { name: 'الست من شوال', month: 9, day: 2 } // Starts 2nd
      ];

      for (const event of events) {
        let targetYear = currentYear;
        // If event passed this year, look at next year
        if (event.month < currentHijriMonth || (event.month === currentHijriMonth && event.day < currentHijriDay)) {
          targetYear++;
        }
        
        const targetDate = moment(`${targetYear}/${event.month + 1}/${event.day}`, 'iYYYY/iM/iD');
        const diffDays = targetDate.diff(today, 'days');
        
        // If within 3 days
        if (diffDays >= 0 && diffDays <= 3) {
          const now = new Date();
          // Find next Fajr time for the target date
          const targetDateGregorian = targetDate.toDate();
          targetDateGregorian.setHours(4, 0, 0, 0); 
          
          const hoursLeft = Math.max(0, Math.floor((targetDateGregorian.getTime() - now.getTime()) / (1000 * 60 * 60)));
          
          setFastingEvent({
            name: event.name,
            daysLeft: diffDays,
            hoursLeft: hoursLeft,
            targetDate: targetDate.format('iYYYY/iM/iD')
          });
          setShowFastingModal(true);
          break; 
        }
      }

      // Prohibited Days Warning (24h before)
      const prohibitedEvents = [
        { name: 'عيد الفطر', month: 9, day: 1 },
        { name: 'عيد الأضحى', month: 11, day: 10 },
        { name: 'أيام التشريق', month: 11, day: 11 } // Warn before first day of Tashreeq
      ];

      for (const event of prohibitedEvents) {
        let targetYear = currentYear;
        if (event.month < currentHijriMonth || (event.month === currentHijriMonth && event.day < currentHijriDay)) {
          targetYear++;
        }
        const targetDate = moment(`${targetYear}/${event.month + 1}/${event.day}`, 'iYYYY/iM/iD');
        const diffDays = targetDate.diff(today, 'days');

        if (diffDays === 1) {
           // Show warning for tomorrow
           setProhibitedEventWarning({ name: event.name });
           setShowProhibitedModal(true);
           break;
        }
      }
    };

    checkUpcomingFasting();
  }, []);

  const PRAYER_POINTS = {
    fajr: { home: 4, masjid: 216, sunnah: 10 },
    dhuhr: { home: 4, masjid: 108, sunnah: 12 },
    asr: { home: 4, masjid: 216, sunnah: 10 },
    maghrib: { home: 4, masjid: 81, sunnah: 8 },
    isha: { home: 4, masjid: 216, sunnah: 10 },
  };

  // Check for prohibited fasting days
  const isProhibitedFastingDay = () => {
    const today = moment();
    const month = today.iMonth(); // 0-indexed
    const day = today.iDate();

    // Eid al-Fitr (1 Shawwal)
    if (month === 9 && day === 1) return 'عيد الفطر';
    
    // Eid al-Adha (10 Dhul-Hijjah)
    if (month === 11 && day === 10) return 'عيد الأضحى';
    
    // Tashreeq (11, 12, 13 Dhul-Hijjah)
    if (month === 11 && (day >= 11 && day <= 13)) return 'أيام التشريق';

    return null;
  };

  const prohibitedDay = isProhibitedFastingDay();
  const isRamadan = moment().iMonth() === 8; // Ramadan is 9th month (index 8)

  const scrollAchievements = (direction: 'left' | 'right') => {
    if (achievementsScrollRef.current) {
      const scrollAmount = 200;
      achievementsScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const playAdhan = () => {
    if (!adhanAudioRef.current) {
      adhanAudioRef.current = new Audio('https://www.islamcan.com/audio/adhan/azan2.mp3');
    }
    
    if (adhanAudioRef.current) {
      adhanAudioRef.current.currentTime = 0;
      isPlayingAdhanRef.current = true;
      const playPromise = adhanAudioRef.current.play();
      
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            console.log('Adhan playing');
            setAudioBlocked(false);
            // Stop after 14 seconds to play "Allahu Akbar, Allahu Akbar" fully
            setTimeout(() => {
              if (adhanAudioRef.current) {
                adhanAudioRef.current.pause();
                adhanAudioRef.current.currentTime = 0;
              }
              isPlayingAdhanRef.current = false;
            }, 14000);
          })
          .catch(error => {
            isPlayingAdhanRef.current = false;
            if (error.name === 'NotAllowedError') {
              console.log('Autoplay prevented. User interaction required.');
              setAudioBlocked(true);
            } else {
              console.error('Adhan playback failed:', error);
            }
          });
      }
    }
  };

  useEffect(() => {
    if (!state.prayerTimes) return;

    const calculateNextPrayer = () => {
      const now = new Date();
      const currentHours = now.getHours();
      const currentMinutes = now.getMinutes();
      const currentSeconds = now.getSeconds();
      const currentTimeInMinutes = currentHours * 60 + currentMinutes;

      const prayerSchedule = [
        { id: 'fajr', name: 'الفجر', time: state.prayerTimes.Fajr },
        { id: 'dhuhr', name: 'الظهر', time: state.prayerTimes.Dhuhr },
        { id: 'asr', name: 'العصر', time: state.prayerTimes.Asr },
        { id: 'maghrib', name: 'المغرب', time: state.prayerTimes.Maghrib },
        { id: 'isha', name: 'العشاء', time: state.prayerTimes.Isha }
      ];

      let next = null;
      let minDiff = Infinity;

      for (const prayer of prayerSchedule) {
        if (!prayer.time) continue;
        const [hours, minutes] = prayer.time.split(':').map(Number);
        const prayerTimeInMinutes = hours * 60 + minutes;
        
        let diff = prayerTimeInMinutes - currentTimeInMinutes;
        
        // If the prayer is tomorrow
        if (diff < 0) {
          diff += 24 * 60;
        }

        // We want the prayer with the smallest positive difference
        if (diff > 0 && diff < minDiff) {
          minDiff = diff;
          next = prayer;
        }
      }

      // If no next prayer found today, it means the next prayer is Fajr tomorrow
      if (!next) {
        next = prayerSchedule[0];
        const [hours, minutes] = next.time.split(':').map(Number);
        const prayerTimeInMinutes = hours * 60 + minutes;
        minDiff = (24 * 60 - currentTimeInMinutes) + prayerTimeInMinutes;
      }

      if (next) {
        const hoursRemaining = Math.floor(minDiff / 60);
        const minutesRemaining = minDiff % 60;
        const secondsRemaining = 59 - currentSeconds; // Approximate seconds
        
        let timeRemainingStr = '';
        if (hoursRemaining > 0) {
          timeRemainingStr += `${hoursRemaining}س `;
        }
        timeRemainingStr += `${minutesRemaining}د`;
        
        // Only show seconds if less than an hour remaining
        if (hoursRemaining === 0) {
           timeRemainingStr += ` ${secondsRemaining}ث`;
        }

        setNextPrayer({
          ...next,
          timeRemaining: timeRemainingStr
        });
      }
    };

    calculateNextPrayer();
    const interval = setInterval(calculateNextPrayer, 1000); // Update every second

    return () => clearInterval(interval);
  }, [state.prayerTimes]);

  useEffect(() => {
    const fetchHadith = async () => {
      const hadith = await HadithService.getHadithOfTheDay();
      if (hadith) setHadithOfTheDay(hadith);
    };
    fetchHadith();
  }, []);

  const getHadithPreview = (text: string) => {
    if (!text) return '';

    // Markers for "The Prophet Said"
    const sayingMarkers = [
      'قَالَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ',
      'قَالَ النَّبِيُّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ',
      'يَقُولُ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ',
      'عَنِ النَّبِيِّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ قَالَ',
      'أَنَّ رَسُولَ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ قَالَ',
      'قَالَ إِنَّ رَسُولَ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ'
    ];

    for (const marker of sayingMarkers) {
      if (text.includes(marker)) {
        return text.split(marker)[1].replace(/^\s*(:|قَالَ)\s*/, '').trim();
      }
    }

    // Fallback: Split by PBUH if present
    const pbuh = 'صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ';
    if (text.includes(pbuh)) {
       const parts = text.split(pbuh);
       // Take the part after the first occurrence
       let content = parts.slice(1).join(pbuh);
       // Clean up leading "said"
       content = content.replace(/^\s*(:|قَالَ|يَقُولُ)\s*/, '');
       return content.trim();
    }

    return text;
  };

  useEffect(() => {
    if (!state.userLocation && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          updateUserLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
            manual: false
          });
        },
        (error) => console.error('Error getting location', error)
      );
    }
  }, [state.userLocation]);



  const isPrayerAvailable = (prayerId: string) => {
    if (!state.prayerTimes) return true;
    
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    
    const getMinutes = (timeStr: string) => {
      const [h, m] = timeStr.split(':').map(Number);
      return h * 60 + m;
    };
    
    const fajrMinutes = getMinutes(state.prayerTimes.Fajr);
    
    // If before Fajr, all prayers from yesterday are available
    if (currentMinutes < fajrMinutes) {
      return true;
    }
    
    let prayerKey = '';
    if (prayerId === 'dhuhr') prayerKey = 'Dhuhr';
    else if (prayerId === 'asr') prayerKey = 'Asr';
    else if (prayerId === 'maghrib') prayerKey = 'Maghrib';
    else if (prayerId === 'isha' || prayerId === 'witr' || prayerId === 'qiyam' || prayerId === 'taraweeh') prayerKey = 'Isha';
    else if (prayerId === 'duha') prayerKey = 'Sunrise';
    else prayerKey = 'Fajr';
    
    const prayerMinutes = getMinutes((state.prayerTimes as any)[prayerKey]);
    
    return currentMinutes >= prayerMinutes;
  };

  const handleToggle = (prayerId: keyof typeof state.dailyPrayers, type: 'fard' | 'sunnahBefore' | 'sunnahAfter') => {
    const current = (state.dailyPrayers as any)[prayerId];
    const newValue = !current[type];
    
    let updatedPrayer = { ...current, [type]: newValue };
    
    // Set default location to home if fard is checked and location is not set
    if (type === 'fard' && newValue && !current.location) {
      updatedPrayer.location = 'home';
    }

    updatePrayers({ [prayerId]: updatedPrayer });

    const pointsConfig = (PRAYER_POINTS as any)[prayerId];
    if (pointsConfig) {
      if (type === 'fard') {
        const loc = updatedPrayer.location || 'home';
        const points = loc === 'masjid' ? pointsConfig.masjid : pointsConfig.home;
        addPoints(newValue ? points : -points);
      } else if (type === 'sunnahBefore' || type === 'sunnahAfter') {
        // Give half points for each sunnah part, or full if only one exists
        // Wait, let's just give pointsConfig.sunnah for each part, or split it.
        // Let's give pointsConfig.sunnah for each part to encourage them.
        addPoints(newValue ? pointsConfig.sunnah : -pointsConfig.sunnah);
      }
    }

    if (newValue && navigator.vibrate) navigator.vibrate(50);
  };

  const handleLocationUpdate = (prayerId: string, location: 'home' | 'masjid') => {
    const current = (state.dailyPrayers as any)[prayerId];
    if (current.fard && current.location !== location) {
      const pointsConfig = (PRAYER_POINTS as any)[prayerId];
      if (pointsConfig) {
        const oldPoints = current.location === 'masjid' ? pointsConfig.masjid : pointsConfig.home;
        const newPoints = location === 'masjid' ? pointsConfig.masjid : pointsConfig.home;
        addPoints(newPoints - oldPoints);
      }
    }
    updatePrayers({ [prayerId]: { ...current, location } });
    if (navigator.vibrate) navigator.vibrate(20);
  };

  const handleAddTask = () => {
    if (!newTask.title) return;
    addTask({
      title: newTask.title,
      target: newTask.target,
      startDate: newTask.startDate,
      endDate: newTask.endDate,
      notificationTime: newTask.notificationTime
    });
    setShowTaskModal(false);
    setNewTask({ 
      title: '', 
      target: 1, 
      startDate: new Date().toISOString().split('T')[0], 
      endDate: new Date().toISOString().split('T')[0],
      notificationTime: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })
    });
  };

  const getPlantState = () => {
    const health = state.prayerProfile?.plantHealth ?? 100;
    if (health >= 80) return { icon: TreeDeciduous, color: 'text-emerald-500' };
    if (health >= 40) return { icon: Sprout, color: 'text-teal-500' };
    if (health > 0) return { icon: Leaf, color: 'text-amber-500' };
    return { icon: Leaf, color: 'text-stone-400' };
  };

  const PlantIcon = getPlantState().icon;

  return (
    <div className="px-4 py-6 md:px-8 lg:px-12 space-y-6 md:space-y-8 pb-24 min-h-screen">
      <AnimatePresence>
        {state.streakGraceActive && state.streakGraceDetails && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/40 dark:to-orange-900/40 border border-amber-200 dark:border-amber-800/50 p-5 rounded-3xl shadow-lg mb-6"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 bg-amber-100 dark:bg-amber-900/50 rounded-2xl shrink-0">
                <ShieldAlert className="w-6 h-6 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-amber-900 dark:text-amber-100">طوق النجاة 🛟</h3>
                <p className="text-sm text-amber-800/80 dark:text-amber-200/80 mt-1 leading-relaxed">
                  فاتتك صلاة {prayers.find(p => p.id === state.streakGraceDetails?.prayerId)?.name} أمس، لكن باب التوبة مفتوح!
                  قم بقضائها الآن واقرأ صفحة من القرآن وسنحافظ على تقدمك ولن ينكسر العداد.
                </p>
                <div className="flex gap-3 mt-4">
                  <button 
                    onClick={() => resolveStreakGrace(true)}
                    className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-sm transition-colors shadow-md shadow-amber-500/20"
                  >
                    قضيتها والحمد لله
                  </button>
                  <button 
                    onClick={() => resolveStreakGrace(false)}
                    className="px-4 py-2.5 bg-white/50 dark:bg-stone-900/50 text-stone-600 dark:text-stone-400 rounded-xl font-bold text-sm transition-colors hover:bg-white dark:hover:bg-stone-900"
                  >
                    تجاهل
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {audioBlocked && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-amber-100 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 p-4 rounded-2xl flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <Volume2 className="w-5 h-5 text-amber-600" />
              <p className="text-xs font-bold text-amber-800 dark:text-amber-200">
                يرجى الضغط في أي مكان لتفعيل صوت الأذان التلقائي
              </p>
            </div>
            <button 
              onClick={() => {
                playAdhan();
                setAudioBlocked(false);
              }}
              className="px-4 py-2 bg-amber-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-amber-500/20"
            >
              تفعيل الآن
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="flex flex-col md:flex-row justify-between items-center gap-6 md:gap-4">
        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/journey')} className="p-3 bg-white dark:bg-stone-900 rounded-3xl border border-stone-100 dark:border-stone-800 shadow-sm hover:border-teal-500 transition-all group shrink-0">
              <PlantIcon className={clsx("w-8 h-8", getPlantState().color)} />
              <div className="text-xs font-bold text-stone-500 mt-1">{Math.round(state.prayerProfile?.plantHealth ?? 100)}%</div>
            </button>
            <div className="text-right">
              <h1 className="text-3xl md:text-4xl font-bold font-serif text-teal-800 dark:text-teal-300">ذَكِّرْ</h1>
              <p className="text-sm text-stone-500 dark:text-stone-400 mt-1 font-serif">وَاذْكُرْ رَبَّكَ إِذَا نَسِيتَ</p>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between md:justify-end gap-3 w-full md:w-auto bg-stone-50/50 dark:bg-stone-900/50 p-3 md:p-0 rounded-3xl md:bg-transparent">
          <div className="flex items-center gap-2">
            <button 
              onClick={toggleStrugglingMode}
              className={clsx(
                "p-2.5 rounded-full transition-colors",
                state.strugglingMode 
                  ? "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400" 
                  : "bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-400 shadow-sm hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600"
              )}
              title="وضع الستر والخلوة"
            >
              <HeartHandshake className="w-5 h-5" />
            </button>
            <button 
              onClick={toggleTheme}
              className="p-2.5 bg-white dark:bg-stone-800 rounded-full text-stone-600 dark:text-stone-400 shadow-sm hover:bg-teal-50 dark:hover:bg-teal-900/20 hover:text-teal-600 transition-colors"
            >
              {state.theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button 
              onClick={() => updateMuteStatus(!state.isMuted)}
              className="p-2.5 bg-white dark:bg-stone-800 rounded-full text-stone-600 dark:text-stone-400 shadow-sm hover:bg-teal-50 dark:hover:bg-teal-900/20 hover:text-teal-600 transition-colors"
            >
              {state.isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>
          <div className="text-right flex flex-col items-end px-2">
            <div className="text-2xl font-bold text-teal-600 dark:text-teal-400 leading-none">{state.points.toLocaleString()}</div>
            <div className="text-[10px] text-stone-500 uppercase tracking-widest mt-1 font-bold">
              {{ bronze: 'برونزي', silver: 'فضي', gold: 'ذهبي', diamond: 'ماسي' }[state.level]}
            </div>
          </div>
        </div>
      </header>

      <SmartReminders />

      {/* Hadith of the Day */}
      {hadithOfTheDay && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => setShowHadithModal(true)}
          className="bg-gradient-to-br from-teal-500 to-teal-700 p-6 rounded-3xl text-white shadow-lg relative overflow-hidden cursor-pointer group min-h-[160px] flex flex-col justify-center"
        >
          <Quote className="absolute top-4 left-4 w-12 h-12 text-teal-400/30 rotate-180" />
          
          <div className="relative z-10">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 shrink-0" />
              حديث اليوم
            </h2>
            <p className="text-sm md:text-base opacity-95 line-clamp-4 font-serif leading-relaxed text-justify" dir="rtl">
              {getHadithPreview(hadithOfTheDay.text)}
            </p>
            <div className="mt-4 text-xs opacity-80 font-bold flex items-center gap-2">
              <span className="w-4 h-px bg-white/30"></span>
              {hadithOfTheDay.source}
            </div>
          </div>
        </motion.div>
      )}

      {/* Hadith Library Link */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={() => navigate('/hadith')}
          className="w-full bg-white dark:bg-stone-900 p-5 rounded-3xl border border-stone-100 dark:border-stone-800 flex items-center justify-between shadow-sm hover:border-teal-500 transition-colors group text-right"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="p-3 bg-teal-50 dark:bg-teal-900/20 rounded-2xl group-hover:bg-teal-100 dark:group-hover:bg-teal-900/40 transition-colors shrink-0">
              <BookOpen className="w-6 h-6 text-teal-600 dark:text-teal-400" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-lg text-stone-800 dark:text-stone-200 truncate">الأحاديث النبوية</h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 truncate">تصفح كتب السنة النبوية المطهرة</p>
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-stone-50 dark:bg-stone-800 flex items-center justify-center group-hover:bg-teal-50 dark:group-hover:bg-teal-900/20 transition-colors shrink-0 mr-2">
            <ChevronLeft className="w-5 h-5 text-stone-400 group-hover:text-teal-600 transition-colors" />
          </div>
        </button>

        <button
          onClick={() => navigate('/calendar')}
          className="w-full bg-white dark:bg-stone-900 p-5 rounded-3xl border border-stone-100 dark:border-stone-800 flex items-center justify-between shadow-sm hover:border-teal-500 transition-colors group text-right"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="p-3 bg-teal-50 dark:bg-teal-900/20 rounded-2xl group-hover:bg-teal-100 dark:group-hover:bg-teal-900/40 transition-colors shrink-0">
              <CalendarDays className="w-6 h-6 text-teal-600 dark:text-teal-400" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-lg text-stone-800 dark:text-stone-200 truncate">التقويم الإسلامي</h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 truncate">عرض التاريخ الهجري والميلادي والمناسبات</p>
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-stone-50 dark:bg-stone-800 flex items-center justify-center group-hover:bg-teal-50 dark:group-hover:bg-teal-900/20 transition-colors shrink-0 mr-2">
            <ChevronLeft className="w-5 h-5 text-stone-400 group-hover:text-teal-600 transition-colors" />
          </div>
        </button>
      </section>

      <section className="space-y-4">
        <div className="flex justify-between items-end">
          <h2 className="text-xl font-bold font-serif text-stone-800 dark:text-stone-200">الصلوات اليومية</h2>
          {state.prayerProfile?.mode !== 'regular' && !state.strugglingMode && (
            <span className="text-xs font-bold text-teal-600 bg-teal-50 dark:bg-teal-900/30 px-3 py-1 rounded-full">
              رحلة الصعود (مستوى {state.prayerProfile?.journeyLevel || 1})
            </span>
          )}
        </div>

        {state.strugglingMode && (
          <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-800/30 mb-4">
            <p className="text-sm text-indigo-800 dark:text-indigo-200 leading-relaxed text-center font-serif">
              "قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا ۚ إِنَّهُ هُوَ الْغَفُورُ الرَّحِيمُ"
              <br/><br/>
              لا بأس إن تعثرت، المهم ألا تتوقف. ابدأ الآن ولو بركعتين، أو حتى بمجرد الوضوء. الله يفرح بتوبتك.
            </p>
          </div>
        )}

        <div className="space-y-3">
          {prayers
            .filter(prayer => {
              // In struggling mode, show all so they can pick any
              if (state.strugglingMode) return true;
              // If regular mode, show all
              if (state.prayerProfile?.mode === 'regular' || !state.prayerProfile?.targetPrayers) return true;
              // Otherwise, only show target prayers
              return state.prayerProfile.targetPrayers.includes(prayer.id);
            })
            .map((prayer) => {
            const status = (state.dailyPrayers as any)[prayer.id];
            const Icon = prayer.icon;
            const rawTime = state.prayerTimes ? state.prayerTimes[prayer.id === 'dhuhr' ? 'Dhuhr' : prayer.id === 'asr' ? 'Asr' : prayer.id === 'maghrib' ? 'Maghrib' : prayer.id === 'isha' ? 'Isha' : 'Fajr'] : '--:--';
            const time = format12Hour(rawTime);

            const isAdhkarDone = status.adhkar === true;
            const adhkarProgress = state.postPrayerProgress?.[prayer.id] || {};
            const isAdhkarPartial = !isAdhkarDone && Object.keys(adhkarProgress).length > 0 && Object.values(adhkarProgress).some(v => (v as number) > 0);
            const available = isPrayerAvailable(prayer.id);

            return (
              <motion.div 
                key={prayer.id}
                whileTap={available ? { scale: 0.98 } : {}}
                className={clsx(
                  "p-4 rounded-3xl border transition-all duration-300",
                  status.fard 
                    ? "bg-teal-50 border-teal-200 dark:bg-teal-950/20 dark:border-teal-900/50" 
                    : "bg-white border-stone-100 dark:bg-stone-900 dark:border-stone-800 shadow-sm",
                  !available && "opacity-60 grayscale-[30%]"
                )}
              >
                <div className="flex flex-wrap justify-between items-center gap-y-2 mb-4">
                  <div className="flex items-center gap-3">
                    <div className={clsx(
                      "p-2 rounded-full",
                      status.fard ? "bg-teal-100 text-teal-600 dark:bg-teal-900/50 dark:text-teal-400" : "bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400"
                    )}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{prayer.name}</h3>
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-stone-500 font-mono">{time}</p>
                        {nextPrayer?.id === prayer.id && (
                          <span className="text-[10px] font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 px-2 py-0.5 rounded-full animate-pulse">
                            متبقي {nextPrayer.timeRemaining}
                          </span>
                        )}
                        {!available && (
                          <span className="text-[10px] font-bold text-stone-500 bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded-full">
                            لم يحن وقته
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {status.fard && available && (
                      <div className="flex items-center bg-stone-100 dark:bg-stone-800 rounded-full p-1 animate-in fade-in slide-in-from-right-4 duration-300">
                        <button
                          onClick={(e) => { e.stopPropagation(); handleLocationUpdate(prayer.id, 'home'); }}
                          className={clsx(
                            "p-1.5 rounded-full transition-all",
                            status.location === 'home' || !status.location ? "bg-white dark:bg-stone-700 text-teal-600 shadow-sm" : "text-stone-400 hover:text-teal-600"
                          )}
                          title="المنزل"
                        >
                          <HomeIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleLocationUpdate(prayer.id, 'masjid'); }}
                          className={clsx(
                            "p-1.5 rounded-full transition-all",
                            status.location === 'masjid' ? "bg-white dark:bg-stone-700 text-teal-600 shadow-sm" : "text-stone-400 hover:text-teal-600"
                          )}
                          title="المسجد"
                        >
                          <MosqueIcon className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    <button 
                      onClick={() => available && handleToggle(prayer.id, 'fard')}
                      disabled={!available}
                      className={clsx("flex items-center gap-2", !available && "cursor-not-allowed")}
                    >
                      <span className="text-sm font-medium text-stone-600 dark:text-stone-400">فرض ({prayer.fard})</span>
                      {status.fard ? (
                        <CheckCircle2 className="w-6 h-6 text-teal-500" />
                      ) : (
                        <Circle className="w-6 h-6 text-stone-300 dark:text-stone-600" />
                      )}
                    </button>
                  </div>
                </div>

                {(prayer.sunnahBefore > 0 || prayer.sunnahAfter > 0) && (
                  <div className="flex flex-col gap-2 pt-3 border-t border-stone-100 dark:border-stone-800/50">
                    {prayer.sunnahBefore > 0 && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-stone-500">سنة قبلية ({prayer.sunnahBefore})</span>
                        <button 
                          onClick={() => available && handleToggle(prayer.id, 'sunnahBefore')}
                          disabled={!available}
                          className={clsx("flex items-center gap-2", !available && "cursor-not-allowed")}
                        >
                          {status.sunnahBefore ? (
                            <CheckCircle2 className="w-5 h-5 text-teal-500" />
                          ) : (
                            <Circle className="w-5 h-5 text-stone-300 dark:text-stone-600" />
                          )}
                        </button>
                      </div>
                    )}
                    {prayer.sunnahAfter > 0 && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-stone-500">سنة بعدية ({prayer.sunnahAfter})</span>
                        <button 
                          onClick={() => available && handleToggle(prayer.id, 'sunnahAfter')}
                          disabled={!available}
                          className={clsx("flex items-center gap-2", !available && "cursor-not-allowed")}
                        >
                          {status.sunnahAfter ? (
                            <CheckCircle2 className="w-5 h-5 text-teal-500" />
                          ) : (
                            <Circle className="w-5 h-5 text-stone-300 dark:text-stone-600" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex justify-between items-center pt-3 mt-2 border-t border-stone-100 dark:border-stone-800/50">
                  <span className="text-sm text-stone-500">أذكار بعد الصلاة</span>
                  <button 
                    onClick={() => available && navigate(`/post-prayer/${prayer.id}`)}
                    disabled={!available}
                    className={clsx("flex items-center gap-2", !available && "cursor-not-allowed")}
                  >
                    {isAdhkarDone ? (
                      <>
                        <span className="text-xs font-bold text-teal-600 dark:text-teal-400">مكتمل</span>
                        <CheckCircle2 className="w-5 h-5 text-teal-500" />
                      </>
                    ) : isAdhkarPartial ? (
                      <>
                        <span className="text-xs font-bold text-amber-600 dark:text-amber-400">لم تكتمل</span>
                        <Circle className="w-5 h-5 text-teal-500 fill-amber-100 dark:fill-amber-900/30" />
                      </>
                    ) : (
                      <Circle className="w-5 h-5 text-stone-300 dark:text-stone-600" />
                    )}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Witr Prayer */}
        <motion.div 
          whileTap={isPrayerAvailable('witr') ? { scale: 0.98 } : {}}
          className={clsx(
            "p-4 rounded-3xl border transition-all duration-300 mt-3",
            state.dailyPrayers.witr?.completed 
              ? "bg-indigo-50 border-indigo-200 dark:bg-indigo-950/20 dark:border-indigo-900/50" 
              : "bg-white border-stone-100 dark:bg-stone-900 dark:border-stone-800 shadow-sm",
            !isPrayerAvailable('witr') && "opacity-60 grayscale-[30%]"
          )}
        >
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className={clsx(
                "p-2 rounded-full",
                state.dailyPrayers.witr?.completed ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-400" : "bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400"
              )}>
                <Moon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg">الشفع والوتر</h3>
                <div className="flex items-center gap-2">
                  <p className="text-xs text-stone-500 font-mono">بعد العشاء</p>
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => {
                if (!isPrayerAvailable('witr')) return;
                const newValue = !state.dailyPrayers.witr?.completed;
                updatePrayers({ witr: { completed: newValue } });
                addPoints(newValue ? 10 : -10);
                if (newValue && navigator.vibrate) navigator.vibrate(50);
              }}
              disabled={!isPrayerAvailable('witr')}
              className={clsx("flex items-center gap-2", !isPrayerAvailable('witr') && "cursor-not-allowed")}
            >
              <span className="text-sm font-medium text-stone-600 dark:text-stone-400">سنة مؤكدة (3)</span>
              {state.dailyPrayers.witr?.completed ? (
                <CheckCircle2 className="w-6 h-6 text-indigo-500" />
              ) : (
                <Circle className="w-6 h-6 text-stone-300 dark:text-stone-600" />
              )}
            </button>
          </div>
        </motion.div>
      </section>

      {/* الركعات الإضافية والصيام */}
      <section className="grid grid-cols-1 gap-3">
        {[
          { id: 'duha', name: 'صلاة الضحى', icon: Sun, color: 'text-amber-500' },
          { id: 'qiyam', name: 'قيام الليل', icon: Moon, color: 'text-indigo-500' }
        ].map((item) => {
          const available = isPrayerAvailable(item.id);
          return (
          <div key={item.id} className={clsx("bg-white dark:bg-stone-900 p-4 rounded-3xl border border-stone-100 dark:border-stone-800 flex items-center justify-between shadow-sm", !available && "opacity-60 grayscale-[30%]")}>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-stone-50 dark:bg-stone-800 rounded-full">
                <item.icon className={clsx("w-5 h-5", item.color)} />
              </div>
              <div>
                <span className="font-bold text-stone-700 dark:text-stone-200 block">{item.name}</span>
                {!available && (
                  <span className="text-[10px] font-bold text-stone-500 bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded-full mt-1 inline-block">
                    لم يحن وقته
                  </span>
                )}
              </div>
            </div>
            <div className={clsx("flex items-center gap-4 bg-stone-50 dark:bg-stone-800 p-1 rounded-full border border-stone-200 dark:border-stone-700", !available && "opacity-50 pointer-events-none")}>
              <button onClick={() => available && updateExtraPrayer(item.id as any, -2)} disabled={!available} className="w-8 h-8 rounded-full flex items-center justify-center bg-white dark:bg-stone-900 shadow-sm text-red-500 active:scale-90 transition-transform"><Minus size={16}/></button>
              <span className="font-bold w-6 text-center text-teal-600">{(state.dailyPrayers as any)[item.id] || 0}</span>
              <button onClick={() => available && updateExtraPrayer(item.id as any, 2)} disabled={!available} className="w-8 h-8 rounded-full flex items-center justify-center bg-white dark:bg-stone-900 shadow-sm text-teal-600 active:scale-90 transition-transform"><Plus size={16}/></button>
            </div>
          </div>
        )})}

        {/* صلاة التراويح */}
        <motion.div 
          whileTap={isPrayerAvailable('taraweeh') ? { scale: 0.98 } : {}}
          className={clsx(
            "p-4 rounded-3xl border transition-all duration-300",
            state.dailyPrayers.taraweeh 
              ? "bg-teal-50 border-teal-200 dark:bg-teal-950/20 dark:border-teal-900/50" 
              : "bg-white border-stone-100 dark:bg-stone-900 dark:border-stone-800 shadow-sm",
            !isPrayerAvailable('taraweeh') && "opacity-60 grayscale-[30%]"
          )}
        >
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className={clsx(
                "p-2 rounded-full",
                state.dailyPrayers.taraweeh ? "bg-teal-100 text-teal-600 dark:bg-teal-900/50 dark:text-teal-400" : "bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400"
              )}>
                <TaraweehIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg">صلاة التراويح</h3>
                {!isPrayerAvailable('taraweeh') && (
                  <span className="text-[10px] font-bold text-stone-500 bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded-full mt-1 inline-block">
                    لم يحن وقته
                  </span>
                )}
              </div>
            </div>
            
            <button 
              onClick={() => {
                if (!isPrayerAvailable('taraweeh')) return;
                const newValue = !state.dailyPrayers.taraweeh;
                updatePrayers({ taraweeh: newValue });
                addPoints(newValue ? 100 : -100);
                if (newValue && navigator.vibrate) navigator.vibrate(50);
              }}
              disabled={!isPrayerAvailable('taraweeh')}
              className={clsx("flex items-center gap-2", !isPrayerAvailable('taraweeh') && "cursor-not-allowed")}
            >
              {state.dailyPrayers.taraweeh ? (
                <CheckCircle2 className="w-6 h-6 text-teal-500" />
              ) : (
                <Circle className="w-6 h-6 text-stone-300 dark:text-stone-600" />
              )}
            </button>
          </div>
        </motion.div>

        {/* الصيام */}
        <motion.div 
          whileTap={{ scale: 0.98 }}
          className={clsx(
            "p-4 rounded-3xl border transition-all duration-300",
            state.dailyPrayers.fasting 
              ? "bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/50" 
              : "bg-white border-stone-100 dark:bg-stone-900 dark:border-stone-800 shadow-sm"
          )}
        >
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className={clsx(
                "p-2 rounded-full",
                state.dailyPrayers.fasting ? "bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400" : "bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400"
              )}>
                <FastingIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg">
                  {isRamadan ? 'صيام رمضان (فرض)' : 'الصيام (نافلة)'}
                </h3>
                {isRamadan && <p className="text-xs text-amber-600 font-bold">فريضة</p>}
              </div>
            </div>
            
            <button 
              onClick={() => {
                if (prohibitedDay) {
                  alert(`لا يجوز الصيام في ${prohibitedDay}`);
                  return;
                }
                const newValue = !state.dailyPrayers.fasting;
                updatePrayers({ fasting: newValue });
                // Points: 1000 for fasting (Ramadan or Voluntary)
                // If unchecking Ramadan (missed), it effectively removes the 1000 points.
                // The user requested a deduction system. By toggling off, we remove the points.
                // If we want to penalize further (e.g. -1000 debt), we'd need to track "missed" state explicitly.
                // For now, removing the reward is the standard "deduction" from the potential total.
                addPoints(newValue ? 1000 : -1000);
                if (newValue && navigator.vibrate) navigator.vibrate(50);
              }}
              className={clsx("flex items-center gap-2", prohibitedDay && "opacity-50 cursor-not-allowed")}
              disabled={!!prohibitedDay}
            >
              {prohibitedDay ? (
                <span className="text-xs font-bold text-red-500">{prohibitedDay}</span>
              ) : null}
              {state.dailyPrayers.fasting ? (
                <CheckCircle2 className="w-6 h-6 text-amber-500" />
              ) : (
                <Circle className="w-6 h-6 text-stone-300 dark:text-stone-600" />
              )}
            </button>
          </div>
        </motion.div>

        {/* قراءة القرآن */}
        <motion.div 
          className="bg-white dark:bg-stone-900 p-4 rounded-3xl border border-stone-100 dark:border-stone-800 flex flex-wrap items-center justify-between gap-4 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-full">
              <BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-stone-800 dark:text-stone-200">قراءة القرآن</h3>
              <p className="text-xs text-stone-500">الهدف اليومي: 21 صفحة</p>
            </div>
          </div>
          <div className="flex items-center gap-4 bg-stone-50 dark:bg-stone-800 px-4 py-2 rounded-full border border-stone-200 dark:border-stone-700">
            <div className="flex items-baseline gap-1">
              <span className="font-bold text-lg text-emerald-600">{state.quranPagesReadToday || 0}</span>
              <span className="text-xs text-stone-400">/ 21</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Achievements Section - Removed as per request */}


      {/* Active Tasks Section */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold font-serif text-stone-800 dark:text-stone-200">مهامي الحالية</h2>
          <button 
            onClick={() => setShowTaskModal(true)}
            className="text-sm font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 px-3 py-1.5 rounded-full flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> إضافة مهمة
          </button>
        </div>
        
        {state.tasks && state.tasks.length > 0 ? (
          <div className="space-y-3">
            {state.tasks.map(task => {
              const progressPercent = Math.min(100, (task.progress / task.target) * 100);
              
              const endDate = new Date(task.endDate);
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              endDate.setHours(0, 0, 0, 0);
              
              const diffTime = endDate.getTime() - today.getTime();
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
              
              const now = new Date();
              const endOfTaskDay = new Date(task.endDate);
              endOfTaskDay.setHours(23, 59, 59, 999);
              const diffHours = Math.floor((endOfTaskDay.getTime() - now.getTime()) / (1000 * 60 * 60));
              
              const isMultiDay = task.startDate !== task.endDate;
              
              let remainingText = '';
              if (task.isCompleted) {
                remainingText = 'مكتمل';
              } else if (diffDays > 0) {
                remainingText = `متبقي ${diffDays} يوم`;
              } else if (diffDays === 0) {
                if (diffHours > 0 && diffHours <= 12) {
                  remainingText = `متبقي ${diffHours} ساعة`;
                } else {
                  remainingText = 'اليوم الأخير';
                }
              } else {
                remainingText = 'منتهي';
              }

              return (
                <div key={task.id} className="bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-100 dark:border-stone-800 shadow-sm">
                  <div className="flex flex-wrap justify-between items-center gap-y-2 mb-2">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => deleteTask(task.id)}
                        className="p-1.5 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-full hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <h3 className="font-bold text-stone-800 dark:text-stone-200">{task.title}</h3>
                    </div>
                    {isMultiDay && (
                      <span className={clsx("text-xs font-bold px-2 py-1 rounded-md", task.isCompleted ? "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400" : "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400")}>
                        {remainingText}
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center text-xs text-stone-500 mb-2">
                    <div className="flex items-center gap-2">
                      <span>التقدم: {task.progress} / {task.target}</span>
                      {!task.isCompleted && task.progress < task.target && (
                        <button 
                          onClick={() => updateTaskProgress(task.id, Math.min(task.target, task.progress + 1))}
                          className="p-1 bg-stone-100 dark:bg-stone-800 rounded-full hover:bg-teal-100 dark:hover:bg-teal-900/50 text-teal-600 transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    {(task.progress >= task.target || task.isCompleted) && (
                      <span className="text-teal-600 font-bold flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> {task.isCompleted ? 'تمت المهمة' : 'مكتمل لليوم'}</span>
                    )}
                  </div>
                  <div className="h-2 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                    <div className="h-full bg-teal-500 transition-all duration-500" style={{ width: `${progressPercent}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center p-6 border border-dashed border-stone-200 dark:border-stone-800 rounded-2xl text-stone-500">
            لا توجد مهام حالية. أضف مهمة جديدة للبدء!
          </div>
        )}
      </section>

      {/* Add Task Modal */}
      <AnimatePresence>
        {showTaskModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-stone-900 rounded-3xl w-full max-w-sm shadow-2xl max-h-[85vh] flex flex-col overflow-hidden"
            >
              <div className="flex justify-between items-center p-4 border-b border-stone-100 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/50">
                <h2 className="text-xl font-bold font-serif">إضافة مهمة جديدة</h2>
                <button onClick={() => setShowTaskModal(false)} className="p-2 bg-stone-100 dark:bg-stone-800 rounded-full hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4 p-4 overflow-y-auto">
                <div>
                  <label className="block text-sm font-bold mb-1">اسم المهمة</label>
                  <input 
                    type="text" 
                    value={newTask.title}
                    onChange={e => setNewTask({...newTask, title: e.target.value})}
                    placeholder="مثال: قراءة سورة الكهف، 100 تسبيحة..."
                    className="w-full p-3 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 focus:outline-none focus:border-teal-500"
                  />
                </div>
                
                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="block text-sm font-bold mb-1">الهدف (رقم)</label>
                    <input 
                      type="number" 
                      min="1"
                      value={newTask.target}
                      onChange={e => setNewTask({...newTask, target: parseInt(e.target.value) || 1})}
                      className="w-full p-3 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 focus:outline-none focus:border-teal-500"
                    />
                  </div>
                  
                  <div className="col-span-1">
                    <label className="block text-sm font-bold mb-2">الفترة الزمنية</label>
                    <DateRangePicker 
                      startDate={newTask.startDate}
                      endDate={newTask.endDate}
                      onChange={(start, end) => setNewTask({...newTask, startDate: start, endDate: end})}
                    />
                  </div>
                </div>

                <div className="bg-stone-50 dark:bg-stone-950 p-4 rounded-2xl border border-stone-200 dark:border-stone-800 hidden">
                  {/* TimePicker removed */}
                </div>
                
                <button 
                  onClick={handleAddTask}
                  className="w-full py-3 mt-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold transition-colors"
                >
                  حفظ المهمة
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Fasting Notification Modal */}
      <AnimatePresence>
        {showFastingModal && fastingEvent && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-stone-900 rounded-3xl p-6 w-full max-w-sm shadow-2xl text-center"
            >
              <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <FastingIcon className="w-8 h-8 text-amber-600 dark:text-amber-400" />
              </div>
              
              <h2 className="text-xl font-bold font-serif mb-2 text-stone-800 dark:text-stone-100">
                اقترب {fastingEvent.name}
              </h2>
              
              <p className="text-stone-600 dark:text-stone-400 mb-6">
                متبقي {fastingEvent.daysLeft} أيام على هذا اليوم المبارك.
                <br />
                <span className="text-sm opacity-75">
                  (حوالي {fastingEvent.hoursLeft} ساعة حتى الفجر)
                </span>
              </p>

              <div className="space-y-3">
                <button 
                  onClick={() => {
                    setShowFastingModal(false);
                  }}
                  className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold transition-colors"
                >
                  نويت الصيام إن شاء الله
                </button>
                <button 
                  onClick={() => setShowFastingModal(false)}
                  className="w-full py-3 bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 rounded-xl font-bold transition-colors"
                >
                  تذكيري لاحقاً
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Prohibited Fasting Warning Modal */}
      <AnimatePresence>
        {showProhibitedModal && prohibitedEventWarning && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-stone-900 rounded-3xl p-6 w-full max-w-sm shadow-2xl text-center border-2 border-red-100 dark:border-red-900/30"
            >
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <FastingIcon className="w-8 h-8 text-red-600 dark:text-red-400" />
              </div>
              
              <h2 className="text-xl font-bold font-serif mb-2 text-stone-800 dark:text-stone-100">
                تنبيه هام
              </h2>
              
              <p className="text-stone-600 dark:text-stone-400 mb-6">
                غداً هو <strong>{prohibitedEventWarning.name}</strong>، وهو من الأيام التي <span className="text-red-600 font-bold">يحرم</span> صيامها.
              </p>

              <button 
                onClick={() => setShowProhibitedModal(false)}
                className="w-full py-3 bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 rounded-xl font-bold transition-colors hover:bg-stone-200 dark:hover:bg-stone-700"
              >
                حسناً، فهمت
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Hadith Modal */}
      <AnimatePresence>
        {showHadithModal && hadithOfTheDay && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-stone-900 rounded-3xl p-6 w-full max-w-lg shadow-2xl max-h-[80vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold font-serif flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-teal-600" />
                  حديث اليوم
                </h2>
                <button onClick={() => setShowHadithModal(false)} className="p-2 bg-stone-100 dark:bg-stone-800 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="bg-teal-50 dark:bg-teal-900/20 p-6 rounded-2xl relative overflow-hidden">
                  <Quote className="absolute top-4 left-4 w-16 h-16 text-teal-200 dark:text-teal-800/20 rotate-180" />
                  <p className="text-xl leading-loose font-serif text-stone-800 dark:text-stone-200 text-justify relative z-10" dir="rtl">
                    {hadithOfTheDay.text}
                  </p>
                </div>
                
                <div className="flex justify-between items-center text-sm text-stone-500 dark:text-stone-400 px-2">
                  <span className="font-bold text-teal-600 dark:text-teal-400">{hadithOfTheDay.source}</span>
                  {hadithOfTheDay.grades && hadithOfTheDay.grades.length > 0 && (
                    <span className="bg-stone-100 dark:bg-stone-800 px-3 py-1 rounded-full text-xs">
                      {hadithOfTheDay.grades[0].grade}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};