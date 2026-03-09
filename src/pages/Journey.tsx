import React from 'react';
import { PrayerJourney } from '../components/PrayerJourney';

export const JourneyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 pb-24">
      <header className="p-6 pb-2">
        <h1 className="text-3xl font-bold font-serif text-teal-800 dark:text-teal-300">رحلتي</h1>
        <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">تتبع تقدمك ونمو شجرة إيمانك</p>
      </header>
      
      <div className="p-6">
        <PrayerJourney />
      </div>
    </div>
  );
};
