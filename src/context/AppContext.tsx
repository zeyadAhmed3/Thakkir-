import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { db } from '../firebase';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import moment from 'moment-hijri';
import axios from 'axios';

export interface Task {
  id: string;
  title: string;
  target: number;
  progress: number;
  startDate: string;
  endDate: string;
  lastUpdatedDate: string;
  isCompleted: boolean;
  notificationTime?: string;
}

export interface DailyPrayers {
  fajr: { fard: boolean; sunnahBefore: boolean; sunnahAfter: boolean; adhkar: boolean; location?: 'home' | 'masjid' };
  dhuhr: { fard: boolean; sunnahBefore: boolean; sunnahAfter: boolean; adhkar: boolean; location?: 'home' | 'masjid' };
  asr: { fard: boolean; sunnahBefore: boolean; sunnahAfter: boolean; adhkar: boolean; location?: 'home' | 'masjid' };
  maghrib: { fard: boolean; sunnahBefore: boolean; sunnahAfter: boolean; adhkar: boolean; location?: 'home' | 'masjid' };
  isha: { fard: boolean; sunnahBefore: boolean; sunnahAfter: boolean; adhkar: boolean; location?: 'home' | 'masjid' };
  witr: { completed: boolean };
  qiyam: number;
  duha: number;
  taraweeh: boolean;
  fasting: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  isUnlocked: boolean;
  unlockedAt?: string;
  category: 'prayer' | 'quran' | 'points' | 'tasks' | 'streak';
  requirement: number;
}

export interface PrayerProfile {
  hasSetup: boolean;
  mode: 'regular' | 'struggling' | 'beginner';
  journeyLevel: 1 | 2 | 3;
  targetPrayers: string[];
  plantHealth: number; // 0 to 100
  missedPrayers: {
    enabled: boolean;
    totalMissed: number;
    totalMadeUp: number;
    age: number;
    consistentYears: number;
  };
}

export interface AppState {
  points: number;
  level: 'bronze' | 'silver' | 'gold' | 'diamond';
  dailyPrayers: DailyPrayers;
  tasks: Task[];
  lastUpdated: string;
  quranBookmark: { surah: number; ayah: number } | null;
  quranReadPages: number[];
  quranReadSurahs: number[];
  quranPagesReadToday: number;
  prayerTimes: any;
  sebhaProgress: Record<string, number>;
  postPrayerProgress?: Record<string, Record<string, number>>;
  preferredReciter: string;
  khatmah: {
    active: boolean;
    startDate: string;
    targetDays: number;
    lastPageRead: number;
  };
  userLocation: { lat: number; lon: number; manual: boolean } | null;
  isMuted: boolean;
  achievements: Achievement[];
  streak: number;
  prayerStreak: number;
  masjidStreak: number;
  completedKhatmahs: number;
  theme: 'light' | 'dark';
  isNavVisible: boolean;
  history: DailyRecord[];
  morningAdhkarCompleted: boolean;
  eveningAdhkarCompleted: boolean;
  prayerProfile: PrayerProfile;
  strugglingMode: boolean;
  streakGraceActive: boolean;
  streakGraceDetails: { missedDate: string; prayerId: string; requiredAction: 'quran' | 'istighfar' } | null;
}

export interface DailyRecord {
  date: string;
  dailyPrayers: DailyPrayers;
  quranPagesReadToday: number;
  tasksCompleted: number;
  points: number;
  morningAdhkarCompleted?: boolean;
  eveningAdhkarCompleted?: boolean;
}

interface AppContextType {
  state: AppState;
  updatePrayers: (prayers: Partial<DailyPrayers>) => void;
  updateExtraPrayer: (type: 'qiyam' | 'duha', amount: number) => void;
  addPoints: (points: number) => void;
  setQuranBookmark: (surah: number, ayah: number) => void;
  addTask: (task: Omit<Task, 'id' | 'progress' | 'lastUpdatedDate' | 'isCompleted'>) => void;
  updateTaskProgress: (id: string, progress: number) => void;
  deleteTask: (id: string) => void;
  updateSebhaProgress: (id: string, count: number) => void;
  updatePostPrayerProgress: (prayerId: string, dhikrId: string, count: number) => void;
  completePostPrayerAdhkar: (prayerId: string) => void;
  markMorningAdhkarCompleted: () => void;
  markEveningAdhkarCompleted: () => void;
  markQuranPageRead: (page: number, surahsOnPage?: { number: number; pages: number[] }[]) => void;
  markQuranSurahRead: (surah: number, pages: number[]) => void;
  incrementDailyQuranPages: (amount: number) => void;
  updatePreferredReciter: (reciter: string) => void;
  updateKhatmah: (khatmah: Partial<AppState['khatmah']>) => void;
  cancelKhatmah: () => void;
  completeKhatmah: () => void;
  updateUserLocation: (location: { lat: number; lon: number; manual: boolean }) => void;
  updateMuteStatus: (isMuted: boolean) => void;
  unlockAchievement: (id: string) => void;
  resetData: () => void;
  resetAllQuranPages: () => void;
  resetAllQuranSurahs: () => void;
  resetEntireQuranProgress: () => void;
  toggleTheme: () => void;
  setNavVisible: (visible: boolean) => void;
  updatePrayerProfile: (profile: Partial<PrayerProfile>) => void;
  logMadeUpPrayer: (count: number) => void;
  toggleStrugglingMode: () => void;
  resolveStreakGrace: (actionTaken: boolean) => void;
}

