import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { useAppContext } from './AppContext';

interface AudioState {
  playingSurah: number | null;
  playingAyah: number | null;
  isPaused: boolean;
  currentTime: number;
  duration: number;
  reciter: string;
}

interface AudioContextType {
  audioState: AudioState;
  isAudioLoading: boolean;
  playSurah: (surahNumber: number) => Promise<void>;
  playAyah: (ayahNumber: number, reciterId?: string) => Promise<void>;
  togglePlayPause: () => void;
  skipTime: (seconds: number) => void;
  stopAudio: () => void;
  seekTo: (time: number) => void;
}

const AudioContext = createContext<AudioContextType | null>(null);

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) throw new Error('useAudio must be used within an AudioProvider');
  return context;
};

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state } = useAppContext();
  const [audioState, setAudioState] = useState<AudioState>(() => {
    const saved = localStorage.getItem('thakkir_audio_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...parsed, isPaused: true }; // Always start paused on reload
      } catch (e) { /* ignore */ }
    }
    return {
      playingSurah: null,
      playingAyah: null,
      isPaused: true,
      currentTime: 0,
      duration: 0,
      reciter: state.preferredReciter || 'ar.minshawi'
    };
  });

  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playPromiseRef = useRef<Promise<void> | null>(null);
  const playOperationId = useRef(0);

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem('thakkir_audio_state', JSON.stringify(audioState));
  }, [audioState]);

  const stopAudio = () => {
    playOperationId.current += 1; // Invalidate pending operations
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    setAudioState(prev => ({
      ...prev,
      playingSurah: null,
      playingAyah: null,
      isPaused: true,
      currentTime: 0,
      duration: 0
    }));
    setIsAudioLoading(false);
  };

  const playSurah = async (surahNumber: number, startTime: number = 0, force: boolean = false) => {
    if (!force && audioState.playingSurah === surahNumber) {
      togglePlayPause();
      return;
    }

    stopAudio();
    setIsAudioLoading(true);
    const currentOpId = playOperationId.current;
    const reciter = state.preferredReciter || 'ar.minshawi';

    // Short names for constructing mirror URLs
    const shortNames: Record<string, string> = {
      'ar.abdulbasitmurattal': 'basit',
      'ar.minshawi': 'minsh',
      'ar.husary': 'husr',
      'ar.alafasy': 'afs',
      'ar.sudais': 'sds',
      'ar.mahermuaiqly': 'maher',
      'ar.yasserad-dussary': 'yasser',
      'ar.shaatree': 'shatri',
      'ar.mahmoudalibanna': 'bna'
    };

    // Primary Mapping (mp3quran.net - High Quality)
    const reciterMapping: Record<string, string> = {
      'ar.abdulbasitmurattal': 'https://server7.mp3quran.net/basit/',
      'ar.minshawi': 'https://server10.mp3quran.net/minsh/',
      'ar.husary': 'https://server13.mp3quran.net/husr/',
      'ar.alafasy': 'https://server8.mp3quran.net/afs/',
      'ar.sudais': 'https://server11.mp3quran.net/sds/',
      'ar.mahermuaiqly': 'https://server12.mp3quran.net/maher/',
      'ar.yasserad-dussary': 'https://server11.mp3quran.net/yasser/',
      'ar.shaatree': 'https://server11.mp3quran.net/shatri/',
      'ar.mahmoudalibanna': 'https://server8.mp3quran.net/bna/'
    };

    // Specific Fallback Mapping (Backup servers or alternative sources)
    const fallbackMapping: Record<string, string> = {
      'ar.sudais': 'https://mirrors.mp3quran.net/h/sds/',
      'ar.mahmoudalibanna': 'https://mirrors.mp3quran.net/h/bna/',
      'ar.yasserad-dussary': 'https://mirrors.mp3quran.net/h/yasser/',
      'ar.shaatree': 'https://mirrors.mp3quran.net/shatri/'
    };

    const surahStr = surahNumber.toString().padStart(3, '0');
    const shortName = shortNames[reciter];

    // Construct list of URLs to try
    const urlsToTry: string[] = [];
    
    // 1. Primary
    if (reciterMapping[reciter]) {
      urlsToTry.push(`${reciterMapping[reciter]}${surahStr}.mp3`);
    }

    // 2. Specific Fallback
    if (fallbackMapping[reciter]) {
      urlsToTry.push(`${fallbackMapping[reciter]}${surahStr}.mp3`);
    }

    // 3. Generic Mirror (if short name exists)
    if (shortName) {
      urlsToTry.push(`https://mirrors.mp3quran.net/h/${shortName}/${surahStr}.mp3`);
      urlsToTry.push(`https://mirrors.mp3quran.net/${shortName}/${surahStr}.mp3`);
    }

    // 4. Islamic Network CDN (Last resort)
    urlsToTry.push(`https://cdn.islamic.network/quran/audio-surah/128/${reciter}/${surahNumber}.mp3`);

    // 5. Generic MP3Quran Server Loop (Brute force for stability)
    if (shortName) {
       // Try a few known reliable servers if specific ones failed
       [6, 7, 8, 9, 10, 11, 12, 13, 14].forEach(serverNum => {
         urlsToTry.push(`https://server${serverNum}.mp3quran.net/${shortName}/${surahStr}.mp3`);
       });
    }

    // Remove duplicates
    const uniqueUrls = [...new Set(urlsToTry)];

    // Strategy: Try Primary -> Try Fallback -> Try Islamic Network (CDN)
    const playWithFallback = async (urls: string[]) => {
      for (const url of urls) {
        if (playOperationId.current !== currentOpId) return;
        try {
          await new Promise<void>((resolve, reject) => {
            const audio = new Audio(url);
            
            // Set up event listeners before loading
            audio.onloadedmetadata = () => {
              if (playOperationId.current !== currentOpId) {
                reject(new Error('Aborted'));
                return;
              }
              audioRef.current = audio;
              audio.currentTime = startTime; // Set start time
              setAudioState(prev => ({ ...prev, duration: audio.duration }));
              setIsAudioLoading(false);
              resolve();
            };

            audio.onerror = (e) => {
              reject(new Error(`Failed to load ${url}`));
            };

            // Start loading
            audio.load();
          });

          if (playOperationId.current !== currentOpId) return;

          // If we resolved, we have a valid audioRef.current
          if (audioRef.current) {
            const audio = audioRef.current;
            
            audio.ontimeupdate = () => {
              setAudioState(prev => ({ ...prev, currentTime: audio.currentTime }));
            };

            audio.onended = () => {
              stopAudio();
            };

            setAudioState(prev => ({
              ...prev,
              playingSurah: surahNumber,
              playingAyah: null,
              isPaused: false,
              reciter
            }));

            playPromiseRef.current = audio.play();
            await playPromiseRef.current;
            return; // Success, exit the loop
          }
        } catch (e: any) {
          if (e.name === 'AbortError' || e.message?.includes('interrupted')) {
             return;
          }
          console.warn(`Source failed: ${url}`, e);
        }
      }
      
      // If loop finishes without success
      if (playOperationId.current === currentOpId) {
        console.error('All audio sources failed');
        stopAudio();
        alert('عذراً، لا يمكن تشغيل التلاوة لهذا القارئ حالياً. يرجى اختيار قارئ آخر.');
      }
    };

    await playWithFallback(uniqueUrls);
  };

  const playAyah = async (ayahNumber: number, reciterId?: string) => {
    stopAudio();
    setIsAudioLoading(true);
    const currentOpId = playOperationId.current;
    let reciter = reciterId || state.preferredReciter || 'ar.minshawi';

    // Fallback for reciters not supported by Alquran Cloud API for verse-by-verse playback
    const unsupportedReciters = ['ar.mahmoudalibanna', 'ar.yasserad-dussary', 'ar.sudais'];
    if (unsupportedReciters.includes(reciter)) {
      setIsAudioLoading(false);
      return;
    }

    try {
      const res = await fetch(`https://api.alquran.cloud/v1/ayah/${ayahNumber}/${reciter}`);
      if (playOperationId.current !== currentOpId) return;
      
      const data = await res.json();
      const audioUrl = data.data.audio;

      const newAudio = new Audio(audioUrl);
      
      // Wait for metadata to ensure we don't start playing if stopped
      await new Promise<void>((resolve, reject) => {
          newAudio.onloadedmetadata = () => {
             if (playOperationId.current !== currentOpId) {
                 reject(new Error('Aborted'));
                 return;
             }
             audioRef.current = newAudio;
             setAudioState(prev => ({ ...prev, duration: newAudio.duration }));
             setIsAudioLoading(false);
             resolve();
          };
          newAudio.onerror = () => reject(new Error('Failed to load ayah audio'));
          newAudio.load();
      });

      if (playOperationId.current !== currentOpId) return;

      newAudio.ontimeupdate = () => {
        setAudioState(prev => ({ ...prev, currentTime: newAudio.currentTime }));
      };

      newAudio.onended = () => {
        stopAudio();
      };

      setAudioState(prev => ({
        ...prev,
        playingSurah: null,
        playingAyah: ayahNumber,
        isPaused: false,
        reciter
      }));

      playPromiseRef.current = newAudio.play();
      await playPromiseRef.current;
    } catch (error: any) {
      if (error.name !== 'AbortError' && !error.message?.includes('interrupted')) {
        console.error('Error playing ayah', error);
        stopAudio();
      }
    }
  };

  const togglePlayPause = () => {
    if (!audioRef.current) {
      // If we have a saved state but no active audio element, try to resume
      if (audioState.playingSurah) {
        resumeSurah();
      } else if (audioState.playingAyah) {
        playAyah(audioState.playingAyah);
      }
      return;
    }

    if (audioState.isPaused) {
      playPromiseRef.current = audioRef.current.play();
      setAudioState(prev => ({ ...prev, isPaused: false }));
    } else {
      if (playPromiseRef.current) {
        playPromiseRef.current.then(() => {
          audioRef.current?.pause();
          setAudioState(prev => ({ ...prev, isPaused: true }));
        });
      } else {
        audioRef.current.pause();
        setAudioState(prev => ({ ...prev, isPaused: true }));
      }
    }
  };

  const resumeSurah = async () => {
    if (!audioState.playingSurah) return;
    
    const savedTime = audioState.currentTime;
    const surahNumber = audioState.playingSurah;
    
    // Use playSurah with force=true to restart playback from savedTime
    await playSurah(surahNumber, savedTime, true);
  };

  const skipTime = (seconds: number) => {
    if (!audioRef.current) {
      // If no active audio but we have state, update state and it will be used on resume
      setAudioState(prev => ({
        ...prev,
        currentTime: Math.max(0, Math.min(prev.duration, prev.currentTime + seconds))
      }));
      return;
    }
    audioRef.current.currentTime = Math.max(0, Math.min(audioRef.current.duration, audioRef.current.currentTime + seconds));
  };

  const seekTo = (time: number) => {
    if (!audioRef.current) {
      setAudioState(prev => ({ ...prev, currentTime: time }));
      return;
    }
    audioRef.current.currentTime = time;
  };

  return (
    <AudioContext.Provider value={{ 
      audioState, isAudioLoading, playSurah, playAyah, 
      togglePlayPause, skipTime, stopAudio, seekTo 
    }}>
      {children}
    </AudioContext.Provider>
  );
};
