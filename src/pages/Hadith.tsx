import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, BookOpen, ArrowRight, Search, ChevronLeft, X } from 'lucide-react';
import { HadithService, HadithBook, HadithSection, Hadith } from '../services/HadithService';
import clsx from 'clsx';

export const HadithPage: React.FC = () => {
  const navigate = useNavigate();
  const [books, setBooks] = useState<HadithBook[]>([]);
  const [selectedBook, setSelectedBook] = useState<HadithBook | null>(null);
  const [sections, setSections] = useState<any[]>([]);
  const [selectedSection, setSelectedSection] = useState<any | null>(null);
  const [hadiths, setHadiths] = useState<Hadith[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const bookScrollRef = useRef<HTMLDivElement>(null);

  const scrollBooks = (direction: 'left' | 'right') => {
    if (bookScrollRef.current) {
      const scrollAmount = 200;
      bookScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    setBooks(HadithService.getBooks());
  }, []);

  const handleBookSelect = async (book: HadithBook) => {
    setLoading(true);
    setSelectedBook(book);
    setSelectedSection(null);
    setSearchQuery('');
    try {
      const data = await HadithService.getSections(book.id);
      setSections(data);
    } catch (error) {
      console.error('Error fetching sections', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSectionSelect = async (section: any) => {
    setLoading(true);
    setSelectedSection(section);
    try {
      const data = await HadithService.getHadithsBySection(selectedBook!.id, section.id);
      setHadiths(data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Error fetching hadiths', error);
    } finally {
      setLoading(false);
    }
  };

  const resetSelection = () => {
    if (selectedSection) {
      setSelectedSection(null);
      setHadiths([]);
    } else if (selectedBook) {
      setSelectedBook(null);
      setSections([]);
    }
  };

  return (
    <div className="p-6 pb-24 min-h-screen bg-stone-50 dark:bg-stone-950">
      <header className="flex flex-col gap-6 mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {(selectedBook || selectedSection) && (
              <button 
                onClick={resetSelection}
                className="p-2 bg-white dark:bg-stone-900 rounded-full shadow-sm hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              >
                <ArrowRight className="w-5 h-5 text-stone-600 dark:text-stone-400" />
              </button>
            )}
            <div>
              <h1 className="text-3xl font-bold font-serif text-teal-800 dark:text-teal-300">
                {selectedSection ? selectedSection.name : selectedBook ? selectedBook.name : 'الأحاديث النبوية'}
              </h1>
              <p className="text-sm text-stone-500 dark:text-stone-400 mt-1 font-serif">
                {selectedSection ? `من كتاب ${selectedBook?.name}` : selectedBook ? 'اختر مجموعة' : 'اختر كتاباً'}
              </p>
            </div>
          </div>
          {!selectedBook && !selectedSection && (
            <button 
              onClick={() => navigate('/')}
              className="p-2 bg-white dark:bg-stone-900 rounded-full shadow-sm hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <X className="w-6 h-6 text-stone-600 dark:text-stone-400" />
            </button>
          )}
        </div>

        {/* Horizontal Book Navigation */}
        <div className="relative px-8">
          <button 
            onClick={() => scrollBooks('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-white/90 dark:bg-stone-900/90 rounded-full border border-stone-200 dark:border-stone-800 text-teal-600 active:scale-90 transition-transform shadow-sm"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button 
            onClick={() => scrollBooks('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-white/90 dark:bg-stone-900/90 rounded-full border border-stone-200 dark:border-stone-800 text-teal-600 active:scale-90 transition-transform shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <div 
            ref={bookScrollRef}
            className="flex gap-3 overflow-x-auto pb-2 hide-scrollbar px-2"
          >
            {books.map((book) => (
              <button
                key={book.id}
                onClick={() => handleBookSelect(book)}
                className={clsx(
                  "px-6 py-3 rounded-full border whitespace-nowrap text-sm font-bold transition-all duration-300",
                  selectedBook?.id === book.id
                    ? "bg-teal-600 border-teal-600 text-white shadow-lg shadow-teal-500/20"
                    : "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:border-teal-500"
                )}
              >
                {book.name}
              </button>
            ))}
          </div>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div 
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex justify-center items-center py-20"
          >
            <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
          </motion.div>
        ) : !selectedBook ? (
          <motion.div 
            key="books"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 gap-3"
          >
            {books.map((book) => (
              <button
                key={book.id}
                onClick={() => handleBookSelect(book)}
                className="bg-white dark:bg-stone-900 p-5 rounded-2xl shadow-sm border border-stone-100 dark:border-stone-800 flex items-center justify-between hover:bg-teal-50 dark:hover:bg-teal-900/10 transition-colors text-right group"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-teal-50 dark:bg-teal-900/20 rounded-xl group-hover:bg-teal-100 dark:group-hover:bg-teal-900/40 transition-colors">
                    <BookOpen className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div>
                    <span className="font-bold text-lg text-stone-800 dark:text-stone-200">{book.name}</span>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">{book.available} حديث</p>
                  </div>
                </div>
                <ChevronLeft className="w-5 h-5 text-stone-400 group-hover:text-teal-600 transition-colors" />
              </button>
            ))}
          </motion.div>
        ) : !selectedSection ? (
          <motion.div 
            key="sections"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            <div className="relative mb-6">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
              <input 
                type="text" 
                placeholder="بحث في المجموعات..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full p-4 pr-12 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 focus:outline-none focus:border-teal-500 transition-colors"
              />
            </div>
            <div className="grid grid-cols-1 gap-3">
              {sections
                .filter(s => s.name.includes(searchQuery))
                .map((section) => (
                <button
                  key={section.id}
                  onClick={() => handleSectionSelect(section)}
                  className="bg-white dark:bg-stone-900 p-5 rounded-2xl shadow-sm border border-stone-100 dark:border-stone-800 flex items-center justify-between hover:bg-teal-50 dark:hover:bg-teal-900/10 transition-colors text-right"
                >
                  <span className="font-bold text-stone-700 dark:text-stone-300">{section.name}</span>
                  <ChevronLeft className="w-4 h-4 text-stone-400" />
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="hadiths"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {hadiths.map((hadith, index) => (
              <div key={index} className="bg-white dark:bg-stone-900 p-6 rounded-3xl shadow-sm border border-stone-100 dark:border-stone-800 relative overflow-hidden group">
                <BookOpen className="absolute top-4 left-4 w-16 h-16 text-teal-50 dark:text-teal-900/10 rotate-180 transition-transform group-hover:scale-110" />
                
                <div className="relative z-10">
                  <div className="flex justify-between items-center mb-4 pb-4 border-b border-stone-100 dark:border-stone-800">
                    <span className="text-xs font-bold text-teal-600 bg-teal-50 dark:bg-teal-900/20 px-3 py-1 rounded-full">
                      حديث رقم {hadith.number}
                    </span>
                  </div>
                  <p className="text-xl leading-loose font-serif text-stone-800 dark:text-stone-200 text-justify" dir="rtl">
                    {hadith.arab}
                  </p>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