const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'prayer_streak_30', title: 'المصلي المثابر', description: 'إتمام الصلوات الخمس (الفرائض) لمدة 30 يوماً', icon: '🔥', isUnlocked: false, category: 'streak', requirement: 30 },
  { id: 'prayer_masjid_7', title: 'البداية الطيبة', description: 'إتمام الصلوات الخمس (الفرائض) لمدة 7 أيام في المسجد', icon: '🕌', isUnlocked: false, category: 'prayer', requirement: 7 },
  { id: 'tasbeeh_5000', title: 'الذاكر لله', description: 'إتمام أول 5000 تسبيحة', icon: '📿', isUnlocked: false, category: 'points', requirement: 5000 },
  { id: 'khatmah_1', title: 'قارئ القرآن', description: 'إتمام أول ختمة للقرآن (30 جزء)', icon: '📖', isUnlocked: false, category: 'quran', requirement: 1 },
  { id: 'prayer_streak_365', title: 'مقيم الصلاة', description: 'إتمام الصلوات الخمس (الفرائض) لمدة سنة كاملة', icon: '👑', isUnlocked: false, category: 'streak', requirement: 365 },
  { id: 'prayer_masjid_30', title: 'عمار المساجد', description: 'إتمام الصلوات الخمس (الفرائض) لمدة 30 يوماً في المسجد', icon: '🕋', isUnlocked: false, category: 'prayer', requirement: 30 },
  { id: 'tasbeeh_50000', title: 'الذاكرين الله كثيرا', description: 'إتمام 50000 تسبيحة', icon: '✨', isUnlocked: false, category: 'points', requirement: 50000 },
  { id: 'khatmah_5', title: 'صاحب القرآن', description: 'إتمام 5 ختمات للقرآن', icon: '🌟', isUnlocked: false, category: 'quran', requirement: 5 },
];

const defaultState: AppState = {
  points: 0,
  level: 'bronze',
  dailyPrayers: {
    fajr: { fard: false, sunnahBefore: false, sunnahAfter: false, adhkar: false },
    dhuhr: { fard: false, sunnahBefore: false, sunnahAfter: false, adhkar: false },
    asr: { fard: false, sunnahBefore: false, sunnahAfter: false, adhkar: false },
    maghrib: { fard: false, sunnahBefore: false, sunnahAfter: false, adhkar: false },
    isha: { fard: false, sunnahBefore: false, sunnahAfter: false, adhkar: false },
    witr: { completed: false },
    qiyam: 0,
    duha: 0,
    taraweeh: false,
    fasting: false,
  },
  tasks: [],
  lastUpdated: new Date().toISOString().split('T')[0],
  quranBookmark: null,
  quranReadPages: [],
  quranReadSurahs: [],
  quranPagesReadToday: 0,
  prayerTimes: null,
  sebhaProgress: {},
  preferredReciter: 'ar.minshawi',
  khatmah: {
    active: false,
    startDate: '',
    targetDays: 30,
    lastPageRead: 0,
  },
  userLocation: null,
  isMuted: false,
  achievements: INITIAL_ACHIEVEMENTS,
  streak: 0,
  prayerStreak: 0,
  masjidStreak: 0,
  completedKhatmahs: 0,
  theme: 'light',
  isNavVisible: true,
  history: [],
  morningAdhkarCompleted: false,
  eveningAdhkarCompleted: false,
  prayerProfile: {
    hasSetup: false,
    mode: 'regular',
    journeyLevel: 3,
    targetPrayers: ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'],
    plantHealth: 100,
    missedPrayers: {
      enabled: false,
      totalMissed: 0,
      totalMadeUp: 0,
      age: 0,
      consistentYears: 0,
    }
  },
  strugglingMode: false,
  streakGraceActive: false,
  streakGraceDetails: null,
};

