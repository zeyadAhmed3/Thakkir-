import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { AudioProvider } from './context/AudioContext';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Quran } from './pages/Quran';
import { Sebha } from './pages/Sebha';
import { Adhkar } from './pages/Adhkar';
import { PostPrayerAdhkar } from './pages/PostPrayerAdhkar';
import { Profile } from './pages/Profile';
import { JourneyPage } from './pages/Journey';
import { HadithPage } from './pages/Hadith';
import { Supplications } from './pages/Supplications';
import { CalendarPage } from './pages/Calendar';
import { NotificationManager } from './components/NotificationManager';

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <AudioProvider>
          <NotificationManager />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="quran" element={<Quran />} />
                <Route path="hadith" element={<HadithPage />} />
                <Route path="adhkar" element={<Adhkar />} />
                <Route path="supplications" element={<Supplications />} />
                <Route path="post-prayer/:prayerId" element={<PostPrayerAdhkar />} />
                <Route path="sebha" element={<Sebha />} />
                <Route path="journey" element={<JourneyPage />} />
                <Route path="profile" element={<Profile />} />
                <Route path="calendar" element={<CalendarPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AudioProvider>
      </AppProvider>
    </AuthProvider>
  );
}

