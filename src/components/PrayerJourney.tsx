import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppContext } from '../context/AppContext';
import { Leaf, Droplets, AlertCircle, CheckCircle2, ChevronRight, Info, ShieldAlert, Heart, Sprout, TreeDeciduous } from 'lucide-react';
import clsx from 'clsx';

export const PrayerJourney: React.FC = () => {
  const { state, updatePrayerProfile, logMadeUpPrayer } = useAppContext();
  const profile = state.prayerProfile || {} as any;
  const missedPrayers = profile.missedPrayers || {
    enabled: false,
    totalMissed: 0,
    totalMadeUp: 0,
    age: 20,
    consistentYears: 0,
  };
  
  const [showSetup, setShowSetup] = useState(!profile.hasSetup);
  const [age, setAge] = useState(missedPrayers.age || 20);
  const [consistentYears, setConsistentYears] = useState(missedPrayers.consistentYears || 0);
  const [mode, setMode] = useState<'regular' | 'struggling' | 'beginner'>(profile.mode || 'regular');
  const [journeyLevel, setJourneyLevel] = useState<1 | 2 | 3>(profile.journeyLevel || 3);
  const [targetPrayers, setTargetPrayers] = useState<string[]>(profile.targetPrayers || ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']);
  
  const [showMakeUpModal, setShowMakeUpModal] = useState(false);
  const [makeUpCount, setMakeUpCount] = useState(1);

  // Calculate missed prayers
  // Assume puberty at 10 years old for calculation purposes
  const pubertyAge = 10;
  const yearsObligated = Math.max(0, age - pubertyAge);
  const yearsMissed = Math.max(0, yearsObligated - consistentYears);
  const estimatedMissedPrayers = yearsMissed * 365 * 5;

  const handleSetupComplete = () => {
    updatePrayerProfile({
      hasSetup: true,
      mode,
      journeyLevel: mode === 'regular' ? 3 : journeyLevel,
      targetPrayers: mode === 'regular' ? ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] : targetPrayers,
      missedPrayers: {
        ...missedPrayers,
        enabled: mode !== 'regular',
        age,
        consistentYears,
        totalMissed: estimatedMissedPrayers,
        totalMadeUp: missedPrayers.totalMadeUp || 0
      }
    });
    setShowSetup(false);
  };

  const toggleTargetPrayer = (prayerId: string) => {
    setTargetPrayers(prev => {
      if (prev.includes(prayerId)) {
        if (prev.length === 1) return prev; // Must have at least one
        return prev.filter(p => p !== prayerId);
      }
      if (journeyLevel === 1 && prev.length >= 1) return [prayerId]; // Only 1 allowed
      if (journeyLevel === 2 && prev.length >= 3) return prev; // Max 3 allowed
      return [...prev, prayerId];
    });
  };

  const handleMakeUpSubmit = () => {
    logMadeUpPrayer(makeUpCount);
    setShowMakeUpModal(false);
    setMakeUpCount(1);
    
    // Boost plant health slightly when making up prayers
    const currentHealth = profile.plantHealth ?? 100;
    if (currentHealth < 100) {
      updatePrayerProfile({ plantHealth: Math.min(100, currentHealth + (makeUpCount * 0.5)) });
    }
  };

  // Determine plant state based on health
  const getPlantState = () => {
    const health = profile.plantHealth ?? 100;
    if (health >= 80) return { icon: TreeDeciduous, color: 'text-emerald-500', bg: 'bg-emerald-100 dark:bg-emerald-900/30', message: 'شجرة إيمانك مزدهرة ومثمرة' };
    if (health >= 40) return { icon: Sprout, color: 'text-teal-500', bg: 'bg-teal-100 dark:bg-teal-900/30', message: 'نبتتك تنمو، استمر في سقايتها بالصلاة' };
    if (health > 0) return { icon: Leaf, color: 'text-amber-500', bg: 'bg-amber-100 dark:bg-amber-900/30', message: 'نبتتك ذابلة قليلاً، تحتاج لماء الصلاة لتنتعش' };
    return { icon: Leaf, color: 'text-stone-400', bg: 'bg-stone-100 dark:bg-stone-800', message: 'نبتتك تنتظر قطرة ماء لتعود للحياة' };
  };

  const plantState = getPlantState();
  const PlantIcon = plantState.icon;

  if (showSetup) {
    return (
      <div className="p-6 space-y-6 max-w-md mx-auto">
        <div className="text-center space-y-2 mb-8">
          <div className="w-16 h-16 bg-teal-100 dark:bg-teal-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8 text-teal-600" />
          </div>
          <h2 className="text-2xl font-bold font-serif text-stone-800 dark:text-stone-200">رحلة الصلاة</h2>
          <p className="text-stone-500 text-sm">نريد أن نساعدك في بناء علاقة قوية ومستدامة مع الصلاة، بدون أحكام أو تأنيب.</p>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <label className="block font-bold text-stone-700 dark:text-stone-300">كيف تصف علاقتك بالصلاة حالياً؟</label>
            
            <button
              onClick={() => setMode('regular')}
              className={clsx(
                "w-full p-4 rounded-2xl border-2 text-right transition-all",
                mode === 'regular' ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20" : "border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900"
              )}
            >
              <div className="font-bold text-stone-800 dark:text-stone-200">منتظم والحمد لله</div>
              <div className="text-xs text-stone-500 mt-1">أصلي الفروض الخمسة في وقتها غالباً</div>
            </button>

            <button
              onClick={() => setMode('struggling')}
              className={clsx(
                "w-full p-4 rounded-2xl border-2 text-right transition-all",
                mode === 'struggling' ? "border-amber-500 bg-amber-50 dark:bg-amber-900/20" : "border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900"
              )}
            >
              <div className="font-bold text-stone-800 dark:text-stone-200">أصلي وأقطع</div>
              <div className="text-xs text-stone-500 mt-1">أحاول الانتظام لكن تفوتني بعض الصلوات أو الأيام</div>
            </button>

            <button
              onClick={() => setMode('beginner')}
              className={clsx(
                "w-full p-4 rounded-2xl border-2 text-right transition-all",
                mode === 'beginner' ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20" : "border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900"
              )}
            >
              <div className="font-bold text-stone-800 dark:text-stone-200">أجد صعوبة كبيرة في البدء</div>
              <div className="text-xs text-stone-500 mt-1">أحتاج لمساعدة للبدء بخطوات صغيرة جداً</div>
            </button>
          </div>

          {(mode === 'struggling' || mode === 'beginner') && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-6 bg-stone-50 dark:bg-stone-800/50 p-5 rounded-3xl border border-stone-200 dark:border-stone-700"
            >
              <div className="space-y-3">
                <label className="block text-sm font-bold mb-2 text-stone-700 dark:text-stone-300">نظام رحلة الصعود (التدرج الذكي)</label>
                <p className="text-xs text-stone-500 mb-4">اختر المستوى الذي يناسبك الآن. سنركز على هذه الصلوات فقط حتى تعتاد عليها، ثم نزيدها تدريجياً.</p>
                
                <div className="grid grid-cols-1 gap-3">
                  <button
                    onClick={() => { setJourneyLevel(1); setTargetPrayers(['maghrib']); }}
                    className={clsx(
                      "p-3 rounded-xl border-2 text-right transition-all",
                      journeyLevel === 1 ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20" : "border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900"
                    )}
                  >
                    <div className="font-bold text-stone-800 dark:text-stone-200">مستوى البداية (صلاة واحدة)</div>
                    <div className="text-xs text-stone-500 mt-1">اختر صلاة واحدة يسهل عليك أداؤها (مثل المغرب)</div>
                  </button>
                  
                  <button
                    onClick={() => { setJourneyLevel(2); setTargetPrayers(['dhuhr', 'asr']); }}
                    className={clsx(
                      "p-3 rounded-xl border-2 text-right transition-all",
                      journeyLevel === 2 ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20" : "border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900"
                    )}
                  >
                    <div className="font-bold text-stone-800 dark:text-stone-200">مستوى التثبيت (صلاتين أو ثلاث)</div>
                    <div className="text-xs text-stone-500 mt-1">ركز على الصلوات النهارية مثلاً</div>
                  </button>

                  <button
                    onClick={() => { setJourneyLevel(3); setTargetPrayers(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']); }}
                    className={clsx(
                      "p-3 rounded-xl border-2 text-right transition-all",
                      journeyLevel === 3 ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20" : "border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900"
                    )}
                  >
                    <div className="font-bold text-stone-800 dark:text-stone-200">الصلوات الخمس</div>
                    <div className="text-xs text-stone-500 mt-1">أنا مستعد للمحافظة على جميع الصلوات</div>
                  </button>
                </div>
              </div>

              {journeyLevel !== 3 && (
                <div className="space-y-3 pt-4 border-t border-stone-200 dark:border-stone-700">
                  <label className="block text-sm font-bold mb-2 text-stone-700 dark:text-stone-300">
                    اختر {journeyLevel === 1 ? 'الصلاة التي' : 'الصلوات التي'} ستركز عليها:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'fajr', name: 'الفجر' },
                      { id: 'dhuhr', name: 'الظهر' },
                      { id: 'asr', name: 'العصر' },
                      { id: 'maghrib', name: 'المغرب' },
                      { id: 'isha', name: 'العشاء' }
                    ].map(p => (
                      <button
                        key={p.id}
                        onClick={() => toggleTargetPrayer(p.id)}
                        className={clsx(
                          "px-4 py-2 rounded-full text-sm font-bold transition-colors",
                          targetPrayers.includes(p.id) 
                            ? "bg-teal-600 text-white" 
                            : "bg-white dark:bg-stone-900 text-stone-600 border border-stone-200 dark:border-stone-700"
                        )}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-stone-200 dark:border-stone-700">
                <div className="flex items-start gap-3 mb-4">
                  <Info className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                    لحساب الصلوات الفائتة ومساعدتك في قضائها تدريجياً، نحتاج لبعض المعلومات البسيطة. (يُحسب التكليف تقريبياً من سن 10 سنوات).
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold mb-2 text-stone-700 dark:text-stone-300">عمرك الحالي</label>
                    <input 
                      type="number" 
                      min="10" max="120"
                      value={age}
                      onChange={e => setAge(parseInt(e.target.value) || 20)}
                      className="w-full p-3 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 focus:outline-none focus:border-teal-500 text-center text-lg font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold mb-2 text-stone-700 dark:text-stone-300">كم سنة تقريباً كنت منتظماً فيها؟</label>
                    <input 
                      type="number" 
                      min="0" max={Math.max(0, age - 10)}
                      value={consistentYears}
                      onChange={e => setConsistentYears(parseInt(e.target.value) || 0)}
                      className="w-full p-3 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 focus:outline-none focus:border-teal-500 text-center text-lg font-bold"
                    />
                  </div>
                </div>

                <p className="text-xs text-stone-500 text-center leading-relaxed mt-4">
                  سنقوم بحساب عدد تقريبي للصلوات الفائتة بناءً على عمرك وسنوات انتظامك، وسنساعدك على قضائها بالتدريج.
                  <br/>
                  <span className="font-bold text-amber-600 mt-2 block">السنن الرواتب تجبر النقص بإذن الله.</span>
                </p>
              </div>
            </motion.div>
          )}

          <button 
            onClick={handleSetupComplete}
            className="w-full py-4 bg-teal-600 hover:bg-teal-700 text-white rounded-2xl font-bold text-lg transition-colors shadow-lg shadow-teal-500/20"
          >
            بدء الرحلة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Plant Status Card */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl p-6 border border-stone-100 dark:border-stone-800 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-teal-50 dark:bg-teal-900/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
        
        <div className="flex items-center justify-between mb-6 relative z-10">
          <div>
            <h2 className="text-xl font-bold font-serif text-stone-800 dark:text-stone-200">شجرة الإيمان</h2>
            <p className="text-sm text-stone-500 mt-1">{plantState.message}</p>
          </div>
          <button 
            onClick={() => setShowSetup(true)}
            className="text-xs text-teal-600 bg-teal-50 dark:bg-teal-900/30 px-3 py-1.5 rounded-full font-bold"
          >
            تعديل الرحلة
          </button>
        </div>

        <div className="flex flex-col items-center justify-center py-6">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={clsx("w-32 h-32 rounded-full flex items-center justify-center mb-4 relative", plantState.bg)}
          >
            <PlantIcon className={clsx("w-16 h-16", plantState.color)} />
            
            {/* Health indicator ring */}
            <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="4" className="text-stone-200 dark:text-stone-700 opacity-50" />
              <circle 
                cx="50" cy="50" r="48" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="4" 
                strokeDasharray={`${profile.plantHealth * 3}, 300`}
                className={plantState.color} 
                strokeLinecap="round" 
              />
            </svg>
          </motion.div>
          <div className="text-2xl font-bold text-stone-800 dark:text-stone-200">{Math.round(profile.plantHealth)}%</div>
          <div className="text-xs text-stone-500 uppercase tracking-wider">مستوى الحيوية</div>
        </div>
      </div>

      {/* Missed Prayers Section */}
      {profile.missedPrayers.enabled && (
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-3xl p-6 border border-amber-100 dark:border-amber-800/30 shadow-sm">
          <div className="flex items-start gap-4 mb-6">
            <div className="p-3 bg-amber-100 dark:bg-amber-900/50 rounded-2xl shrink-0">
              <ShieldAlert className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-amber-900 dark:text-amber-100">قضاء الفوائت</h3>
              <p className="text-sm text-amber-700/80 dark:text-amber-300/80 mt-1 leading-relaxed">
                قال العلماء أن من فاتته صلوات كثيرة يمكنه قضاؤها مع كل صلاة حاضرة، أو الإكثار من السنن الرواتب بنية الجبر.
              </p>
            </div>
          </div>

          <div className="bg-white/60 dark:bg-stone-900/60 p-4 rounded-2xl text-center mb-6">
            <div className="text-xs text-stone-500 mb-1">ما تم قضاؤه حتى الآن</div>
            <div className="text-3xl font-bold text-emerald-600">
              {profile.missedPrayers.totalMadeUp.toLocaleString()} <span className="text-sm text-stone-500 font-normal">صلاة</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-xs mb-2">
              <span className="text-amber-700 font-bold">التقدم</span>
              <span className="text-amber-700 font-bold">
                {((profile.missedPrayers.totalMadeUp / Math.max(1, profile.missedPrayers.totalMissed)) * 100).toFixed(2)}%
              </span>
            </div>
            <div className="h-3 bg-amber-200/50 dark:bg-amber-900/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-amber-500 rounded-full transition-all duration-1000"
                style={{ width: `${Math.min(100, (profile.missedPrayers.totalMadeUp / Math.max(1, profile.missedPrayers.totalMissed)) * 100)}%` }}
              />
            </div>
          </div>

          <button 
            onClick={() => setShowMakeUpModal(true)}
            className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
          >
            <Droplets className="w-5 h-5" />
            سجل قضاء صلاة
          </button>
        </div>
      )}

      {/* Make Up Modal */}
      <AnimatePresence>
        {showMakeUpModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-stone-900 rounded-3xl p-6 w-full max-w-sm shadow-2xl"
            >
              <h3 className="text-xl font-bold font-serif mb-2">تسجيل قضاء</h3>
              <p className="text-stone-500 text-sm mb-6">كم صلاة قمت بقضائها الآن؟ (سواء كصلاة فائتة أو سنن بنية الجبر)</p>
              
              <div className="flex items-center justify-center gap-6 mb-8">
                <button 
                  onClick={() => setMakeUpCount(Math.max(1, makeUpCount - 1))}
                  className="w-12 h-12 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-600 hover:bg-stone-200 transition-colors text-xl font-bold"
                >
                  -
                </button>
                <div className="text-4xl font-bold text-teal-600 w-16 text-center">
                  {makeUpCount}
                </div>
                <button 
                  onClick={() => setMakeUpCount(makeUpCount + 1)}
                  className="w-12 h-12 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-600 hover:bg-stone-200 transition-colors text-xl font-bold"
                >
                  +
                </button>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setShowMakeUpModal(false)}
                  className="flex-1 py-3 bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 rounded-xl font-bold transition-colors"
                >
                  إلغاء
                </button>
                <button 
                  onClick={handleMakeUpSubmit}
                  className="flex-1 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold transition-colors"
                >
                  تسجيل
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