const AppContext = createContext<AppContextType>({
  state: defaultState,
  updatePrayers: () => {},
  updateExtraPrayer: () => {},
  addPoints: () => {},
  setQuranBookmark: () => {},
  addTask: () => {},
  updateTaskProgress: () => {},
  deleteTask: () => {},
  updateSebhaProgress: () => {},
  updatePostPrayerProgress: () => {},
  completePostPrayerAdhkar: () => {},
  markMorningAdhkarCompleted: () => {},
  markEveningAdhkarCompleted: () => {},
  markQuranPageRead: () => {},
  markQuranSurahRead: () => {},
  incrementDailyQuranPages: () => {},
  updatePreferredReciter: () => {},
  updateKhatmah: () => {},
  cancelKhatmah: () => {},
  completeKhatmah: () => {},
  updateUserLocation: () => {},
  updateMuteStatus: () => {},
  unlockAchievement: () => {},
  resetData: () => {},
  resetAllQuranPages: () => {},
  resetAllQuranSurahs: () => {},
  resetEntireQuranProgress: () => {},
  toggleTheme: () => {},
  setNavVisible: () => {},
  updatePrayerProfile: () => {},
  logMadeUpPrayer: () => {},
  toggleStrugglingMode: () => {},
  resolveStreakGrace: () => {},
});

export const useAppContext = () => useContext(AppContext);

export const updateLevel = (points: number): AppState['level'] => {
  if (points >= 2000000) return 'diamond';
  if (points >= 250000) return 'gold';
  if (points >= 50000) return 'silver';
  return 'bronze';
};

