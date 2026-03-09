import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { LogIn, LogOut, ShieldCheck, User, MapPin, Compass, Navigation, RefreshCw, X, BarChart2, ArrowUp } from 'lucide-react';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'motion/react';
import { Statistics } from '../components/Statistics';
import { Badges } from '../components/Badges';
import { useQibla } from '../hooks/useQibla';
import { useLocation } from '../hooks/useLocation';
import { LEVELS } from '../constants/levels';

export const Profile: React.FC = () => {
  const { state, updateUserLocation, resetData } = useAppContext();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'stats'>('overview');

  const { isFetching: fetchingLocation, getCurrentLocation } = useLocation();
  const {
    qiblaAngle,
    locationName,
    compassHeading,
    hasSensorData,
    isCompassActive,
    isAbsolute,
    setIsCompassActive,
    requestCompassPermission
  } = useQibla(state.userLocation);

  const handleOpenCompass = async () => {
    // Request compass permission first to ensure it's triggered by a user action
    const granted = await requestCompassPermission();
    if (!granted) {
      alert('يجب السماح بالوصول إلى مستشعرات الجهاز لاستخدام البوصلة');
      return;
    }

    // Then update location automatically for maximum accuracy
    try {
      const loc = await getCurrentLocation();
      updateUserLocation({ ...loc, manual: false });
    } catch (err) {
      console.error('Silent location update failed', err);
    }
  };

  const handleAutoLocation = async () => {
    try {
      const loc = await getCurrentLocation();
      updateUserLocation({ ...loc, manual: false });
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleLogin = async () => {
    if (!auth) {
      alert('خدمة تسجيل الدخول غير متاحة حالياً.');
      return;
    }
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      console.error("Error logging in", error);
      if (error.code === 'auth/unauthorized-domain') {
        alert('حدث خطأ: النطاق غير مصرح به.\n\nيرجى إضافة هذا الرابط إلى قائمة النطاقات المصرح بها (Authorized Domains) في إعدادات Firebase Authentication.');
      } else {
        alert(`حدث خطأ أثناء تسجيل الدخول: ${error.message || 'يرجى المحاولة مرة أخرى.'}`);
      }
    }
  };

  const handleLogout = async () => {
    if (auth) {
      try {
        await signOut(auth);
        localStorage.removeItem('thakkir_state');
        window.location.reload();
      } catch (error) {
        console.error("Error signing out", error);
      }
    }
  };

  const currentLevelIndex = LEVELS.findIndex(l => l.id === state.level);
  const currentLevel = LEVELS[currentLevelIndex];
  const nextLevel = LEVELS[currentLevelIndex + 1];
  
  const progressToNext = nextLevel 
    ? Math.min(100, Math.max(0, ((state.points - currentLevel.threshold) / (nextLevel.threshold - currentLevel.threshold)) * 100))
    : 100;

  return (
    <div className="p-6 space-y-8 pb-24">
      <header className="flex flex-col gap-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold font-serif text-teal-800 dark:text-teal-300">حسابي</h1>
          {user ? (
            <button onClick={handleLogout} className="p-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500">
              <LogOut className="w-5 h-5" />
            </button>
          ) : (
            <button onClick={handleLogin} className="flex items-center gap-2 px-4 py-2 rounded-full bg-teal-600 text-white font-medium text-sm hover:bg-teal-700 transition-colors">
              <LogIn className="w-4 h-4" />
              تسجيل الدخول
            </button>
          )}
        </div>

        <div className="flex p-1 bg-stone-100 dark:bg-stone-800 rounded-2xl">
          <button
            onClick={() => setActiveTab('overview')}
            className={clsx(
              "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all",
              activeTab === 'overview' 
                ? "bg-white dark:bg-stone-700 text-teal-600 dark:text-teal-400 shadow-sm" 
                : "text-stone-500 hover:text-stone-700 dark:hover:text-stone-300"
            )}
          >
            <User className="w-4 h-4" />
            نظرة عامة
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={clsx(
              "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all",
              activeTab === 'stats' 
                ? "bg-white dark:bg-stone-700 text-teal-600 dark:text-teal-400 shadow-sm" 
                : "text-stone-500 hover:text-stone-700 dark:hover:text-stone-300"
            )}
          >
            <BarChart2 className="w-4 h-4" />
            الإحصائيات
          </button>
        </div>
      </header>

      {activeTab === 'overview' ? (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Profile Card */}
          <section className="bg-white dark:bg-stone-900 rounded-3xl p-6 shadow-sm border border-stone-100 dark:border-stone-800 relative overflow-hidden">
        {/* Decorative background */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-teal-50 dark:bg-teal-900/20 rounded-bl-full -z-10"></div>
        
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center overflow-hidden border-2 border-white dark:border-stone-900 shadow-md">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <User className="w-8 h-8 text-stone-400" />
            )}
          </div>
          <div>
            <h2 className="text-xl font-bold text-stone-800 dark:text-stone-200">
              {user ? user.displayName || 'مستخدم' : 'زائر'}
            </h2>
            <p className="text-sm text-stone-500 dark:text-stone-400 flex items-center gap-1">
              {user ? (
                <><ShieldCheck className="w-4 h-4 text-teal-500" /> حساب متزامن</>
              ) : (
                'سجل دخولك لحفظ تقدمك'
              )}
            </p>
          </div>
        </div>

        {/* Level & Points */}
        <div className="space-y-4">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-sm text-stone-500 mb-1">المستوى الحالي</p>
              <div className={clsx("inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold", currentLevel.color)}>
                <currentLevel.icon className="w-4 h-4" />
                {currentLevel.name}
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-stone-500 mb-1">النقاط</p>
              <p className="text-3xl font-bold font-mono text-teal-600 dark:text-teal-400">{state.points.toLocaleString()}</p>
            </div>
          </div>

          {nextLevel && (
            <div className="space-y-2 pt-4 border-t border-stone-100 dark:border-stone-800">
              <div className="flex justify-between text-xs text-stone-500">
                <span>التقدم نحو {nextLevel.name}</span>
                <span>{(nextLevel.threshold - state.points).toLocaleString()} نقطة متبقية</span>
              </div>
              <div className="h-2 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-teal-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressToNext}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      <Badges />

      {/* Location & Qibla Section */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold font-serif text-stone-800 dark:text-stone-200">الموقع والقبلة</h3>
        
        <div className="bg-white dark:bg-stone-900 rounded-3xl p-6 shadow-sm border border-stone-100 dark:border-stone-800 space-y-6">
          <button 
            onClick={handleAutoLocation}
            disabled={fetchingLocation}
            className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 font-bold hover:bg-teal-100 transition-colors"
          >
            {fetchingLocation ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Navigation className="w-5 h-5" />}
            تحديث الموقع الحالي
          </button>

          {state.userLocation && (
            <div className="flex items-center justify-between p-4 bg-stone-50 dark:bg-stone-950 rounded-2xl border border-stone-100 dark:border-stone-800">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-teal-100 dark:bg-teal-900/30 rounded-full">
                  <MapPin className="w-5 h-5 text-teal-600" />
                </div>
                <div>
                  <p className="text-xs text-stone-500">موقعك الحالي</p>
                  <p className="text-sm font-bold text-stone-800 dark:text-stone-200">
                    {locationName || `${state.userLocation.lat.toFixed(4)}, ${state.userLocation.lon.toFixed(4)}`}
                  </p>
                </div>
              </div>
            </div>
          )}

          {qiblaAngle !== null && (
            <button 
              onClick={handleOpenCompass}
              className="w-full p-6 bg-stone-800 dark:bg-stone-950 rounded-3xl text-white flex items-center justify-between shadow-inner hover:bg-stone-700 transition-colors text-right"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 bg-stone-700 dark:bg-stone-800 rounded-2xl">
                  <Compass className="w-8 h-8 text-teal-400" />
                </div>
                <div>
                  <h4 className="font-bold text-lg">اتجاه القبلة</h4>
                  <p className="text-xs text-stone-400 font-mono">اضغط لفتح البوصلة</p>
                </div>
              </div>
              <div className="w-12 h-12 rounded-full border-2 border-stone-600 flex items-center justify-center">
                <Navigation className="w-5 h-5 text-teal-400 -rotate-45" />
              </div>
            </button>
          )}
        </div>
      </section>

      {/* Levels List */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold font-serif text-stone-800 dark:text-stone-200">المستويات</h3>
        <div className="space-y-3">
          {LEVELS.map((level) => {
            const isUnlocked = state.points >= level.threshold;
            const isCurrent = level.id === state.level;
            
            return (
              <div 
                key={level.id}
                className={clsx(
                  "flex items-center justify-between p-4 rounded-2xl border transition-all",
                  isUnlocked 
                    ? "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 shadow-sm" 
                    : "bg-stone-50 dark:bg-stone-950/50 border-stone-100 dark:border-stone-800/50 opacity-60"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={clsx("p-3 rounded-full", isUnlocked ? level.color : "bg-stone-200 dark:bg-stone-800 text-stone-400")}>
                    <level.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className={clsx("font-bold text-lg", isUnlocked ? "text-stone-800 dark:text-stone-200" : "text-stone-500")}>
                      {level.name}
                    </h4>
                    <p className="text-xs text-stone-500 font-mono">{level.threshold} نقطة</p>
                  </div>
                </div>
                {isCurrent && (
                  <span className="text-xs font-bold text-teal-600 dark:text-teal-400 bg-teal-100 dark:bg-teal-900/30 px-2 py-1 rounded-md">
                    الحالي
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Reset Data Button */}
      <div className="pt-8 border-t border-stone-100 dark:border-stone-800">
        <button 
          onClick={resetData}
          className="w-full p-4 rounded-2xl border border-red-200 dark:border-red-900/30 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors font-bold text-sm flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          إعادة تعيين جميع البيانات
        </button>
        <p className="text-center text-xs text-stone-400 mt-2">
          سيتم حذف جميع البيانات والتقدم والبدء من جديد. لا يمكن التراجع عن هذا الإجراء.
        </p>
      </div>

      {/* Qibla Compass Modal */}
      <AnimatePresence>
        {isCompassActive && qiblaAngle !== null && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-stone-900 w-full max-w-md rounded-[3rem] shadow-2xl overflow-hidden p-8 flex flex-col items-center relative border border-stone-800"
            >
              <button 
                onClick={() => setIsCompassActive(false)}
                className="absolute top-6 right-6 p-2 bg-stone-800 rounded-full text-stone-400 hover:text-white transition-colors z-10"
              >
                <X className="w-6 h-6" />
              </button>
              
              <h3 className="text-2xl font-bold font-serif text-white mb-2 mt-4">اتجاه القبلة</h3>
              <p className="text-stone-400 text-sm mb-12 text-center px-4" dir="rtl">
                {hasSensorData 
                  ? "ضع الهاتف بشكل مسطح وقم بتدويره حتى يتطابق المسجد مع السهم العلوي" 
                  : "جاري البحث عن مستشعر البوصلة... (تأكد من استخدام هاتف محمول وتفعيل الموقع)"}
                {hasSensorData && !isAbsolute && (
                  <span className="block text-amber-500 mt-2 text-xs">
                    تنبيه: البوصلة قد تحتاج لمعايرة. قم بتحريك الهاتف بشكل رقم 8 في الهواء.
                  </span>
                )}
              </p>

              <div className="relative w-64 h-64 flex items-center justify-center mb-8">
                {/* Compass Outer Ring */}
                <div className="absolute inset-0 rounded-full border-4 border-stone-800 shadow-inner"></div>
                
                {/* Rotating Compass Dial */}
                <div 
                  className="absolute inset-0"
                  style={{ transform: `rotate(${-compassHeading}deg)` }}
                >
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 text-red-500 font-bold text-sm">N</div>
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-stone-500 font-bold text-sm">S</div>
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-500 font-bold text-sm">E</div>
                  <div className="absolute left-2 top-1/2 -translate-y-1/2 text-stone-500 font-bold text-sm">W</div>
                  
                  {/* Qibla Target Marker (Mosque) */}
                  <div 
                    className="absolute inset-0"
                    style={{ transform: `rotate(${qiblaAngle}deg)` }}
                  >
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 flex flex-col items-center">
                      <div className="w-12 h-12 bg-teal-500 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(20,184,166,0.4)]">
                        <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                          <path d="M12 2l-5 5v15h10V7z" />
                          <path d="M12 2v5" />
                          <path d="M9 22v-6h6v6" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Phone/User Indicator (Always points up) */}
                <div className="w-16 h-16 bg-stone-800 rounded-full flex items-center justify-center z-10 border-2 border-stone-700 shadow-lg">
                  <ArrowUp className="w-8 h-8 text-white" />
                </div>
              </div>
              
              {/* Accuracy indicator */}
              <div className="flex items-center gap-2 text-teal-400 bg-teal-900/30 px-4 py-2 rounded-full">
                <Compass className="w-4 h-4" />
                <span className="text-sm font-bold font-mono">
                  {Math.abs(qiblaAngle - compassHeading) < 10 || Math.abs(qiblaAngle - compassHeading) > 350 
                    ? 'أنت في الاتجاه الصحيح!' 
                    : 'قم بالدوران...'}
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
        </div>
      ) : (
        <Statistics />
      )}
    </div>
  );
};
