import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { useAudio } from '../context/AudioContext';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Moon, Sun, Type, ChevronRight, ChevronLeft, Bookmark, CheckCircle2, X, Search, Copy, Info, Play, Pause, List, Settings, Calendar, Trophy, RotateCcw, RotateCw, SkipBack, SkipForward } from 'lucide-react';
import axios from 'axios';
import clsx from 'clsx';

const getJuzName = (juz: number) => {
  const names = [
    'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر',
    'الحادي عشر', 'الثاني عشر', 'الثالث عشر', 'الرابع عشر', 'الخامس عشر', 'السادس عشر', 'السابع عشر', 'الثامن عشر', 'التاسع عشر', 'العشرون',
    'الحادي والعشرون', 'الثاني والعشرون', 'الثالث والعشرون', 'الرابع والعشرون', 'الخامس والعشرون', 'السادس والعشرون', 'السابع والعشرون', 'الثامن والعشرون', 'التاسع والعشرون', 'الثلاثون'
  ];
  return names[juz - 1] || juz.toString();
};

export const Quran: React.FC = () => {
  const { state, setQuranBookmark, markQuranPageRead, markQuranSurahRead, updatePreferredReciter, updateKhatmah, cancelKhatmah, completeKhatmah, resetAllQuranPages, resetAllQuranSurahs, resetEntireQuranProgress, setNavVisible, toggleTheme } = useAppContext();
  const { audioState, isAudioLoading, playSurah, playAyah, togglePlayPause, skipTime, stopAudio, seekTo } = useAudio();
  const [surahs, setSurahs] = useState<any[]>([]);
  const [surahPageRanges, setSurahPageRanges] = useState<Record<number, number[]>>({});
  const [currentPage, setCurrentPage] = useState<number | null>(null);
  const [ayahs, setAyahs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [fontSize, setFontSize] = useState(24);
  
  const [showSurahListModal, setShowSurahListModal] = useState(false);
  const [showJuzListModal, setShowJuzListModal] = useState(false);
  const [showPageInputModal, setShowPageInputModal] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showVerseModal, setShowVerseModal] = useState(false);
  const [showReciterModal, setShowReciterModal] = useState(false);
  const [showKhatmahModal, setShowKhatmahModal] = useState(false);
  const [showKhatmahPlanModal, setShowKhatmahPlanModal] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{ message: string, action: () => void } | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const [selectedAyah, setSelectedAyah] = useState<any>(null);
  const [tafsir, setTafsir] = useState<string | null>(null);
  const [loadingTafsir, setLoadingTafsir] = useState(false);

  useEffect(() => {
    const isAnyModalOpen = showSurahListModal || showJuzListModal || showPageInputModal || showSearchModal || showVerseModal || showReciterModal || showKhatmahModal || showKhatmahPlanModal || confirmDialog !== null;
    setNavVisible(!isAnyModalOpen);
  }, [showSurahListModal, showJuzListModal, showPageInputModal, showSearchModal, showVerseModal, showReciterModal, showKhatmahModal, showKhatmahPlanModal, confirmDialog]);

  useEffect(() => {
    return () => {
      setNavVisible(true);
    };
  }, []);

  const [pageInput, setPageInput] = useState('');
  const [khatmahDays, setKhatmahDays] = useState(30);

  const reciters = [
    { id: 'ar.abdulbasitmurattal', name: 'عبدالباسط عبد الصمد' },
    { id: 'ar.minshawi', name: 'محمد صديق المنشاوي' },
    { id: 'ar.mahmoudalibanna', name: 'محمود علي البنا' },
    { id: 'ar.yasserad-dussary', name: 'ياسر الدوسري' },
    { id: 'ar.husary', name: 'محمود خليل الحصري' },
    { id: 'ar.alafasy', name: 'مشاري العفاسي' },
    { id: 'ar.mahermuaiqly', name: 'ماهر المعيقلي' },
    { id: 'ar.shaatree', name: 'أبو بكر الشاطري' }, // Using Shatri as a high quality alternative if Sha'sha'i isn't available
    { id: 'ar.sudais', name: 'عبد الرحمن السديس' },
  ];

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchSurahs = async () => {
      try {
        const res = await axios.get('https://api.alquran.cloud/v1/surah');
        setSurahs(res.data.data);
        
        // Fetch page ranges for all surahs
        // To optimize, we can fetch the entire Quran metadata or use a known mapping
        // For now, we'll fetch the surah details which include page numbers
        // We do this in chunks to avoid overwhelming the API
        const ranges: Record<number, number[]> = {};
        const surahList = res.data.data;
        
        // Fetching all 114 might be slow, so we'll fetch them on demand or in background
        // For the UI to show "read" status correctly, we need this data
        // Let's try to fetch the entire Quran structure once
        const quranRes = await axios.get('https://api.alquran.cloud/v1/quran/quran-uthmani');
        quranRes.data.data.surahs.forEach((s: any) => {
          const pages = Array.from(new Set(s.ayahs.map((a: any) => a.page)));
          ranges[s.number] = pages as number[];
        });
        setSurahPageRanges(ranges);
      } catch (error) {
        console.error('Error fetching surahs', error);
      }
    };
    fetchSurahs();
  }, []);

  useEffect(() => {
    if (currentPage) {
      const fetchPage = async () => {
        setLoading(true);
        try {
          const res = await axios.get(`https://api.alquran.cloud/v1/page/${currentPage}/quran-uthmani`);
          setAyahs(res.data.data.ayahs);
          if (scrollRef.current) {
            scrollRef.current.scrollTop = 0;
          }
        } catch (error) {
          console.error('Error fetching page', error);
        } finally {
          setLoading(false);
        }
      };
      fetchPage();
    } else {
      setAyahs([]);
    }
  }, [currentPage]);

  const handleBookmark = (ayahNumber: number, surahNumber: number) => {
    setQuranBookmark(surahNumber, ayahNumber);
    if (navigator.vibrate) navigator.vibrate(50);
  };

  const navigateToJuz = async (juzNumber: number) => {
    setLoading(true);
    setShowJuzListModal(false);
    try {
      const res = await axios.get(`https://api.alquran.cloud/v1/juz/${juzNumber}/quran-uthmani`);
      if (res.data.data.ayahs?.length > 0) {
        setCurrentPage(res.data.data.ayahs[0].page);
      }
    } catch (error) {
      console.error('Error fetching juz start page', error);
      setLoading(false);
    }
  };

  const navigateToSurah = async (surahNumber: number) => {
    setLoading(true);
    setShowSurahListModal(false);
    try {
      const res = await axios.get(`https://api.alquran.cloud/v1/ayah/${surahNumber}:1`);
      setCurrentPage(res.data.data.page);
    } catch (error) {
      console.error('Error fetching surah start page', error);
      setLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    if (!query.trim() || query.length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    
    try {
      // Search using quran-simple-clean for better matching (ignoring diacritics)
      const encodedQuery = encodeURIComponent(query);
      const res = await axios.get(`https://api.alquran.cloud/v1/search/${encodedQuery}/all/quran-simple-clean`);
      
      const rawMatches = res.data.data.matches || [];
      
      // Filter matches to ensure "whole word" matching with allowed affixes
      // This prevents "مصر" from matching "مصروفا" (different root/meaning)
      const filteredMatches = rawMatches.filter((match: any) => {
        const text = match.text;
        const normalizedQuery = query.trim().replace(/[أإآ]/g, 'ا'); // Normalize Alefs in query
        const words = text.split(/\s+/);
        
        // Regex for allowed prefixes and suffixes
        // Prefixes: waw, fa, ba, lam, al, lil, kaf, seen
        const prefixRegex = /^(و|ف)?(ب|ل|ك|س)?(ال|لل)?$/;
        // Suffixes: alif, an, in, on, at, ta marbuta, ya, na, kum, hum, ha, hu
        const suffixRegex = /^(ا|ان|ين|ون|ات|ة|ي|نا|كم|هم|ه|ها)?$/;

        return words.some((word: string) => {
          // Normalize word for comparison (remove hamzas just in case)
          const normalizedWord = word.replace(/[أإآ]/g, 'ا');
          
          const index = normalizedWord.indexOf(normalizedQuery);
          if (index === -1) return false;
          
          // Check parts before and after the query match
          const prefix = normalizedWord.substring(0, index);
          const suffix = normalizedWord.substring(index + normalizedQuery.length);
          
          return prefixRegex.test(prefix) && suffixRegex.test(suffix);
        });
      });

      setSearchResults(filteredMatches);
    } catch (error) {
      console.error('Search error', error);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (searchQuery.trim().length >= 2) {
      searchTimeoutRef.current = setTimeout(() => {
        handleSearch(searchQuery);
      }, 500);
    } else {
      setSearchResults([]);
    }

    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [searchQuery]);

  const fetchTafsir = async (ayahNumber: number) => {
    setLoadingTafsir(true);
    try {
      const res = await axios.get(`https://api.alquran.cloud/v1/ayah/${ayahNumber}/ar.jalalayn`);
      setTafsir(res.data.data.text);
    } catch (error) {
      console.error('Tafsir error', error);
    } finally {
      setLoadingTafsir(false);
    }
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const playNextSurah = () => {
    if (audioState.playingSurah && audioState.playingSurah < 114) {
      playSurah(audioState.playingSurah + 1);
    }
  };

  const playPrevSurah = () => {
    if (audioState.playingSurah && audioState.playingSurah > 1) {
      playSurah(audioState.playingSurah - 1);
    }
  };

  const handleReciterSelect = (reciterId: string) => {
    updatePreferredReciter(reciterId);
    // Play Bismillah (Ayah 1:1) in the selected voice
    playAyah(1, reciterId);
    setShowReciterModal(false);
  };

  const startKhatmah = () => {
    updateKhatmah({
      active: true,
      startDate: new Date().toISOString(),
      targetDays: khatmahDays,
      lastPageRead: state.quranReadPages?.length > 0 ? Math.max(...state.quranReadPages.map(Number)) : 0
    });
    setShowKhatmahModal(false);
  };

  const copyVerse = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('تم نسخ الآية');
  };

  const [dragStart, setDragStart] = useState(0);
  const dragThreshold = 100;

  const onDragEnd = (event: any, info: any) => {
    const offset = info.offset.x;
    if (offset > dragThreshold && currentPage && currentPage < 604) {
      setCurrentPage(currentPage + 1); // Drag right -> Next page
    } else if (offset < -dragThreshold && currentPage && currentPage > 1) {
      setCurrentPage(currentPage - 1); // Drag left -> Previous page
    }
  };

  const checkSurahCompletion = async (pageNumber: number) => {
    // This is a simplified check. Ideally we'd know the page range of each surah.
    // For now, we'll just mark the page as read.
    // To implement "auto-surah-completion", we'd need to fetch surah details.
    markQuranPageRead(pageNumber);
  };

  // Group ayahs by page (though it's only one page now, we keep the structure for compatibility)
  const pages = ayahs.reduce((acc, ayah) => {
    if (!acc[ayah.page]) {
      acc[ayah.page] = {
        pageNumber: ayah.page,
        juz: ayah.juz,
        hizb: Math.ceil(ayah.hizbQuarter / 4),
        ayahs: []
      };
    }
    acc[ayah.page].ayahs.push(ayah);
    return acc;
  }, {} as Record<number, { pageNumber: number, juz: number, hizb: number, ayahs: any[] }>);

  const pagesArray = Object.values(pages).sort((a: any, b: any) => a.pageNumber - b.pageNumber) as { pageNumber: number, juz: number, hizb: number, ayahs: any[] }[];

  const juzScrollRef = useRef<HTMLDivElement>(null);

  const scrollJuz = (direction: 'left' | 'right') => {
    if (juzScrollRef.current) {
      const scrollAmount = 200;
      juzScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className={clsx("min-h-full flex flex-col transition-colors duration-300", state.theme === 'dark' ? "bg-stone-950 text-stone-300" : "bg-stone-50 text-stone-900")}>
      {/* Header Controls */}
      <header className="sticky top-0 z-10 p-4 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md border-b border-stone-200 dark:border-stone-800 flex justify-center">
        <div className="w-full max-w-3xl flex justify-between items-center">
          <div className="flex items-center gap-2">
            {currentPage ? (
              <button onClick={() => setCurrentPage(null)} className="p-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800">
                <ChevronRight className="w-6 h-6" />
              </button>
            ) : (
              <h1 className="text-2xl font-bold font-serif text-teal-800 dark:text-teal-300">المصحف</h1>
            )}
            <button 
              onClick={() => setShowSearchModal(true)}
              className="p-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <Search className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex items-center gap-0.5 sm:gap-1">
            <button 
              onClick={() => setFontSize(f => Math.max(16, f - 2))}
              className="p-1.5 sm:p-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <Type className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setFontSize(f => Math.min(40, f + 2))}
              className="p-1.5 sm:p-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <Type className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
            <button 
              onClick={() => setShowReciterModal(true)}
              className="p-1.5 sm:p-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800"
              title="اختيار القارئ"
            >
              <Settings className="w-5 h-5" />
            </button>
            <button 
              onClick={toggleTheme}
              className="p-1.5 sm:p-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              {state.theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
            </button>
          </div>
        </div>
      </header>

      <div 
        className="flex-1 overflow-y-auto p-4 flex flex-col items-center" 
        ref={scrollRef}
      >
        <div className="w-full max-w-3xl">
          {!currentPage ? (
          <div className="space-y-4">
            {/* Khatmah Progress Card */}
            {state.quranReadPages?.length >= 604 ? (
              <div className="p-6 rounded-3xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-xl mb-6 text-center">
                <Trophy className="w-16 h-16 mx-auto mb-4 opacity-90" />
                <h2 className="text-2xl font-bold font-serif mb-2">مبارك! لقد أتممت قراءة القرآن الكريم</h2>
                <p className="text-sm opacity-90 mb-6">تقبل الله منك وجعله شفيعاً لك يوم القيامة.</p>
                <button 
                  onClick={() => {
                    completeKhatmah();
                    setShowKhatmahModal(true);
                  }}
                  className="w-full py-3 bg-white text-amber-700 rounded-xl font-bold shadow-lg hover:shadow-white/20 transition-all"
                >
                  إعادة ختم المصحف
                </button>
              </div>
            ) : state.khatmah?.active ? (
              <div className="p-6 rounded-3xl bg-gradient-to-br from-teal-600 to-emerald-700 text-white shadow-xl mb-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-xl font-bold font-serif mb-1">ختمة القرآن الكريم</h2>
                    <p className="text-xs opacity-80">الهدف: ختم في {state.khatmah.targetDays} يوم</p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setConfirmDialog({ 
                        message: 'هل أنت متأكد من إلغاء الختمة الحالية؟', 
                        action: cancelKhatmah 
                      })}
                      className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
                      title="إلغاء الختمة"
                    >
                      <X className="w-5 h-5" />
                    </button>
                    <Trophy className="w-8 h-8 opacity-50" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span>التقدم: {Math.round((state.quranReadPages?.length / 604) * 100)}%</span>
                    <span>{state.quranReadPages?.length} / 604 صفحة</span>
                  </div>
                  <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-white transition-all duration-1000" 
                      style={{ width: `${(state.quranReadPages?.length / 604) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <button 
                    onClick={() => {
                      const lastPage = state.quranReadPages?.length > 0 ? Math.max(...state.quranReadPages.map(Number)) : 0;
                      if (lastPage < 604) setCurrentPage(lastPage + 1);
                    }}
                    className="flex-1 py-2 bg-white text-teal-700 rounded-xl text-sm font-bold transition-colors"
                  >
                    متابعة القراءة
                  </button>
                  <button 
                    onClick={() => setShowKhatmahPlanModal(true)}
                    className="flex-1 py-2 bg-white/20 hover:bg-white/30 rounded-xl text-sm font-bold transition-colors"
                  >
                    خطة الختمة
                  </button>
                </div>
              </div>
            ) : (
              <button 
                onClick={() => setShowKhatmahModal(true)}
                className="w-full p-6 rounded-3xl bg-white dark:bg-stone-900 border-2 border-dashed border-teal-200 dark:border-teal-800 flex flex-col items-center gap-2 text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors mb-6"
              >
                <Calendar className="w-8 h-8" />
                <span className="font-bold font-serif">بدء ختمة جديدة</span>
              </button>
            )}

            {/* Reset Progress Buttons */}
            <div className="flex justify-end mb-6 px-2">
            </div>

            <div className="relative mb-4 px-2">
              <button 
                onClick={() => scrollJuz('right')}
                className="absolute right-0 top-[42%] -translate-y-1/2 z-10 p-2 bg-white/90 dark:bg-stone-900/90 rounded-full border border-stone-200 dark:border-stone-800 text-teal-600 active:scale-90 transition-transform"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button 
                onClick={() => scrollJuz('left')}
                className="absolute left-0 top-[42%] -translate-y-1/2 z-10 p-2 bg-white/90 dark:bg-stone-900/90 rounded-full border border-stone-200 dark:border-stone-800 text-teal-600 active:scale-90 transition-transform"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <div 
                ref={juzScrollRef}
                className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar px-10"
              >
                {Array.from({ length: 30 }, (_, i) => i + 1).map(juz => (
                  <button
                    key={juz}
                    onClick={() => {
                      setLoading(true);
                      axios.get(`https://api.alquran.cloud/v1/juz/${juz}/en.asad`).then(res => {
                        if (res.data.data.ayahs?.length > 0) setCurrentPage(res.data.data.ayahs[0].page);
                      }).catch(() => setLoading(false));
                    }}
                    className="px-4 py-2 rounded-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 whitespace-nowrap text-sm font-bold hover:border-teal-500 transition-colors"
                  >
                    الجزء {juz}
                  </button>
                ))}
              </div>
            </div>
            {surahs.map((surah) => {
              const pagesOfSurah = surahPageRanges[surah.number] || [];
              const isSurahRead = pagesOfSurah.length > 0 && pagesOfSurah.every(p => state.quranReadPages?.some(rp => Number(rp) === Number(p)));

              return (
                <motion.div
                  key={surah.number}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigateToSurah(surah.number)}
                  className={clsx(
                    "w-full p-4 rounded-2xl flex justify-between items-center border transition-colors cursor-pointer",
                    state.theme === 'dark' ? "bg-stone-900 border-stone-800 hover:bg-stone-800" : "bg-white border-stone-100 hover:bg-stone-50 shadow-sm"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center text-teal-700 dark:text-teal-300 font-bold font-mono text-sm">
                      {surah.number}
                    </div>
                    <div className="text-right">
                      <h3 className="font-bold font-serif text-lg">{surah.name}</h3>
                      <p className="text-xs text-stone-500">{surah.englishName} • {surah.numberOfAyahs} آية</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        playSurah(surah.number);
                      }}
                      className={clsx(
                        "p-2 rounded-full transition-colors",
                        audioState.playingSurah === surah.number
                          ? "text-amber-600 bg-amber-100 dark:bg-amber-900/50"
                          : "text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700"
                      )}
                      title="تلاوة السورة"
                    >
                      {audioState.playingSurah === surah.number && !audioState.isPaused ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (pagesOfSurah.length > 0) {
                          markQuranSurahRead(surah.number, pagesOfSurah);
                          if (navigator.vibrate) navigator.vibrate([50, 50]);
                        }
                      }}
                      className={clsx(
                        "p-2 rounded-full transition-colors",
                        isSurahRead
                          ? "text-teal-600 bg-teal-100 dark:bg-teal-900/50 dark:text-teal-400"
                          : "text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700"
                      )}
                      title={isSurahRead ? "تراجع عن القراءة" : "إتمام قراءة السورة"}
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </button>
                    <div className="text-xs font-medium px-2 py-1 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hidden sm:block">
                      {surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
          </div>
        ) : (
          <div className="space-y-6 pb-24">
            {pagesArray.map((pageBlock) => {
              const isPageRead = state.quranReadPages?.some(p => Number(p) === Number(pageBlock.pageNumber));
              const mainSurah = pageBlock.ayahs[0]?.surah?.name || '';
              const juzName = getJuzName(pageBlock.juz);
              
              return (
                <motion.div 
                  key={pageBlock.pageNumber} 
                  className="mb-16 pb-12"
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  onDragEnd={onDragEnd}
                >
                  {/* Page Info Header */}
                  <div className="flex justify-between items-center text-xs font-bold text-stone-500 dark:text-stone-400 mb-6 px-2 font-serif border-b border-stone-200 dark:border-stone-800 pb-2">
                    <button 
                      onClick={() => setShowJuzListModal(true)}
                      className="flex-1 text-right hover:text-teal-600 transition-colors"
                    >
                      الجزء {juzName}
                    </button>
                    <div className="flex-1 text-center text-teal-600 dark:text-teal-400">الحزب {pageBlock.hizb}</div>
                    <button 
                      onClick={() => setShowSurahListModal(true)}
                      className="flex-1 text-left hover:text-teal-600 transition-colors"
                    >
                      سُورَةُ {mainSurah.replace('سُورَةُ ', '')}
                    </button>
                  </div>

                  <div 
                    className="leading-loose text-justify font-serif"
                    style={{ fontSize: `${fontSize}px`, lineHeight: '2.5' }}
                    dir="rtl"
                  >
                    {pageBlock.ayahs.map((ayah) => {
                      const isBookmarked = state.quranBookmark?.surah === ayah.surah.number && state.quranBookmark?.ayah === ayah.numberInSurah;
                      const isPlaying = audioState.playingAyah === ayah.number;

                      const ayahSpan = (
                        <span 
                          key={`ayah-${ayah.number}`} 
                          className={clsx(
                            "inline relative group cursor-pointer transition-colors rounded-lg px-1",
                            isBookmarked ? "bg-teal-100/50 dark:bg-teal-900/30" : "hover:bg-stone-100 dark:hover:bg-stone-800/50",
                            isPlaying && "bg-amber-100/50 dark:bg-amber-900/30"
                          )}
                          onClick={() => {
                            setSelectedAyah(ayah);
                            setTafsir(null);
                            setShowVerseModal(true);
                          }}
                        >
                          {ayah.text.replace('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ', '').replace('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ', '')}
                          <span className="inline-flex items-center justify-center w-8 h-8 mx-2 rounded-full border border-teal-200 dark:border-teal-800 text-teal-600 dark:text-teal-400 text-sm font-mono align-middle">
                            {ayah.numberInSurah}
                          </span>
                        </span>
                      );

                      if (ayah.numberInSurah === 1) {
                        return (
                          <React.Fragment key={`frag-${ayah.number}`}>
                            <div className="text-center py-6 my-6 border-y border-stone-200 dark:border-stone-800 block w-full">
                              <h2 className="text-2xl font-bold font-serif text-teal-700 dark:text-teal-400 mb-2">
                                {ayah.surah.name}
                              </h2>
                              {ayah.surah.number !== 1 && ayah.surah.number !== 9 && (
                                <p className="text-lg font-serif text-stone-500 dark:text-stone-400 mt-2">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
                              )}
                            </div>
                            {ayahSpan}
                          </React.Fragment>
                        );
                      }

                      return ayahSpan;
                    })}
                  </div>

                  {/* Page Footer (Page Number) */}
                  <div className="mt-8 flex justify-center">
                    <button 
                      onClick={() => setShowPageInputModal(true)}
                      className="px-6 py-2 bg-stone-100 dark:bg-stone-800 rounded-full text-sm font-bold font-mono text-stone-600 dark:text-stone-300 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors"
                    >
                      {pageBlock.pageNumber}
                    </button>
                  </div>

                  {/* Page Completion */}
                  <div className="mt-10 flex justify-center">
                    <button
                      onClick={() => {
                        // Find all surahs on this page and their full page ranges
                        const surahsOnPage = Array.from(new Set(pageBlock.ayahs.map(a => a.surah.number)));
                        const surahData = surahsOnPage.map(sNum => ({
                          number: sNum,
                          pages: surahPageRanges[sNum] || []
                        }));
                        
                        markQuranPageRead(pageBlock.pageNumber, surahData);
                        if (navigator.vibrate) navigator.vibrate([50, 50]);
                      }}
                      className={clsx(
                        "flex items-center gap-2 px-8 py-4 rounded-full font-bold transition-all shadow-lg",
                        isPageRead
                          ? "bg-teal-100 text-teal-600 dark:bg-teal-900/50 dark:text-teal-400"
                          : "bg-teal-600 text-white shadow-teal-500/20 hover:bg-teal-700 active:scale-95"
                      )}
                    >
                      {isPageRead ? (
                        <><CheckCircle2 className="w-5 h-5" /> تراجع عن القراءة</>
                      ) : (
                        <><BookOpen className="w-5 h-5" /> إتمام قراءة الصفحة</>
                      )}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
        </div>
      </div>

      {/* Reciter Selection Modal */}
      <AnimatePresence>
        {showReciterModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white dark:bg-stone-900 rounded-3xl p-6 w-full max-w-md shadow-2xl max-h-[80vh] flex flex-col"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold font-serif">اختيار القارئ المفضل</h2>
                <button onClick={() => setShowReciterModal(false)} className="p-2 bg-stone-100 dark:bg-stone-800 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="overflow-y-auto space-y-2 pr-2 hide-scrollbar">
                {reciters.map(reciter => (
                  <button
                    key={reciter.id}
                    onClick={() => handleReciterSelect(reciter.id)}
                    className={clsx(
                      "w-full p-4 rounded-2xl flex justify-between items-center transition-colors border",
                      state.preferredReciter === reciter.id
                        ? "bg-teal-600 border-teal-600 text-white"
                        : "bg-stone-50 dark:bg-stone-950 border-stone-200 dark:border-stone-800 hover:bg-teal-50 dark:hover:bg-teal-900/20"
                    )}
                  >
                    <span className="font-bold font-serif text-lg">{reciter.name}</span>
                    {state.preferredReciter === reciter.id && <CheckCircle2 className="w-5 h-5" />}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Khatmah Modal */}
      <AnimatePresence>
        {showKhatmahModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-stone-900 rounded-3xl p-8 w-full max-w-sm shadow-2xl text-center"
            >
              <Calendar className="w-16 h-16 text-teal-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold font-serif mb-2">بدء ختمة جديدة</h2>
              <p className="text-stone-500 dark:text-stone-400 mb-6">اختر المدة التي ترغب في ختم القرآن خلالها</p>
              
              <div className="grid grid-cols-2 gap-3 mb-4">
                {[
                  { label: 'شهر', days: 30 },
                  { label: 'أسبوعان', days: 14 },
                  { label: 'أسبوع', days: 7 },
                ].map(opt => (
                  <button
                    key={opt.days}
                    onClick={() => setKhatmahDays(opt.days)}
                    className={clsx(
                      "py-3 rounded-xl font-bold border-2 transition-all",
                      khatmahDays === opt.days
                        ? "bg-teal-600 border-teal-600 text-white"
                        : "border-stone-200 dark:border-stone-800 hover:border-teal-500"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
                <div className="relative">
                  <input 
                    type="number"
                    placeholder="تخصيص"
                    value={khatmahDays}
                    onChange={(e) => setKhatmahDays(parseInt(e.target.value) || 0)}
                    className={clsx(
                      "w-full py-3 px-2 rounded-xl font-bold border-2 transition-all text-center focus:outline-none",
                      ![7, 14, 30].includes(khatmahDays)
                        ? "bg-teal-600 border-teal-600 text-white placeholder:text-white/50"
                        : "border-stone-200 dark:border-stone-800 focus:border-teal-500"
                    )}
                  />
                </div>
              </div>

              <div className="bg-stone-50 dark:bg-stone-950 p-4 rounded-2xl mb-6 text-right">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-stone-500 text-sm">المعدل اليومي:</span>
                  <span className="font-bold text-teal-600">{Math.ceil(604 / (khatmahDays || 1))} صفحة</span>
                </div>
                <div className="flex justify-between items-center">
                   <span className="text-stone-500 text-sm">تاريخ الختم المتوقع:</span>
                   <span className="font-bold text-teal-600">
                     {new Date(Date.now() + (khatmahDays || 1) * 24 * 60 * 60 * 1000).toLocaleDateString('ar-EG')}
                   </span>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setShowKhatmahModal(false)}
                  className="flex-1 py-3 bg-stone-100 dark:bg-stone-800 rounded-xl font-bold"
                >
                  إلغاء
                </button>
                <button 
                  onClick={startKhatmah}
                  className="flex-1 py-3 bg-teal-600 text-white rounded-xl font-bold shadow-lg shadow-teal-500/20"
                >
                  بدء الآن
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Khatmah Plan Modal */}
      <AnimatePresence>
        {showKhatmahPlanModal && state.khatmah?.active && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white dark:bg-stone-900 rounded-3xl p-6 w-full max-w-md shadow-2xl max-h-[80vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold font-serif">خطة الختمة</h2>
                <button onClick={() => setShowKhatmahPlanModal(false)} className="p-2 bg-stone-100 dark:bg-stone-800 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="p-4 bg-teal-50 dark:bg-teal-900/20 rounded-2xl border border-teal-100 dark:border-teal-800">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-stone-600 dark:text-stone-400">المعدل اليومي المطلوب:</span>
                    <span className="text-xl font-bold text-teal-600">{Math.ceil(604 / state.khatmah.targetDays)} صفحة</span>
                  </div>
                  <p className="text-xs text-stone-500">لختم القرآن في {state.khatmah.targetDays} يوم، يرجى اتباع التقسيم التالي:</p>
                </div>

                <div className="space-y-3">
                  <h3 className="font-bold text-stone-700 dark:text-stone-300">التقسيم المقترح بعد الصلوات:</h3>
                  {[
                    { prayer: 'الفجر', pages: Math.ceil(604 / state.khatmah.targetDays / 5) },
                    { prayer: 'الظهر', pages: Math.ceil(604 / state.khatmah.targetDays / 5) },
                    { prayer: 'العصر', pages: Math.ceil(604 / state.khatmah.targetDays / 5) },
                    { prayer: 'المغرب', pages: Math.ceil(604 / state.khatmah.targetDays / 5) },
                    { prayer: 'العشاء', pages: Math.ceil(604 / state.khatmah.targetDays / 5) },
                  ].map((item, i) => (
                    <div key={i} className="flex justify-between items-center p-4 bg-stone-50 dark:bg-stone-800 rounded-2xl">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-white dark:bg-stone-900 flex items-center justify-center text-teal-600 font-bold text-xs">
                          {i + 1}
                        </div>
                        <span className="font-bold">بعد صلاة {item.prayer}</span>
                      </div>
                      <span className="text-teal-600 font-bold">{item.pages} صفحات</span>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-2xl border border-amber-100 dark:border-amber-800 flex items-start gap-3">
                  <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                    يمكنك تعديل هذا التقسيم حسب وقتك، المهم هو إكمال {Math.ceil(604 / state.khatmah.targetDays)} صفحة يومياً.
                  </p>
                </div>

                <button 
                  onClick={() => {
                    setShowKhatmahPlanModal(false);
                    const lastPage = state.quranReadPages?.length > 0 ? Math.max(...state.quranReadPages.map(Number)) : 0;
                    if (lastPage < 604) setCurrentPage(lastPage + 1);
                  }}
                  className="w-full py-4 bg-teal-600 text-white rounded-2xl font-bold shadow-lg shadow-teal-500/20"
                >
                  ابدأ القراءة الآن
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Audio Player Bar */}
      <AnimatePresence>
        {audioState.playingSurah && (
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            className="fixed bottom-24 left-4 right-4 z-50 bg-white/90 dark:bg-stone-900/90 backdrop-blur-xl border border-stone-200 dark:border-stone-800 p-3 shadow-2xl rounded-3xl"
          >
            <div className="max-w-md mx-auto flex flex-col gap-2">
              {/* Surah/Ayah Info */}
              <div className="flex justify-between items-center">
                <div className="text-right">
                  <h3 className="text-lg font-bold font-serif text-teal-800 dark:text-teal-300">
                    {audioState.playingSurah 
                      ? surahs.find(s => s.number === audioState.playingSurah)?.name 
                      : `آية رقم ${audioState.playingAyah}`}
                  </h3>
                  <p className="text-[10px] text-stone-500 font-medium">
                    {reciters.find(r => r.id === audioState.reciter)?.name}
                  </p>
                </div>
                <button 
                  onClick={stopAudio}
                  className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Progress Slider */}
              <div className="space-y-1">
                <div 
                  className="relative w-full h-1 bg-stone-200 dark:bg-stone-800 rounded-full cursor-pointer group"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const percentage = x / rect.width;
                    seekTo(percentage * audioState.duration);
                  }}
                >
                  <motion.div 
                    className="absolute top-0 left-0 h-full bg-teal-600 rounded-full"
                    style={{ width: `${(audioState.currentTime / audioState.duration) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-[9px] font-bold text-stone-400 font-mono">
                  <span>{formatTime(audioState.currentTime)}</span>
                  <span>{formatTime(audioState.duration)}</span>
                </div>
              </div>
              
              {/* Controls */}
              <div className="flex justify-between items-center px-2">
                <button 
                  onClick={playPrevSurah}
                  className="p-1.5 text-stone-400 hover:text-teal-600 transition-colors disabled:opacity-20"
                  disabled={!audioState.playingSurah || audioState.playingSurah === 1}
                >
                  <SkipBack className="w-5 h-5 fill-current" />
                </button>

                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => skipTime(-5)}
                    className="p-1.5 text-stone-600 dark:text-stone-400 hover:text-teal-600 transition-colors"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>

                  <button 
                    onClick={togglePlayPause}
                    className="w-12 h-12 rounded-full bg-teal-600 text-white flex items-center justify-center shadow-lg shadow-teal-500/30 active:scale-90 transition-transform"
                  >
                    {isAudioLoading ? (
                      <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                    ) : audioState.isPaused ? (
                      <Play className="w-6 h-6 fill-current ml-1" />
                    ) : (
                      <Pause className="w-6 h-6 fill-current" />
                    )}
                  </button>

                  <button 
                    onClick={() => skipTime(5)}
                    className="p-1.5 text-stone-600 dark:text-stone-400 hover:text-teal-600 transition-colors"
                  >
                    <RotateCw className="w-5 h-5" />
                  </button>
                </div>

                <button 
                  onClick={playNextSurah}
                  className="p-1.5 text-stone-400 hover:text-teal-600 transition-colors disabled:opacity-20"
                  disabled={!audioState.playingSurah || audioState.playingSurah === 114}
                >
                  <SkipForward className="w-5 h-5 fill-current" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Juz List Modal */}
      <AnimatePresence>
        {showJuzListModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white dark:bg-stone-900 rounded-3xl p-6 w-full max-w-md shadow-2xl max-h-[80vh] flex flex-col"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold font-serif">فهرس الأجزاء</h2>
                <button onClick={() => setShowJuzListModal(false)} className="p-2 bg-stone-100 dark:bg-stone-800 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 overflow-y-auto pr-2 hide-scrollbar">
                {Array.from({ length: 30 }, (_, i) => i + 1).map(juz => (
                  <button
                    key={juz}
                    onClick={() => navigateToJuz(juz)}
                    className="p-4 rounded-2xl flex flex-col items-center justify-center bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors"
                  >
                    <span className="text-xs text-stone-500 mb-1">الجزء</span>
                    <span className="font-bold font-serif text-xl">{getJuzName(juz)}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Surah List Modal */}
      <AnimatePresence>
        {showSurahListModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white dark:bg-stone-900 rounded-3xl p-6 w-full max-w-md shadow-2xl max-h-[80vh] flex flex-col"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold font-serif">فهرس السور</h2>
                <button onClick={() => setShowSurahListModal(false)} className="p-2 bg-stone-100 dark:bg-stone-800 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="overflow-y-auto space-y-2 pr-2 hide-scrollbar">
                {surahs.map(surah => (
                  <button
                    key={surah.number}
                    onClick={() => navigateToSurah(surah.number)}
                    className="w-full p-4 rounded-2xl flex justify-between items-center bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 flex items-center justify-center bg-teal-100 dark:bg-teal-900/30 rounded-full text-xs font-bold font-mono">{surah.number}</span>
                      <span className="font-bold font-serif text-lg">{surah.name}</span>
                    </div>
                    <span className="text-xs text-stone-500">{surah.numberOfAyahs} آية</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Page Input Modal */}
      <AnimatePresence>
        {showPageInputModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-stone-900 rounded-3xl p-6 w-full max-w-sm shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold font-serif">الانتقال لصفحة</h2>
                <button onClick={() => setShowPageInputModal(false)} className="p-2 bg-stone-100 dark:bg-stone-800 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <input 
                type="number" 
                min="1" max="604"
                value={pageInput}
                onChange={e => setPageInput(e.target.value)}
                placeholder="رقم الصفحة (1 - 604)"
                className="w-full p-4 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 focus:outline-none focus:border-teal-500 text-center text-xl font-bold mb-4"
                autoFocus
              />
              <button 
                onClick={() => {
                  const p = parseInt(pageInput);
                  if (p >= 1 && p <= 604) {
                    setCurrentPage(p);
                    setShowPageInputModal(false);
                    setPageInput('');
                  }
                }}
                className="w-full py-3 bg-teal-600 text-white rounded-xl font-bold"
              >
                انتقال
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Search Modal */}
      <AnimatePresence>
        {showSearchModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white dark:bg-stone-900 rounded-3xl p-6 w-full max-w-md shadow-2xl max-h-[80vh] flex flex-col"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold font-serif">بحث في آيات المصحف</h2>
                <button onClick={() => setShowSearchModal(false)} className="p-2 bg-stone-100 dark:bg-stone-800 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="relative mb-6">
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="اكتب كلمة أو آية (حرفين على الأقل)..."
                  className="w-full p-4 pr-12 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 focus:outline-none focus:border-teal-500 transition-colors"
                  autoFocus
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  {searching ? (
                    <div className="w-5 h-5 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Search className="w-5 h-5 text-stone-400" />
                  )}
                </div>
              </div>
              
              {!searching && searchResults.length > 0 && (
                <div className="mb-4 px-2 text-sm font-bold text-teal-600 dark:text-teal-400">
                  تم العثور على {searchResults.length} نتيجة
                </div>
              )}

              <div className="overflow-y-auto space-y-3 pr-2 hide-scrollbar">
                {searching ? (
                  <div className="text-center py-8 text-stone-500">جاري البحث...</div>
                ) : searchResults.length > 0 ? (
                  searchResults.map((match, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setCurrentPage(match.page);
                        setShowSearchModal(false);
                      }}
                      className="w-full p-4 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-right hover:bg-teal-50 transition-colors"
                    >
                      <p className="font-serif text-lg mb-2 leading-relaxed">{match.text}</p>
                      <div className="flex justify-between items-center text-xs text-stone-500">
                        <span>صفحة {match.page}</span>
                        <span className="font-bold text-teal-600">{match.surah.name} : {match.numberInSurah}</span>
                      </div>
                    </button>
                  ))
                ) : searchQuery && !searching ? (
                  <div className="text-center py-8 text-stone-500">لا توجد نتائج</div>
                ) : null}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Verse Interaction Modal */}
      <AnimatePresence>
        {showVerseModal && selectedAyah && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              className="bg-white dark:bg-stone-900 rounded-t-[2.5rem] sm:rounded-3xl p-8 w-full max-w-md shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <div className="text-right">
                  <h3 className="font-bold font-serif text-xl text-teal-700 dark:text-teal-400">{selectedAyah.surah.name}</h3>
                  <p className="text-xs text-stone-500">آية رقم {selectedAyah.numberInSurah}</p>
                </div>
                <button onClick={() => setShowVerseModal(false)} className="p-2 bg-stone-100 dark:bg-stone-800 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 bg-stone-50 dark:bg-stone-950 rounded-2xl mb-6 text-right font-serif text-lg leading-relaxed">
                {selectedAyah.text}
              </div>

              <div className="grid grid-cols-3 gap-3 mb-6">
                <button 
                  onClick={() => copyVerse(selectedAyah.text)}
                  className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-stone-50 dark:bg-stone-800 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors"
                >
                  <Copy className="w-5 h-5 text-teal-600" />
                  <span className="text-xs font-bold">نسخ</span>
                </button>
                <button 
                  onClick={() => fetchTafsir(selectedAyah.number)}
                  className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-stone-50 dark:bg-stone-800 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors"
                >
                  <Info className="w-5 h-5 text-indigo-600" />
                  <span className="text-xs font-bold">تفسير</span>
                </button>
                <button 
                  onClick={() => playAyah(selectedAyah.number)}
                  className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-stone-50 dark:bg-stone-800 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors"
                >
                  {audioState.playingAyah === selectedAyah.number ? <Pause className="w-5 h-5 text-amber-600" /> : <Play className="w-5 h-5 text-amber-600" />}
                  <span className="text-xs font-bold">استماع</span>
                </button>
              </div>

              {tafsir && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="p-4 bg-indigo-50 dark:bg-indigo-950/30 rounded-2xl text-right"
                >
                  <h4 className="font-bold text-sm text-indigo-700 dark:text-indigo-300 mb-2">تفسير الجلالين:</h4>
                  <p className="text-sm leading-relaxed">{tafsir}</p>
                </motion.div>
              )}
              {loadingTafsir && <div className="text-center py-4 text-stone-500">جاري تحميل التفسير...</div>}

              <button 
                onClick={() => {
                  handleBookmark(selectedAyah.numberInSurah, selectedAyah.surah.number);
                  setShowVerseModal(false);
                }}
                className="w-full py-4 mt-4 bg-teal-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2"
              >
                <Bookmark className="w-5 h-5" />
                {state.quranBookmark?.surah === selectedAyah.surah.number && state.quranBookmark?.ayah === selectedAyah.numberInSurah ? 'إزالة العلامة' : 'وضع علامة مرجعية'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirm Modal */}
      <AnimatePresence>
        {confirmDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-stone-900 w-full max-w-sm rounded-2xl shadow-xl overflow-hidden"
            >
              <div className="p-6 text-center">
                <h3 className="text-lg font-bold text-stone-800 dark:text-stone-200 mb-4">{confirmDialog.message}</h3>
                <div className="flex gap-3 mt-6">
                  <button 
                    onClick={() => setConfirmDialog(null)}
                    className="flex-1 py-3 rounded-xl font-bold text-stone-600 hover:bg-stone-200 dark:text-stone-400 dark:hover:bg-stone-700 transition-colors"
                  >
                    إلغاء
                  </button>
                  <button 
                    onClick={() => {
                      confirmDialog.action();
                      setConfirmDialog(null);
                    }}
                    className="flex-1 py-3 rounded-xl font-bold bg-red-500 text-white hover:bg-red-600 transition-colors"
                  >
                    تأكيد
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
