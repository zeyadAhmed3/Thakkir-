import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, Search, BookOpen, X, Share2, Copy } from 'lucide-react';
import clsx from 'clsx';
import { supplications } from '../hisnAlMuslim';

const categories = Array.from(new Set(supplications.map(s => s.category)));

export const Supplications: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSupplication, setSelectedSupplication] = useState<typeof supplications[0] | null>(null);
  const categoriesScrollRef = useRef<HTMLDivElement>(null);

  const scrollCategories = (direction: 'left' | 'right') => {
    if (categoriesScrollRef.current) {
      const scrollAmount = 200;
      categoriesScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const filteredSupplications = supplications.filter(s => {
    const matchesSearch = s.title.includes(searchQuery) || s.text.includes(searchQuery);
    const matchesCategory = selectedCategory ? s.category === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    if (navigator.vibrate) navigator.vibrate(20);
    // Could add toast notification here
  };

  const handleShare = async (supplication: typeof supplications[0]) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: supplication.title,
          text: `${supplication.title}\n\n${supplication.text}\n\n${supplication.source}`,
        });
      } catch (error) {
        console.log('Error sharing', error);
      }
    } else {
      handleCopy(`${supplication.title}\n\n${supplication.text}\n\n${supplication.source}`);
    }
  };

  return (
    <div className="min-h-full bg-stone-50 dark:bg-stone-950 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md border-b border-stone-200 dark:border-stone-800 p-4">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-2xl font-bold text-stone-800 dark:text-stone-100 mb-4 text-center font-serif">حصن المسلم</h1>
          
          {/* Search Bar */}
          <div className="relative">
            <input
              type="text"
              placeholder="ابحث في الأدعية..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full p-3 pr-10 rounded-xl bg-stone-100 dark:bg-stone-800 border-none focus:ring-2 focus:ring-teal-500 text-stone-800 dark:text-stone-200 placeholder-stone-400"
              dir="rtl"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
          </div>

          {/* Categories */}
          <div className="relative mt-4">
            <button 
              onClick={() => scrollCategories('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-8 h-8 bg-white/90 dark:bg-stone-900/90 rounded-full border border-stone-200 dark:border-stone-800 text-teal-600 active:scale-90 transition-transform shadow-sm"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button 
              onClick={() => scrollCategories('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-8 h-8 bg-white/90 dark:bg-stone-900/90 rounded-full border border-stone-200 dark:border-stone-800 text-teal-600 active:scale-90 transition-transform shadow-sm"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div 
              ref={categoriesScrollRef}
              className="flex gap-2 overflow-x-auto px-9 py-1 hide-scrollbar scroll-smooth w-full"
            >
              <button
                onClick={() => setSelectedCategory(null)}
                className={clsx(
                  "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                  selectedCategory === null
                    ? "bg-teal-600 text-white"
                    : "bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700"
                )}
              >
                الكل
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={clsx(
                    "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                    selectedCategory === cat
                      ? "bg-teal-600 text-white"
                      : "bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-3xl mx-auto p-4 space-y-4">
        {filteredSupplications.map((item) => (
          <motion.div
            key={item.id}
            layoutId={item.id}
            onClick={() => setSelectedSupplication(item)}
            className="bg-white dark:bg-stone-900 rounded-2xl p-4 shadow-sm border border-stone-100 dark:border-stone-800 cursor-pointer hover:border-teal-500/30 transition-colors"
          >
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-medium text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/20 px-2 py-1 rounded-lg">
                {item.category}
              </span>
              <ChevronRight className="w-5 h-5 text-stone-400" />
            </div>
            <h3 className="text-lg font-bold text-stone-800 dark:text-stone-200 mb-2">{item.title}</h3>
            <p className="text-stone-600 dark:text-stone-400 text-sm line-clamp-2 leading-relaxed font-serif">
              {item.text}
            </p>
          </motion.div>
        ))}

        {filteredSupplications.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="w-12 h-12 text-stone-300 mx-auto mb-4" />
            <p className="text-stone-500">لا توجد نتائج مطابقة للبحث</p>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedSupplication && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              layoutId={selectedSupplication.id}
              className="bg-white dark:bg-stone-900 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
            >
              {/* Modal Header */}
              <div className="p-4 border-b border-stone-100 dark:border-stone-800 flex justify-between items-center bg-stone-50 dark:bg-stone-800/50">
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleShare(selectedSupplication)}
                    className="p-2 rounded-full hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-500 transition-colors"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => handleCopy(selectedSupplication.text)}
                    className="p-2 rounded-full hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-500 transition-colors"
                  >
                    <Copy className="w-5 h-5" />
                  </button>
                </div>
                <button 
                  onClick={() => setSelectedSupplication(null)}
                  className="p-2 rounded-full hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-500 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 overflow-y-auto custom-scrollbar">
                <span className="inline-block text-xs font-medium text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/20 px-3 py-1 rounded-lg mb-4">
                  {selectedSupplication.category}
                </span>
                <h2 className="text-2xl font-bold text-stone-800 dark:text-stone-100 mb-6 font-serif leading-tight">
                  {selectedSupplication.title}
                </h2>
                <div className="bg-stone-50 dark:bg-stone-800/30 rounded-2xl p-6 border border-stone-100 dark:border-stone-800/50">
                  <p className="text-xl md:text-2xl leading-loose text-stone-800 dark:text-stone-200 font-serif text-center" dir="rtl">
                    {selectedSupplication.text}
                  </p>
                </div>
                <div className="mt-6 text-center">
                  <span className="text-sm font-medium text-stone-500 dark:text-stone-400 bg-stone-100 dark:bg-stone-800 px-4 py-2 rounded-full">
                    {selectedSupplication.source}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