// Helper to remove undefined values
const cleanData = (data: any): any => {
  if (data === undefined) return null;
  if (data === null || typeof data !== 'object') return data;
  
  if (Array.isArray(data)) {
    return data.map(cleanData);
  }
  
  const cleaned: any = {};
  for (const key in data) {
    if (data[key] !== undefined) {
      cleaned[key] = cleanData(data[key]);
    }
  }
  return cleaned;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [state, setState] = useState<AppState>(() => {
    const local = localStorage.getItem('thakkir_state');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        const today = new Date().toISOString().split('T')[0];
        
        // Merge with defaultState to ensure new fields exist
        const merged = { ...defaultState, ...parsed, isNavVisible: true };
        
        // Recalculate level based on points to fix any inconsistencies from previous versions
        merged.level = updateLevel(merged.points);

        // Force update achievements to match the new structure
        merged.achievements = INITIAL_ACHIEVEMENTS.map(initial => {
          const existing = parsed.achievements?.find((p: Achievement) => p.id === initial.id);
          return existing ? { ...initial, isUnlocked: existing.isUnlocked, unlockedAt: existing.unlockedAt } : initial;
        });

        if (merged.lastUpdated !== today) {
          // We'll handle the reset logic in the useEffect to respect Fajr time
          // For now, just load the state
        }
        return merged;
      } catch (e) { return defaultState; }
    }
    return defaultState;
  });

  const [isFirebaseLoaded, setIsFirebaseLoaded] = useState(false);
  const wasLoggedIn = React.useRef(false);

  useEffect(() => {
    if (user && db) {
      wasLoggedIn.current = true;
      const docRef = doc(db, 'users', user.uid);
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data() as AppState;
          
          setState(prevState => {
            const mergedAchievements = INITIAL_ACHIEVEMENTS.map(initial => {
              const remote = data.achievements?.find((p: Achievement) => p.id === initial.id);
              const local = prevState.achievements?.find((p: Achievement) => p.id === initial.id);
              return { 
                ...initial, 
                isUnlocked: (remote?.isUnlocked || local?.isUnlocked) || false, 
                unlockedAt: remote?.unlockedAt || local?.unlockedAt || undefined 
              };
            });
            
            // Only keep local points if they are significantly higher (e.g., offline progress)
            // Otherwise, trust the server data to prevent cross-account contamination
            if (prevState.points > (data.points || 0) && prevState.points > 0) {
              return { ...prevState, achievements: mergedAchievements, isNavVisible: prevState.isNavVisible, level: updateLevel(prevState.points) };
            }
            return { ...defaultState, ...data, achievements: mergedAchievements, isNavVisible: prevState.isNavVisible, level: updateLevel(data.points || 0) };
          });
        } else { 
          // If the user document doesn't exist, create it with the current local state
          // Since we clear local storage on logout, this state is guaranteed to be either
          // fresh or earned offline by the current user.
          setDoc(docRef, cleanData(state)).catch((error: any) => {
            console.error("Error creating user document:", error);
            if (error.code === 'permission-denied') {
              alert('خطأ في الصلاحيات (403): لا يمكن إنشاء حسابك في قاعدة البيانات.\n\nيرجى التأكد من تحديث قواعد أمان Firestore (Security Rules) كما هو موضح في التعليمات.');
            }
          }); 
        }
        setIsFirebaseLoaded(true);
      }, (error: any) => {
        console.error("Firestore snapshot error:", error);
        if (error.code === 'permission-denied') {
          alert('خطأ في الصلاحيات (403): لا يمكن الوصول إلى قاعدة البيانات.\n\nيرجى التأكد من تحديث قواعد أمان Firestore (Security Rules) كما هو موضح في التعليمات.');
        }
      });
      return () => {
        unsubscribe();
        setIsFirebaseLoaded(false);
      };
    } else {
      setIsFirebaseLoaded(false);
      if (wasLoggedIn.current) {
        // User explicitly logged out
        setState(defaultState);
        localStorage.removeItem('thakkir_state');
        wasLoggedIn.current = false;
      }
      // Guest progress is preserved in localStorage.
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('thakkir_state', JSON.stringify(state));
    if (user && db && isFirebaseLoaded) {
      setDoc(doc(db, 'users', user.uid), cleanData(state), { merge: true }).catch((error: any) => {
        console.error("Error updating user document:", error);
        if (error.code === 'permission-denied') {
           console.warn('فشل تحديث البيانات بسبب نقص الصلاحيات. يرجى مراجعة قواعد Firestore.');
        }
      });
    }
  }, [state, user, isFirebaseLoaded]);

  // Fetch Prayer Times
  useEffect(() => {
    if (state.userLocation) {
      const fetchPrayerTimes = async () => {
        try {
          const res = await axios.get(`https://api.aladhan.com/v1/timings?latitude=${state.userLocation.lat}&longitude=${state.userLocation.lon}&method=5`);
          setState(prev => ({ ...prev, prayerTimes: res.data.data.timings }));
        } catch (error) {
          console.error('Error fetching prayer times', error);
        }
      };
      fetchPrayerTimes();
    }
  }, [state.userLocation?.lat, state.userLocation?.lon]);

  const addPoints = (points: number) => {
    setState((prev) => {
      const newPoints = Math.max(0, prev.points + points);
      return { ...prev, points: newPoints, level: updateLevel(newPoints) };
    });
  };

  const updatePrayers = (prayers: Partial<DailyPrayers>) => {
    setState((prev) => ({ ...prev, dailyPrayers: { ...prev.dailyPrayers, ...prayers } }));
  };

  const updateExtraPrayer = (type: 'qiyam' | 'duha', amount: number) => {
    setState((prev) => {
      const current = prev.dailyPrayers[type] || 0;
      const newValue = Math.max(0, current + amount);
      
      let newPoints = prev.points;
      if (amount > 0) newPoints += 10;
      else if (amount < 0 && current > 0) newPoints = Math.max(0, newPoints - 10);
      
      return { 
        ...prev, 
        points: newPoints,
        level: updateLevel(newPoints),
        dailyPrayers: { ...prev.dailyPrayers, [type]: newValue } 
      };
    });
  };

  const addTask = (task: Omit<Task, 'id' | 'progress' | 'lastUpdatedDate' | 'isCompleted'>) => {
    setState((prev) => ({
      ...prev,
      tasks: [...prev.tasks, { 
        ...task, 
        id: Math.random().toString(36).substr(2, 9), 
        progress: 0,
        lastUpdatedDate: new Date().toISOString().split('T')[0],
        isCompleted: false
      }],
    }));
  };

  // Check for task renewal and daily reset
  useEffect(() => {
    const checkDailyReset = () => {
      const now = new Date();
      let todayStr = now.toISOString().split('T')[0];

      // If we have Fajr time, use it to determine the "Islamic Day"
      if (state.prayerTimes?.Fajr) {
        const [fajrH, fajrM] = state.prayerTimes.Fajr.split(':').map(Number);
        const fajrTime = new Date(now);
        fajrTime.setHours(fajrH, fajrM, 0, 0);
        
        if (now < fajrTime) {
          // It's still "yesterday" until Fajr
          const yesterday = new Date(now);
          yesterday.setDate(yesterday.getDate() - 1);
          todayStr = yesterday.toISOString().split('T')[0];
        }
      }

      if (state.lastUpdated !== todayStr) {
        setState(prev => {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          // We don't strictly need yesterdayStr for penalties if we assume lastUpdated was the previous day
          // But for correctness, we should check if lastUpdated was actually yesterday

          let newPrayerStreak = prev.prayerStreak || 0;
          let newMasjidStreak = prev.masjidStreak || 0;
          let newStreakGraceActive = false;
          let newStreakGraceDetails = null;
          let newPlantHealth = prev.prayerProfile?.plantHealth ?? 100;

          // Only calculate streaks if lastUpdated was actually the previous day
          // If the user skipped a day, streaks reset
          const lastUpdatedDate = new Date(prev.lastUpdated);
          const diffTime = Math.abs(new Date(todayStr).getTime() - lastUpdatedDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays === 1) {
            const prayers = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
            
            // Determine which prayers they were supposed to pray based on their mode
            const targetPrayers = prev.prayerProfile?.mode === 'regular' || !prev.prayerProfile?.targetPrayers 
              ? prayers 
              : prev.prayerProfile.targetPrayers;

            const missedPrayers = targetPrayers.filter(p => !prev.dailyPrayers[p as keyof DailyPrayers]?.fard);
            const allFardCompleted = missedPrayers.length === 0;
            const allFardMasjid = targetPrayers.every(p => prev.dailyPrayers[p as keyof DailyPrayers]?.fard && (prev.dailyPrayers[p as keyof DailyPrayers] as any)?.location === 'masjid');

            if (allFardCompleted) {
              newPrayerStreak += 1;
              newPlantHealth = Math.min(100, newPlantHealth + 5); // Plant grows with consistency
            } else {
              // They missed prayers. Activate grace period instead of breaking streak immediately
              if (newPrayerStreak > 0) {
                newStreakGraceActive = true;
                newStreakGraceDetails = {
                  missedDate: prev.lastUpdated,
                  prayerId: missedPrayers[0], // Just pick the first missed one for the message
                  requiredAction: 'quran'
                };
                newPlantHealth = Math.max(0, newPlantHealth - 10); // Plant wilts a bit
              } else {
                newPrayerStreak = 0;
                newPlantHealth = Math.max(0, newPlantHealth - 10);
              }
            }

            if (allFardMasjid) newMasjidStreak += 1;
            else newMasjidStreak = 0;
          } else if (diffDays > 1) {
            newPrayerStreak = 0;
            newMasjidStreak = 0;
            newPlantHealth = Math.max(0, newPlantHealth - (diffDays * 10)); // Plant wilts more for multiple days
          }

          let newPoints = prev.points;
          let penalty = 0;

          // Penalty logic (simplified for now, assumes lastUpdated was yesterday)
          if (diffDays === 1) {
            const prayersList = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
            prayersList.forEach(p => {
              if (!prev.dailyPrayers[p]?.fard) {
                penalty += 4; 
              }
            });

            const isRamadanYesterday = moment(lastUpdatedDate).iMonth() === 8; 
            if (isRamadanYesterday && !prev.dailyPrayers.fasting) {
              penalty += 1000;
            }
          }
          
          newPoints = Math.max(0, newPoints - penalty);

          const updatedTasks = prev.tasks.map(task => {
            if (task.isCompleted) return task;
            if (task.lastUpdatedDate !== todayStr) {
              const endDate = new Date(task.endDate);
              const currentDate = new Date(todayStr);
              
              if (currentDate <= endDate) {
                return { ...task, progress: 0, lastUpdatedDate: todayStr };
              } else {
                return { ...task, isCompleted: true, lastUpdatedDate: todayStr };
              }
            }
            return task;
          });

          // Archive daily record
          const dailyRecord: DailyRecord = {
            date: prev.lastUpdated,
            dailyPrayers: prev.dailyPrayers,
            quranPagesReadToday: prev.quranPagesReadToday || 0,
            tasksCompleted: prev.tasks.filter(t => t.isCompleted && t.lastUpdatedDate === prev.lastUpdated).length,
            points: prev.points,
            morningAdhkarCompleted: prev.morningAdhkarCompleted,
            eveningAdhkarCompleted: prev.eveningAdhkarCompleted
          };

          return {
            ...prev,
            tasks: updatedTasks,
            lastUpdated: todayStr,
            dailyPrayers: defaultState.dailyPrayers,
            postPrayerProgress: {}, // Reset post-prayer adhkar progress
            quranPagesReadToday: 0, // Reset daily pages
            morningAdhkarCompleted: false,
            eveningAdhkarCompleted: false,
            prayerStreak: newPrayerStreak,
            masjidStreak: newMasjidStreak,
            streakGraceActive: newStreakGraceActive,
            streakGraceDetails: newStreakGraceDetails,
            prayerProfile: {
              ...prev.prayerProfile,
              plantHealth: newPlantHealth
            },
            points: newPoints,
            level: updateLevel(newPoints),
            history: [...(prev.history || []), dailyRecord]
          };
        });
      }
    };

    checkDailyReset();
    // Check every minute
    const interval = setInterval(checkDailyReset, 60000);
    return () => clearInterval(interval);
  }, [state.lastUpdated, state.prayerTimes]);

  const updateTaskProgress = (id: string, progress: number) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, progress } : t)),
    }));
  };

  const deleteTask = (id: string) => {
    setState((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
  };

  const updateSebhaProgress = (id: string, count: number) => {
    setState((prev) => ({ ...prev, sebhaProgress: { ...(prev.sebhaProgress || {}), [id]: count } }));
  };

  const updatePostPrayerProgress = (prayerId: string, dhikrId: string, count: number) => {
    setState((prev) => ({
      ...prev,
      postPrayerProgress: {
        ...(prev.postPrayerProgress || {}),
        [prayerId]: { ...((prev.postPrayerProgress || {})[prayerId] || {}), [dhikrId]: count }
      }
    }));
  };

  const completePostPrayerAdhkar = (prayerId: string) => {
    setState((prev) => {
      const current = prev.dailyPrayers[prayerId as keyof DailyPrayers] as any;
      if (current.adhkar === true) return prev;
      const newPoints = prev.points + 100;
      return {
        ...prev,
        dailyPrayers: { ...prev.dailyPrayers, [prayerId]: { ...current, adhkar: true } },
        points: newPoints, level: updateLevel(newPoints)
      };
    });
  };

  const markMorningAdhkarCompleted = () => {
    setState(prev => {
      if (prev.morningAdhkarCompleted) return prev;
      const newPoints = prev.points + 500;
      return { ...prev, morningAdhkarCompleted: true, points: newPoints, level: updateLevel(newPoints) };
    });
  };

  const markEveningAdhkarCompleted = () => {
    setState(prev => {
      if (prev.eveningAdhkarCompleted) return prev;
      const newPoints = prev.points + 500;
      return { ...prev, eveningAdhkarCompleted: true, points: newPoints, level: updateLevel(newPoints) };
    });
  };

  const updatePrayerProfile = (profile: Partial<PrayerProfile>) => {
    setState(prev => ({
      ...prev,
      prayerProfile: {
        ...prev.prayerProfile,
        ...profile,
        missedPrayers: {
          ...prev.prayerProfile?.missedPrayers,
          ...(profile.missedPrayers || {})
        }
      }
    }));
  };

  const logMadeUpPrayer = (count: number) => {
    setState(prev => {
      if (!prev.prayerProfile?.missedPrayers?.enabled) return prev;
      return {
        ...prev,
        prayerProfile: {
          ...prev.prayerProfile,
          missedPrayers: {
            ...prev.prayerProfile.missedPrayers,
            totalMadeUp: prev.prayerProfile.missedPrayers.totalMadeUp + count
          }
        }
      };
    });
  };

  const toggleStrugglingMode = () => {
    setState(prev => ({
      ...prev,
      strugglingMode: !prev.strugglingMode
    }));
  };

  const resolveStreakGrace = (actionTaken: boolean) => {
    setState(prev => {
      if (!prev.streakGraceActive) return prev;
      
      if (actionTaken) {
        // They did the required action, keep the streak
        return {
          ...prev,
          streakGraceActive: false,
          streakGraceDetails: null,
          prayerStreak: prev.prayerStreak, // keep it
          points: prev.points + 50, // reward for making it up
          prayerProfile: {
            ...prev.prayerProfile,
            plantHealth: Math.min(100, prev.prayerProfile.plantHealth + 10) // Plant recovers
          }
        };
      } else {
        // They didn't do it, break the streak
        return {
          ...prev,
          streakGraceActive: false,
          streakGraceDetails: null,
          prayerStreak: 0,
          prayerProfile: {
            ...prev.prayerProfile,
            plantHealth: Math.max(0, prev.prayerProfile.plantHealth - 20) // Plant takes a hit
          }
        };
      }
    });
  };

  const setQuranBookmark = (surah: number, ayah: number) => {
    setState((prev) => ({ ...prev, quranBookmark: { surah, ayah } }));
  };

  const incrementDailyQuranPages = (amount: number) => {
    setState(prev => ({
      ...prev,
      quranPagesReadToday: Math.max(0, (prev.quranPagesReadToday || 0) + amount)
    }));
  };

  const markQuranPageRead = (page: number, surahsOnPage?: { number: number; pages: number[] }[]) => {
    setState((prev) => {
      const pageNum = Number(page);
      const isAlreadyRead = prev.quranReadPages?.some(p => Number(p) === pageNum);
      let newPoints = prev.points;
      let newReadPages = [...(prev.quranReadPages || [])].map(Number);
      let newDailyPages = prev.quranPagesReadToday || 0;

      if (isAlreadyRead) {
        newReadPages = newReadPages.filter(p => p !== pageNum);
        newPoints = Math.max(0, newPoints - 125);
        newDailyPages = Math.max(0, newDailyPages - 1);
      } else {
        newReadPages.push(pageNum);
        newPoints += 125;
        newDailyPages += 1;
      }

      let newReadSurahs = [...(prev.quranReadSurahs || [])].map(Number);
      
      if (surahsOnPage) {
        surahsOnPage.forEach(surah => {
          const surahNum = Number(surah.number);
          const allPagesRead = surah.pages.length > 0 && surah.pages.every(p => 
            newReadPages.includes(Number(p))
          );
          const surahAlreadyMarked = newReadSurahs.includes(surahNum);

          if (allPagesRead && !surahAlreadyMarked) {
            newReadSurahs.push(surahNum);
          } else if (!allPagesRead && surahAlreadyMarked) {
            newReadSurahs = newReadSurahs.filter(s => s !== surahNum);
          }
        });
      }

      return { 
        ...prev, 
        quranReadPages: newReadPages, 
        quranReadSurahs: newReadSurahs,
        quranPagesReadToday: newDailyPages,
        points: newPoints, 
        level: updateLevel(newPoints) 
      };
    });
  };

  const markQuranSurahRead = (surah: number, pages: number[]) => {
    setState((prev) => {
      const surahNum = Number(surah);
      const isAlreadyRead = pages.length > 0 && pages.every(p => prev.quranReadPages?.some(rp => Number(rp) === Number(p)));
      let newPoints = prev.points;
      let newReadSurahs = [...(prev.quranReadSurahs || [])].map(Number);
      let newReadPages = [...(prev.quranReadPages || [])].map(Number);
      let newDailyPages = prev.quranPagesReadToday || 0;

      if (isAlreadyRead) {
        // Unmark surah and all its pages
        newReadSurahs = newReadSurahs.filter(s => s !== surahNum);
        
        pages.forEach(p => {
          const pNum = Number(p);
          if (newReadPages.includes(pNum)) {
            newReadPages = newReadPages.filter(page => page !== pNum);
            newPoints = Math.max(0, newPoints - 125);
            newDailyPages = Math.max(0, newDailyPages - 1);
          }
        });
      } else {
        // Mark surah and all its pages
        if (!newReadSurahs.includes(surahNum)) {
          newReadSurahs.push(surahNum);
        }
        
        pages.forEach(p => {
          const pNum = Number(p);
          if (!newReadPages.includes(pNum)) {
            newReadPages.push(pNum);
            newPoints += 125;
            newDailyPages += 1;
          }
        });
      }

      return { 
        ...prev, 
        quranReadSurahs: newReadSurahs, 
        quranReadPages: newReadPages,
        quranPagesReadToday: newDailyPages,
        points: newPoints, 
        level: updateLevel(newPoints) 
      };
    });
  };

  const updatePreferredReciter = (reciter: string) => {
    setState(prev => ({ ...prev, preferredReciter: reciter }));
  };

  const updateKhatmah = (khatmah: Partial<AppState['khatmah']>) => {
    setState(prev => ({ ...prev, khatmah: { ...prev.khatmah, ...khatmah } }));
  };

  const cancelKhatmah = () => {
    setState(prev => ({
      ...prev,
      khatmah: {
        active: false,
        startDate: '',
        targetDays: 30,
        lastPageRead: 0,
      },
      quranReadPages: [],
      quranReadSurahs: []
    }));
  };

  const completeKhatmah = () => {
    setState(prev => ({
      ...prev,
      completedKhatmahs: (prev.completedKhatmahs || 0) + 1,
      quranReadPages: [],
      quranReadSurahs: [],
      khatmah: {
        active: false,
        startDate: '',
        targetDays: 30,
        lastPageRead: 0,
      }
    }));
  };

  const updateUserLocation = (location: { lat: number; lon: number; manual: boolean }) => {
    setState(prev => ({ ...prev, userLocation: location }));
  };

  const updateMuteStatus = (isMuted: boolean) => {
    setState(prev => ({ ...prev, isMuted }));
  };

  const unlockAchievement = (id: string) => {
    setState(prev => {
      const achievement = prev.achievements.find(a => a.id === id);
      if (achievement && !achievement.isUnlocked) {
        return {
          ...prev,
          achievements: prev.achievements.map(a => 
            a.id === id ? { ...a, isUnlocked: true, unlockedAt: new Date().toISOString() } : a
          )
        };
      }
      return prev;
    });
  };

  const resetData = async () => {
    if (window.confirm('هل أنت متأكد من رغبتك في إعادة تعيين جميع البيانات؟ لا يمكن التراجع عن هذا الإجراء.')) {
      try {
        const freshState = JSON.parse(JSON.stringify(defaultState));
        localStorage.removeItem('thakkir_state');
        if (user && db) {
          await setDoc(doc(db, 'users', user.uid), cleanData(freshState));
        }
        setState(freshState);
        setTimeout(() => {
          window.location.reload();
        }, 100);
      } catch (error) {
        console.error("Error resetting data:", error);
        alert("حدث خطأ أثناء إعادة تعيين البيانات. يرجى المحاولة مرة أخرى.");
      }
    }
  };

  const resetAllQuranPages = () => {
    setState(prev => ({ ...prev, quranReadPages: [] }));
  };

  const resetAllQuranSurahs = () => {
    setState(prev => ({ ...prev, quranReadSurahs: [] }));
  };

  const resetEntireQuranProgress = () => {
    setState(prev => ({ 
      ...prev, 
      quranReadPages: [], 
      quranReadSurahs: [], 
      khatmah: { active: false, startDate: '', targetDays: 30, lastPageRead: 0 } 
    }));
  };

  const toggleTheme = () => {
    setState(prev => {
      const newTheme = prev.theme === 'light' ? 'dark' : 'light';
      if (newTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return { ...prev, theme: newTheme };
    });
  };

  const setNavVisible = (visible: boolean) => {
    setState(prev => ({ ...prev, isNavVisible: visible }));
  };

  // Apply theme on mount
  useEffect(() => {
    if (state.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.theme]);

  // Automatic achievement checking
  useEffect(() => {
    const prayersList = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
    const allFardCompletedToday = prayersList.every(p => state.dailyPrayers[p]?.fard);
    const allFardMasjidToday = prayersList.every(p => state.dailyPrayers[p]?.fard && state.dailyPrayers[p]?.location === 'masjid');

    const currentPrayerStreak = (state.prayerStreak || 0) + (allFardCompletedToday ? 1 : 0);
    const currentMasjidStreak = (state.masjidStreak || 0) + (allFardMasjidToday ? 1 : 0);

    if (currentPrayerStreak >= 30) unlockAchievement('prayer_streak_30');
    if (currentPrayerStreak >= 365) unlockAchievement('prayer_streak_365');
    if (currentMasjidStreak >= 7) unlockAchievement('prayer_masjid_7');
    if (currentMasjidStreak >= 30) unlockAchievement('prayer_masjid_30');

    const totalTasbeehs = (Object.values(state.sebhaProgress || {}) as number[]).reduce((a, b) => a + b, 0);
    if (totalTasbeehs >= 5000) unlockAchievement('tasbeeh_5000');
    if (totalTasbeehs >= 50000) unlockAchievement('tasbeeh_50000');

    const currentKhatmahs = (state.completedKhatmahs || 0) + (state.quranReadPages?.length >= 604 ? 1 : 0);
    if (currentKhatmahs >= 1) unlockAchievement('khatmah_1');
    if (currentKhatmahs >= 5) unlockAchievement('khatmah_5');

  }, [state.points, state.dailyPrayers, state.quranReadPages, state.tasks, state.prayerStreak, state.masjidStreak, state.sebhaProgress, state.completedKhatmahs]);

  return (
    <AppContext.Provider value={{ 
      state, updatePrayers, updateExtraPrayer, addPoints, setQuranBookmark, 
      addTask, updateTaskProgress, deleteTask,
      updateSebhaProgress, updatePostPrayerProgress, completePostPrayerAdhkar, markMorningAdhkarCompleted, markEveningAdhkarCompleted,
      markQuranPageRead, markQuranSurahRead, incrementDailyQuranPages, updatePreferredReciter, updateKhatmah, cancelKhatmah, completeKhatmah, updateUserLocation,
      updateMuteStatus, unlockAchievement, resetData, resetAllQuranPages, resetAllQuranSurahs, resetEntireQuranProgress, toggleTheme, setNavVisible,
      updatePrayerProfile, logMadeUpPrayer, toggleStrugglingMode, resolveStreakGrace
    }}>
      {children}
    </AppContext.Provider>
  );
};