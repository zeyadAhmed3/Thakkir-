import { Trophy, Star, Medal } from 'lucide-react';

export const LEVELS = [
  { id: 'bronze', name: 'برونزي', threshold: 0, color: 'text-amber-700 bg-amber-100 dark:bg-amber-900/30', icon: Medal },
  { id: 'silver', name: 'فضي', threshold: 50000, color: 'text-stone-400 bg-stone-100 dark:bg-stone-800', icon: Medal },
  { id: 'gold', name: 'ذهبي', threshold: 250000, color: 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/30', icon: Star },
  { id: 'diamond', name: 'ماسي', threshold: 2000000, color: 'text-cyan-400 bg-cyan-100 dark:bg-cyan-900/30', icon: Trophy },
] as const;
