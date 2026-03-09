import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, CheckCircle2, RotateCcw, ArrowRight } from 'lucide-react';
import clsx from 'clsx';

const getPostPrayerAdhkar = (prayerId: string) => {
  const isFajrOrMaghrib = prayerId === 'fajr' || prayerId === 'maghrib';
  const isFajr = prayerId === 'fajr';

  const list = [
    { id: 'astaghfirullah', text: 'أَسْتَغْفِرُ اللَّهَ', target: 3 },
    { id: 'allahumma_antas_salam', text: 'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ.', target: 1 },
    { id: 'la_ilaha_illallah_1', text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.', target: 1 },
    { id: 'allahumma_la_mani', text: 'اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ.', target: 1 },
    { id: 'la_ilaha_illallah_2', text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ، لَا إِلَهَ إِلَّا اللَّهُ، وَلَا نَعْبُدُ إِلَّا إِيَّاهُ، لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ، لَا إِلَهَ إِلَّا اللَّهُ مُخْلِصِينَ لَهُ الدِّينَ وَلَوْ كَرِهَ الْكَافِرُونَ.', target: 1 },
    { id: 'subhanallah', text: 'سُبْحَانَ اللَّهِ', target: 33 },
    { id: 'alhamdulillah', text: 'الْحَمْدُ لِلَّهِ', target: 33 },
    { id: 'allahuakbar', text: 'اللَّهُ أَكْبَرُ', target: 33 },
    { id: 'la_ilaha_illallah_3', text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.', target: 1 },
    { id: 'allahumma_inni_aouthu', text: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْجُبْنِ، وَأَعُوذُ بِكَ أَنْ أُرَدَّ إِلَى أَرْذَلِ الْعُمُرِ، وَأَعُوذُ مِنْ فِتْنَةِ الدُّنْيَا، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ.', target: 1 },
    { id: 'allahumma_ainni', text: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ.', target: 1 },
    { id: 'rabbi_qini', text: 'رَبِّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ.', target: 1 },
    { id: 'surah_ikhlas', text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ ۝', target: isFajrOrMaghrib ? 3 : 1 },
    { id: 'surah_falaq', text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ ۝', target: isFajrOrMaghrib ? 3 : 1 },
    { id: 'surah_nas', text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ ۝', target: isFajrOrMaghrib ? 3 : 1 },
    { id: 'ayat_alkursi', text: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ.', target: 1 },
  ];

  if (isFajrOrMaghrib) {
    list.push({ id: 'la_ilaha_illallah_10', text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، يُحْيِي وَيُمِيتُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.', target: 10 });
  }

  if (isFajr) {
    list.push({ id: 'allahumma_inni_asaluka', text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا.', target: 1 });
  }

  return list;
};

const prayerNames: Record<string, string> = {
  fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء'
};

export const PostPrayerAdhkar: React.FC = () => {
  const { prayerId } = useParams<{ prayerId: string }>();
  const navigate = useNavigate();
  const { state, updatePostPrayerProgress, completePostPrayerAdhkar, addPoints } = useAppContext();
  
  const postPrayerList = React.useMemo(() => getPostPrayerAdhkar(prayerId || ''), [prayerId]);

  // Find the first incomplete dhikr to start with
  const [currentIndex, setCurrentIndex] = useState(() => {
    if (!prayerId) return 0;
    const progress = state.postPrayerProgress?.[prayerId] || {};
    const list = getPostPrayerAdhkar(prayerId);
    const firstIncomplete = list.findIndex(d => (progress[d.id] || 0) < d.target);
    return firstIncomplete === -1 ? 0 : firstIncomplete;
  });
  
  const [direction, setDirection] = useState(0);
  const [showCompletion, setShowCompletion] = useState(false);

  if (!prayerId || !prayerNames[prayerId]) return null;

  const progress = state.postPrayerProgress?.[prayerId] || {};
  const currentDhikr = postPrayerList[currentIndex];
  const currentCount = currentDhikr ? (progress[currentDhikr.id] || 0) : 0;
  const isCompleted = currentDhikr ? (currentCount >= currentDhikr.target) : false;
  
  // Check if the entire set is done
  const isAllDone = postPrayerList.every(d => (progress[d.id] || 0) >= d.target);

  useEffect(() => {
    if (isAllDone && !showCompletion) {
       // If we just finished everything, show completion screen
       // But only if we are at the end of the list or explicitly triggered
       if (currentIndex === postPrayerList.length - 1 && isCompleted) {
         setTimeout(() => setShowCompletion(true), 500);
       }
    }
  }, [isAllDone, currentIndex, isCompleted]);

  const handleTap = () => {
    if (!currentDhikr) return;
    
    // If already completed, just move to next if available
    if (isCompleted) {
      if (currentIndex < postPrayerList.length - 1) {
        setDirection(1);
        setCurrentIndex(prev => prev + 1);
      } else if (isAllDone) {
        setShowCompletion(true);
      }
      return;
    }

    if (currentCount < currentDhikr.target) {
      const newCount = currentCount + 1;
      updatePostPrayerProgress(prayerId, currentDhikr.id, newCount);
      
      // Add 1 point for every single adhkar tap
      addPoints(1);

      if (newCount === currentDhikr.target) {
        if (navigator.vibrate) navigator.vibrate([50, 50, 50]);
        
        // Check if all adhkar will be done after this update
        const allWillBeDone = postPrayerList.every(d => {
          if (d.id === currentDhikr.id) return newCount >= d.target;
          return (progress[d.id] || 0) >= d.target;
        });

        if (allWillBeDone) {
           completePostPrayerAdhkar(prayerId);
           setTimeout(() => setShowCompletion(true), 800);
        } else if (currentIndex < postPrayerList.length - 1) {
           // Auto-advance
           setTimeout(() => {
             setDirection(1);
             setCurrentIndex(prev => prev + 1);
           }, 800);
        }
      } else {
        if (navigator.vibrate) navigator.vibrate(20);
      }
    }
  };

  const handleNext = () => {
    if (currentIndex < postPrayerList.length - 1) {
      setDirection(1);
      setCurrentIndex(prev => prev + 1);
    } else if (isAllDone) {
      setShowCompletion(true);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentIndex(prev => prev - 1);
    }
  };

  const resetCurrent = () => {
    if (!currentDhikr) return;
    updatePostPrayerProgress(prayerId, currentDhikr.id, 0);
  };

  const resetAll = () => {
    postPrayerList.forEach(d => {
      updatePostPrayerProgress(prayerId, d.id, 0);
    });
    setCurrentIndex(0);
    setDirection(-1);
    setShowCompletion(false);
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 50 : -50,
      opacity: 0,
      scale: 0.95
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 50 : -50,
      opacity: 0,
      scale: 0.95
    })
  };

  if (showCompletion) {
    return (
      <div className="min-h-full flex flex-col bg-stone-50 dark:bg-stone-950 pb-6 relative overflow-hidden items-center justify-center p-6">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white dark:bg-stone-900 rounded-3xl p-8 shadow-xl text-center max-w-md w-full border border-stone-100 dark:border-stone-800"
        >
          <div className="w-20 h-20 bg-teal-100 dark:bg-teal-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-teal-600 dark:text-teal-400" />
          </div>
          <h2 className="text-2xl font-bold text-stone-800 dark:text-stone-100 mb-2">تقبل الله طاعتك!</h2>
          <p className="text-stone-500 dark:text-stone-400 mb-8">تم إكمال أذكار صلاة {prayerNames[prayerId]} بنجاح.</p>
          
          <div className="space-y-3">
            <button 
              onClick={() => navigate('/')}
              className="w-full py-3 bg-teal-600 text-white rounded-xl font-bold shadow-lg shadow-teal-500/20 hover:bg-teal-700 transition-colors"
            >
              العودة للرئيسية
            </button>
            <button 
              onClick={resetAll}
              className="w-full py-3 bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 rounded-xl font-bold hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              إعادة الأذكار
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-full flex flex-col bg-stone-50 dark:bg-stone-950 pb-6 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#0d9488 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
      </div>

      <header className="sticky top-0 z-10 p-4 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
        <button onClick={() => navigate('/')} className="p-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors">
          <ArrowRight className="w-6 h-6 text-stone-600 dark:text-stone-400" />
        </button>
        <h1 className="text-lg font-bold text-stone-800 dark:text-stone-200">
          أذكار بعد صلاة {prayerNames[prayerId]}
        </h1>
        <div className="w-10"></div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-between p-4 max-w-lg mx-auto w-full h-full">
        
        {/* Progress Bar */}
        <div className="w-full flex items-center gap-2 mb-4 px-2">
          <div className="flex-1 h-2 bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-teal-500"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / postPrayerList.length) * 100}%` }}
            />
          </div>
          <span className="text-xs font-bold text-stone-400 font-mono">
            {currentIndex + 1} / {postPrayerList.length}
          </span>
        </div>

        {/* Card Container */}
        <div className="relative w-full flex-1 flex items-center justify-center min-h-[300px] z-0">
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={currentDhikr?.id || 'empty'}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="absolute w-full cursor-pointer"
              onClick={() => handleTap()}
              whileTap={{ scale: 0.98 }}
            >
              <div className={clsx(
                "bg-white dark:bg-stone-900 rounded-[2rem] shadow-xl border p-6 relative overflow-hidden transition-colors",
                isCompleted ? "border-teal-500 dark:border-teal-500 ring-2 ring-teal-500/20" : "border-stone-100 dark:border-stone-800"
              )}>
                <div className="min-h-[200px] flex flex-col justify-center items-center text-center select-none">
                  <p className="font-serif text-xl md:text-2xl leading-loose text-stone-800 dark:text-stone-100 mb-6" dir="rtl">
                    {currentDhikr?.text}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Controls Area */}
        <div className="w-full mt-8 space-y-6 relative z-10">
          
          {/* Main Counter Button */}
          <div className="flex justify-center items-center gap-8">
            <button 
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="p-3 rounded-full text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-800 disabled:opacity-30 transition-colors"
            >
              <ChevronRight className="w-8 h-8" />
            </button>

            <div className="relative w-32 h-32 flex items-center justify-center">
              {/* Ring Progress */}
              <div className="absolute inset-0 pointer-events-none">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="60"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="transparent"
                    className="text-stone-200 dark:text-stone-800"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="60"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 60}
                    strokeDashoffset={2 * Math.PI * 60 * (1 - currentCount / (currentDhikr?.target || 1))}
                    className={clsx(
                      "transition-all duration-300",
                      isCompleted ? "text-teal-500" : "text-teal-600"
                    )}
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              
              {/* The Button Itself */}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleTap();
                }}
                className={clsx(
                  "w-28 h-28 rounded-full shadow-lg flex items-center justify-center transition-all active:scale-95 touch-manipulation z-10",
                  isCompleted 
                    ? "bg-teal-500 text-white cursor-pointer" 
                    : "bg-white dark:bg-stone-800 text-teal-700 dark:text-teal-300 hover:bg-stone-50 dark:hover:bg-stone-700"
                )}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-10 h-10" />
                ) : (
                  <div className="flex flex-col items-center">
                    <span className="text-4xl font-bold font-mono">{currentCount}</span>
                    <span className="text-xs font-medium opacity-60 uppercase tracking-widest">Count</span>
                  </div>
                )}
              </button>
            </div>

            <button 
              onClick={handleNext}
              className="p-3 rounded-full text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-800 transition-colors"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
          </div>

          {/* Target Indicator & Reset Button */}
          <div className="flex justify-center gap-4">
             <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-stone-900 rounded-xl shadow-sm border border-stone-100 dark:border-stone-800">
               <span className="text-xs text-stone-500 uppercase tracking-wider">الهدف</span>
               <span className="text-lg font-bold font-mono text-stone-800 dark:text-stone-200">{currentDhikr?.target || 0}</span>
             </div>
             
             <button 
               onClick={resetCurrent}
               title="إعادة تعيين هذا الذكر"
               className="flex items-center justify-center w-10 h-10 bg-white dark:bg-stone-900 rounded-xl shadow-sm border border-stone-100 dark:border-stone-800 text-stone-400 hover:text-red-500 transition-colors"
             >
               <RotateCcw className="w-4 h-4" />
             </button>
          </div>

        </div>
      </div>
    </div>
  );
};
