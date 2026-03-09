import React, { useState, useEffect, useRef } from 'react';
import { motion, useAnimation, AnimatePresence } from 'motion/react';
import { RefreshCcw, Settings2, CheckCircle, ChevronLeft, ChevronRight, List, X } from 'lucide-react';
import clsx from 'clsx';
import { useAppContext } from '../context/AppContext';

const initialDhikrTypes = [
  { id: '1', text: 'اللهم صل وسلم على سيدنا محمد', target: 100 },
  { id: '2', text: 'استغفر الله', target: 100 },
  { id: '3', text: 'سبحان الله', target: 100 },
  { id: '4', text: 'الحمد لله', target: 100 },
  { id: '5', text: 'لا إله إلا الله', target: 100 },
  { id: '6', text: 'الله اكبر', target: 100 },
  { id: '7', text: 'استغفر الله واتوب إليه', target: 100 },
  { id: '8', text: 'سبحان الله وبحمدة سبحان الله العظيم', target: 100 },
  { id: '9', text: 'لا حول ولا قوه إلا بالله', target: 100 },
  { id: '10', text: 'لا إله إلا الله وحده لا شريك له, له الملك وله الحمد يحيي ويميت وهو على كل شئ قدير', target: 100 },
  { id: '11', text: 'اللهم اغفر لي ذنبي كله، دقه وجله، وأوله وآخره، وعلانيته وسره، ماعلمت منة ومالم اعلم', target: 100 },
  { id: '12', text: 'سبحان الله وبحمده عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته', target: 100 },
  { id: '13', text: 'اللَّهُمَّ أَنْتَ رَبِّي لاَ إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لاَ يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ (سيد الاستغفار)', target: 1 },
  { id: '14', text: 'لا إله إلا انت سبحانك إني كنت الظالمين', target: 100 },
  { id: '15', text: 'اللهم إنك عفو كريم تحب العفو فاعف عنا', target: 100 },
  { id: '16', text: 'اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْمًا كَثِيرًا، وَلَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ، فَاغْفِرْ لِي مَغْفِرَةً مِنْ عِنْدِكَ، وَارْحَمْنِي إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ', target: 100 },
  { id: '17', text: 'اللَّهمَّ إِنِّي أَسْأَلُكَ حُبَّكَ، وَحُبَّ مَنْ يُحِبُّكَ، وَالعمَل الَّذِي يُبَلِّغُني حُبَّكَ، اللَّهُمَّ اجْعل حُبَّكَ أَحَبَّ إِلَيَّ مِن نَفسي، وأَهْلي، ومِن الماءِ البارِدِ', target: 100 },
  { id: '18', text: 'سبحان الله وبحمده عدد ما خلق. سبحان الله وبحمده ملء ما خلق. سبحان الله وبحمده عدد ما في الأرض والسماء. سبحان الله وبحمده ملء ما في السماء والأرض. سبحان الله وبحمده عدد ما أحصى كتابه. سبحان الله وبحمده ملء ما أحصى كتابه. سبحان الله وبحمده عدد كل شيء. سبحان الله وبحمده ملء كل شيء.', target: 100 },
];

