import React, { useEffect, useRef, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import moment from 'moment-hijri';

export const NotificationManager: React.FC = () => {
  const { state } = useAppContext();
  const adhanAudioRef = useRef<HTMLAudioElement | null>(null);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  
  // Track last notified times to prevent duplicates
  const lastNotifiedRef = useRef<{
    prayer: string | null;
    iqamah: string | null;
    taraweeh: string | null;
    fasting: string | null;
    tasks: Record<string, string>; // taskId -> lastNotifiedTime (ISO string)
    calendar: Record<string, boolean>; // eventId -> notified
  }>({
    prayer: null,
    iqamah: null,
    taraweeh: null,
    fasting: null,
    tasks: {},
    calendar: {}
  });

  // Initialize Audio
  useEffect(() => {
    adhanAudioRef.current = new Audio('https://www.islamcan.com/audio/adhan/azan2.mp3');
    adhanAudioRef.current.preload = 'auto';

    const unlockAudio = () => {
      if (adhanAudioRef.current && !audioUnlocked) {
        adhanAudioRef.current.play().then(() => {
          adhanAudioRef.current?.pause();
          adhanAudioRef.current!.currentTime = 0;
          setAudioUnlocked(true);
          console.log('Audio unlocked');
        }).catch((e) => {
          console.log('Audio unlock failed', e);
        });
      }
    };

    document.addEventListener('click', unlockAudio);
    document.addEventListener('touchstart', unlockAudio);

    return () => {
      document.removeEventListener('click', unlockAudio);
      document.removeEventListener('touchstart', unlockAudio);
    };
  }, [audioUnlocked]);

  // Request Notification Permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Main Check Loop
  useEffect(() => {
    const checkNotifications = () => {
      const now = new Date();
      // Robust HH:mm formatting
      const hours = now.getHours().toString().padStart(2, '0');
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const currentTime = `${hours}:${minutes}`;
      
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      
      // 1. Prayer Times (Adhan & Iqamah)
      if (state.prayerTimes) {
        const prayers = [
          { id: 'Fajr', name: 'الفجر', time: state.prayerTimes.Fajr },
          { id: 'Dhuhr', name: 'الظهر', time: state.prayerTimes.Dhuhr },
          { id: 'Asr', name: 'العصر', time: state.prayerTimes.Asr },
          { id: 'Maghrib', name: 'المغرب', time: state.prayerTimes.Maghrib },
          { id: 'Isha', name: 'العشاء', time: state.prayerTimes.Isha },
        ];

        prayers.forEach(prayer => {
          if (!prayer.time) return;
          
          // Adhan
          if (currentTime === prayer.time) {
            const key = `${now.toDateString()}-${prayer.id}-adhan`;
            const lastPlayed = localStorage.getItem('last_adhan_played');
            
            if (lastNotifiedRef.current.prayer !== key && lastPlayed !== key) {
              localStorage.setItem('last_adhan_played', key);
              lastNotifiedRef.current.prayer = key;
              
              sendNotification(`حان الآن موعد صلاة ${prayer.name}`, {
                body: 'حي على الصلاة، حي على الفلاح',
                icon: '/icon.png' // Assuming icon exists, or default
              });
              
              if (adhanAudioRef.current && audioUnlocked) {
                adhanAudioRef.current.currentTime = 0;
                adhanAudioRef.current.play().then(() => {
                  setTimeout(() => {
                    if (adhanAudioRef.current) {
                      adhanAudioRef.current.pause();
                      adhanAudioRef.current.currentTime = 0;
                    }
                  }, 14000);
                }).catch(e => console.error('Adhan play failed', e));
              }
            }
          }

          // Iqamah (15 mins after)
          const [pHour, pMin] = prayer.time.split(':').map(Number);
          const prayerDate = new Date(now);
          prayerDate.setHours(pHour, pMin, 0, 0);
          const iqamahDate = new Date(prayerDate.getTime() + 15 * 60000);
          const iqamahTime = iqamahDate.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });

          if (currentTime === iqamahTime) {
            const key = `${now.toDateString()}-${prayer.id}-iqamah`;
            if (lastNotifiedRef.current.iqamah !== key) {
              sendNotification(`إقامة صلاة ${prayer.name}`, {
                body: 'ستقام الصلاة الآن',
                silent: true // No sound for Iqamah as requested
              });
              lastNotifiedRef.current.iqamah = key;
            }
          }

          // Taraweeh (Ramadan only, 45 mins after Isha)
          if (prayer.id === 'Isha') {
            const isRamadan = moment().iMonth() === 8; // 8 is Ramadan (0-indexed)
            if (isRamadan) {
              const taraweehDate = new Date(prayerDate.getTime() + 45 * 60000);
              const taraweehTime = taraweehDate.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
              
              if (currentTime === taraweehTime) {
                const key = `${now.toDateString()}-taraweeh`;
                if (lastNotifiedRef.current.taraweeh !== key) {
                  sendNotification('صلاة التراويح', {
                    body: 'حان الآن موعد صلاة التراويح',
                  });
                  lastNotifiedRef.current.taraweeh = key;
                }
              }
            }
          }
        });
      }

      // 2. Fasting Reminders (Night before)
      // Check at 20:00 (8 PM)
      if (currentHour === 20 && currentMinute === 0) {
        const key = `${now.toDateString()}-fasting`;
        if (lastNotifiedRef.current.fasting !== key) {
          const tomorrow = moment().add(1, 'day');
          const tomorrowDay = tomorrow.day(); // 0=Sun, 1=Mon, 4=Thu
          const hijriDay = tomorrow.iDate();
          const hijriMonth = tomorrow.iMonth();

          let fastingReason = '';
          
          // Monday or Thursday
          if (tomorrowDay === 1) fastingReason = 'غداً الاثنين (سنة)';
          else if (tomorrowDay === 4) fastingReason = 'غداً الخميس (سنة)';
          
          // White Days (13, 14, 15)
          else if ([13, 14, 15].includes(hijriDay)) fastingReason = 'غداً من الأيام البيض';
          
          // Ashura (10 Muharram)
          else if (hijriMonth === 0 && hijriDay === 10) fastingReason = 'غداً يوم عاشوراء';
          
          // Arafah (9 Dhul-Hijjah)
          else if (hijriMonth === 11 && hijriDay === 9) fastingReason = 'غداً يوم عرفة';

          if (fastingReason) {
            sendNotification('تذكير بالصيام', {
              body: `${fastingReason}، تقبل الله منا ومنكم صالح الأعمال`
            });
            lastNotifiedRef.current.fasting = key;
          }
        }
      }

      // 3. Task Reminders (Every 12 hours)
      // We'll check at 09:00 and 21:00 for simplicity and consistency
      if ((currentHour === 9 || currentHour === 21) && currentMinute === 0) {
        state.tasks.forEach(task => {
          if (task.isCompleted) return;
          
          const todayStr = now.toISOString().split('T')[0];
          if (todayStr >= task.startDate && todayStr <= task.endDate) {
            const key = `${now.toDateString()}-${currentHour}-${task.id}`;
            if (lastNotifiedRef.current.tasks[task.id] !== key) {
              sendNotification(`تذكير بالمهمة: ${task.title}`, {
                body: `لا تنس إنجاز مهمتك اليوم! الهدف: ${task.target}`
              });
              lastNotifiedRef.current.tasks[task.id] = key;
            }
          }
        });
      }

      // 4. Calendar Events
      const storedEvents = localStorage.getItem('user_calendar_events');
      if (storedEvents) {
        try {
          const events = JSON.parse(storedEvents);
          const todayStr = now.toISOString().split('T')[0];
          
          events.forEach((event: any) => {
            if (event.date === todayStr && event.notificationTime === currentTime) {
              const key = `${event.id}-${todayStr}-${currentTime}`;
              if (!lastNotifiedRef.current.calendar[key]) {
                sendNotification(`تذكير: ${event.title}`, {
                  body: 'حان موعد الحدث المسجل في التقويم'
                });
                lastNotifiedRef.current.calendar[key] = true;
              }
            }
          });
        } catch (e) {
          console.error('Error parsing calendar events', e);
        }
      }
    };

    const interval = setInterval(checkNotifications, 30000); // Check every 30 seconds
    checkNotifications(); // Run immediately

    return () => clearInterval(interval);
  }, [state.prayerTimes, state.tasks, audioUnlocked]);

  const sendNotification = (title: string, options?: NotificationOptions) => {
    if (!('Notification' in window)) return;
    
    if (Notification.permission === 'granted') {
      new Notification(title, options);
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          new Notification(title, options);
        }
      });
    }
  };

  return null; // This component doesn't render anything
};
