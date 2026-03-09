import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Home, BookOpen, CircleDot, User, SunMoon, ScrollText, Sprout } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import clsx from 'clsx';

const navItems = [
  { path: '/', icon: Home, label: 'الرئيسية' },
  { path: '/quran', icon: BookOpen, label: 'المصحف' },
  { path: '/adhkar', icon: SunMoon, label: 'الأذكار' },
  { path: '/journey', icon: Sprout, label: 'رحلتي' },
  { path: '/sebha', icon: CircleDot, label: 'المسبحة' },
  { path: '/profile', icon: User, label: 'حسابي' },
];

export const Layout: React.FC = () => {
  const { state } = useAppContext();
  return (
    <div className="flex flex-col h-[100dvh] max-w-md mx-auto bg-stone-50 dark:bg-stone-950 relative overflow-hidden shadow-2xl">
      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-20 scroll-smooth">
        <Outlet />
      </main>

      {/* Bottom Navigation Bar */}
      <AnimatePresence>
        {state.isNavVisible && (
          <motion.nav 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="absolute bottom-0 w-full bg-white/80 dark:bg-stone-900/80 backdrop-blur-lg border-t border-stone-200 dark:border-stone-800 pb-safe pt-2 px-4 z-50"
          >
            <ul className="flex justify-around items-center h-16">
              {navItems.map((item) => (
                <li key={item.path} className="flex-1">
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      clsx(
                        'flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors duration-200',
                        isActive
                          ? 'text-teal-600 dark:text-teal-400'
                          : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <div className="relative">
                          <item.icon
                            size={24}
                            strokeWidth={isActive ? 2.5 : 2}
                            className={clsx('transition-transform duration-300', isActive && 'scale-110')}
                          />
                          {isActive && (
                            <motion.div
                              layoutId="nav-indicator"
                              className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 bg-teal-600 dark:bg-teal-400 rounded-full"
                              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                            />
                          )}
                        </div>
                        <span className="text-[10px] font-medium">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
};