export const Sebha: React.FC = () => {
  const { state, addPoints, updateTaskProgress, updateSebhaProgress } = useAppContext();
  
  // Combine default dhikr with active tasbeeh tasks
  const tasbeehTasks = state.tasks?.filter(t => t.type === 'tasbeeh' && t.progress < t.target) || [];
  
  const [dhikrTypes, setDhikrTypes] = useState(() => {
    const saved = localStorage.getItem('customDhikrTypes');
    const customList = saved ? JSON.parse(saved) : initialDhikrTypes;
    
    // Merge with tasks
    return [
      ...customList,
      ...tasbeehTasks.map(t => ({ id: t.id, text: t.title, target: t.target, isTask: true, progress: t.progress }))
    ];
  });

  useEffect(() => {
    localStorage.setItem('customDhikrTypes', JSON.stringify(dhikrTypes.filter(d => !(d as any).isTask)));
  }, [dhikrTypes]);

  const [selectedDhikrId, setSelectedDhikrId] = useState(dhikrTypes[0].id);
  const selectedDhikr = dhikrTypes.find(d => d.id === selectedDhikrId) || dhikrTypes[0];
  const [showSuccess, setShowSuccess] = useState(false);
  const [showDhikrList, setShowDhikrList] = useState(false);
  const controls = useAnimation();

  const [newDhikrText, setNewDhikrText] = useState('');
  const [newDhikrTarget, setNewDhikrTarget] = useState(100);

  const updateDhikrTarget = (id: string, newTarget: number) => {
    setDhikrTypes(dhikrTypes.map(d => d.id === id ? { ...d, target: newTarget } : d));
  };

  const addDhikr = () => {
    if (!newDhikrText) return;
    const newDhikr = {
      id: Date.now().toString(),
      text: newDhikrText,
      target: newDhikrTarget,
    };
    setDhikrTypes([...dhikrTypes, newDhikr]);
    setNewDhikrText('');
    setNewDhikrTarget(100);
  };

  const count = selectedDhikr.isTask 
    ? (selectedDhikr.progress || 0) 
    : (state.sebhaProgress?.[selectedDhikr.id] || 0);

  useEffect(() => {
    setShowSuccess(false);
  }, [selectedDhikr]);

  const handleTap = async () => {
    if (showSuccess) return; // Prevent tapping if already completed

    const newCount = count + 1;
    
    // Update task progress if it's a task
    if (selectedDhikr.isTask) {
      updateTaskProgress(selectedDhikr.id, newCount);
    } else {
      updateSebhaProgress(selectedDhikr.id, newCount);
    }

    // Add 1 point for every single tasbeeh
    addPoints(1);

    if (navigator.vibrate) {
      if (newCount === selectedDhikr.target) {
        navigator.vibrate([100, 50, 100, 50, 200]); // Long celebration vibration
        addPoints(selectedDhikr.isTask ? 50 : 10); // More points for tasks
        setShowSuccess(true);
      } else {
        navigator.vibrate(20); // Short vibration
      }
    } else if (newCount === selectedDhikr.target) {
      addPoints(selectedDhikr.isTask ? 50 : 10);
      setShowSuccess(true);
    }

    // Animate the button
    await controls.start({ scale: 0.95, transition: { duration: 0.05 } });
    controls.start({ scale: 1, transition: { type: 'spring', stiffness: 300, damping: 20 } });
  };

  const handleReset = () => {
    setShowSuccess(false);
    if (selectedDhikr.isTask) {
      updateTaskProgress(selectedDhikr.id, 0);
    } else {
      updateSebhaProgress(selectedDhikr.id, 0);
    }
    if (navigator.vibrate) navigator.vibrate(50);
  };

  const dhikrScrollRef = useRef<HTMLDivElement>(null);

  const scrollDhikr = (direction: 'left' | 'right') => {
    if (dhikrScrollRef.current) {
      const scrollAmount = 200;
      dhikrScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const progress = Math.min((count / selectedDhikr.target) * 100, 100);

  return (
    <div className="h-full flex flex-col p-6 pb-24 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-10 dark:opacity-5">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          <path d="M0,0 L100,0 L100,100 L0,100 Z" fill="url(#grad)" />
          <defs>
            <radialGradient id="grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--color-pastel-green)" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
          </defs>
        </svg>
      </div>

      <header className="flex justify-between items-center mb-8 relative z-10">
        <h1 className="text-3xl font-bold font-serif text-teal-800 dark:text-teal-300">المسبحة</h1>
        <div className="flex gap-2">
          <button onClick={() => setShowDhikrList(true)} className="p-2 rounded-full bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors">
            <List className="w-5 h-5 text-stone-600 dark:text-stone-400" />
          </button>
          <button onClick={handleReset} className="p-2 rounded-full bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors">
            <RefreshCcw className="w-5 h-5 text-stone-600 dark:text-stone-400" />
          </button>
        </div>
      </header>

      {/* Dhikr Selector with Arrows */}
      <div className="relative z-10 mb-6 px-2">
        <button 
          onClick={() => scrollDhikr('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 -mt-2 z-20 flex items-center justify-center w-10 h-10 bg-white/90 dark:bg-stone-900/90 rounded-full border border-stone-200 dark:border-stone-800 text-teal-600 active:scale-90 transition-transform shadow-sm"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
        <button 
          onClick={() => scrollDhikr('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 -mt-2 z-20 flex items-center justify-center w-10 h-10 bg-white/90 dark:bg-stone-900/90 rounded-full border border-stone-200 dark:border-stone-800 text-teal-600 active:scale-90 transition-transform shadow-sm"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <div 
          ref={dhikrScrollRef}
          className="flex gap-4 overflow-x-auto pb-4 snap-x hide-scrollbar px-12"
        >
          {dhikrTypes.map((dhikr) => (
            <button
              key={dhikr.id}
              onClick={() => setSelectedDhikrId(dhikr.id)}
              className={clsx(
                "whitespace-nowrap px-6 py-3 rounded-2xl font-bold text-sm transition-all snap-center flex items-center gap-2 border-2",
                selectedDhikrId === dhikr.id
                  ? "bg-teal-600 border-teal-600 text-white scale-110 z-10"
                  : "bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-800"
              )}
            >
              <span className="font-serif text-base">{dhikr.text}</span>
              {(dhikr as any).isTask && <span className="w-2 h-2 rounded-full bg-amber-400 shadow-sm"></span>}
            </button>
          ))}
        </div>
      </div>

      {/* Main Interaction Area */}
      <div className="flex-1 flex flex-col items-center justify-center relative z-10 w-full">
        <div className="text-center mb-8 h-24 flex flex-col justify-center w-full px-4">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-800 dark:text-stone-200 mb-2 leading-tight">
            {selectedDhikr.text}
          </h2>
          <p className="text-stone-500 dark:text-stone-400 font-mono text-sm">
            الهدف: {selectedDhikr.target}
          </p>
        </div>

        {/* Big Tap Button */}
        <motion.button
          animate={controls}
          onClick={handleTap}
          className="relative group focus:outline-none w-full max-w-[10rem] aspect-square"
        >
          
          {/* Progress Ring */}
          <svg className="absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] -rotate-90 pointer-events-none">
            <circle
              cx="50%"
              cy="50%"
              r="48%"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              className="text-stone-200 dark:text-stone-800"
            />
            <motion.circle
              cx="50%"
              cy="50%"
              r="48%"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              className="text-teal-500"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: progress / 100 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            />
          </svg>

          {/* Inner Button */}
          <div className={clsx(
            "w-full h-full rounded-full shadow-xl dark:shadow-none border-4 flex flex-col items-center justify-center relative overflow-hidden transition-colors duration-500",
            showSuccess 
              ? "bg-teal-500 border-teal-400 text-white" 
              : "bg-gradient-to-br from-white to-stone-100 dark:from-stone-800 dark:to-stone-900 border-white dark:border-stone-800"
          )}>
            
            {showSuccess ? (
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex flex-col items-center"
              >
                <CheckCircle className="w-10 h-10 sm:w-12 sm:h-12 mb-2 text-white" />
                <span className="text-lg sm:text-xl font-bold font-serif">تقبل الله!</span>
              </motion.div>
            ) : (
              <span className="text-5xl sm:text-6xl font-bold font-mono text-teal-700 dark:text-teal-400 tracking-tighter">
                {count}
              </span>
            )}
          </div>
        </motion.button>
      </div>

      {/* Dhikr List Modal */}
      <AnimatePresence>
        {showDhikrList && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-stone-900 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden max-h-[80vh] flex flex-col"
            >
              <div className="p-4 border-b border-stone-100 dark:border-stone-800 flex justify-between items-center bg-stone-50 dark:bg-stone-800/50">
                <h2 className="text-xl font-bold font-serif text-stone-800 dark:text-stone-100">الأذكار</h2>
                <button 
                  onClick={() => setShowDhikrList(false)}
                  className="p-2 rounded-full hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-500 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-4 border-b border-stone-100 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/50">
                <h3 className="font-bold mb-2">إضافة ذكر جديد</h3>
                <input 
                  type="text" 
                  value={newDhikrText} 
                  onChange={(e) => setNewDhikrText(e.target.value)}
                  placeholder="نص الذكر"
                  className="w-full p-2 mb-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800"
                />
                <input 
                  type="number" 
                  value={newDhikrTarget} 
                  onChange={(e) => setNewDhikrTarget(parseInt(e.target.value))}
                  placeholder="الهدف"
                  className="w-full p-2 mb-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800"
                />
                <button onClick={addDhikr} className="w-full p-2 bg-teal-600 text-white rounded-lg">إضافة</button>
              </div>

              <div className="p-4 overflow-y-auto custom-scrollbar flex flex-col gap-2">
                {dhikrTypes.map((dhikr) => (
                  <div
                    key={dhikr.id}
                    className={clsx(
                      "p-4 rounded-xl text-right transition-colors border cursor-pointer",
                      selectedDhikrId === dhikr.id
                        ? "bg-teal-50 dark:bg-teal-900/20 border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-200"
                        : "bg-white dark:bg-stone-900 border-stone-100 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800"
                    )}
                    onClick={() => {
                      setSelectedDhikrId(dhikr.id);
                      setShowDhikrList(false);
                    }}
                  >
                    <div className="font-serif text-lg mb-1">{dhikr.text}</div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-stone-500 font-mono">الهدف:</span>
                      <input
                        type="number"
                        value={dhikr.target}
                        onChange={(e) => updateDhikrTarget(dhikr.id, parseInt(e.target.value))}
                        className="w-16 p-1 rounded bg-transparent border border-stone-300 dark:border-stone-700 text-xs font-mono"
                        onClick={(e) => e.stopPropagation()} // Prevent selecting the dhikr when clicking input
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
