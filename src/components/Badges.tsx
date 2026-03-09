import React from 'react';
import { useAppContext } from '../context/AppContext';
import { motion } from 'motion/react';
import { Trophy } from 'lucide-react';
import clsx from 'clsx';

export const Badges: React.FC = () => {
  const { state } = useAppContext();
  const achievements = state.achievements || [];

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold font-serif text-stone-800 dark:text-stone-200 flex items-center gap-2">
        <Trophy className="w-5 h-5 text-amber-500" />
       الإنجازات
      </h2>
      <div className="grid grid-cols-2 gap-4">
        {achievements.map((achievement) => (
          <motion.div
            key={achievement.id}
            className={clsx(
              "p-4 rounded-3xl border transition-all",
              achievement.isUnlocked
                ? "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800"
                : "bg-stone-50 dark:bg-stone-800 border-stone-100 dark:border-stone-700 opacity-60"
            )}
          >
            <div className="text-3xl mb-2">{achievement.icon}</div>
            <h3 className={clsx("font-bold text-sm", achievement.isUnlocked ? "text-amber-900 dark:text-amber-100" : "text-stone-500")}>
              {achievement.title}
            </h3>
            <p className="text-xs text-stone-500 mt-1">{achievement.description}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
