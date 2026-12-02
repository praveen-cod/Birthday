import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import BirthdayLogin from './components/BirthdayLogin';
import FloatingHearts from './components/FloatingHearts';
import HeartCursor from './components/HeartCursor';
import CelebrationPage from './pages/CelebrationPage';
import FinalePage from './pages/FinalePage';
import GalleryPage from './pages/GalleryPage';
import GiftBoxPage from './pages/GiftBoxPage';
import WelcomePage from './pages/WelcomePage';

const UNLOCK_STORAGE_KEY = 'birthday_wonderland_unlocked';

function AppRoutes() {
  const navigate = useNavigate();
  const [isUnlocked, setIsUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem(UNLOCK_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const handleUnlock = () => {
    try {
      sessionStorage.setItem(UNLOCK_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage failures in restricted contexts
    }
    setIsUnlocked(true);
    navigate('/welcome');
  };

  const handleExit = () => {
    try {
      sessionStorage.removeItem(UNLOCK_STORAGE_KEY);
    } catch {
      // Ignore storage failures in restricted contexts
    }
    setIsUnlocked(false);
    navigate('/', { replace: true });
  };

  return (
    <>
      <FloatingHearts />
      <HeartCursor />
      <Routes>
        <Route path="/" element={<BirthdayLogin onUnlock={handleUnlock} />} />
        <Route
          path="/welcome"
          element={isUnlocked ? <WelcomePage /> : <Navigate to="/" replace />}
        />
        <Route
          path="/celebration"
          element={isUnlocked ? <CelebrationPage /> : <Navigate to="/" replace />}
        />
        <Route
          path="/gallery"
          element={isUnlocked ? <GalleryPage /> : <Navigate to="/" replace />}
        />
        <Route
          path="/finale"
          element={isUnlocked ? <FinalePage /> : <Navigate to="/" replace />}
        />
        <Route
          path="/gift"
          element={
            isUnlocked ? (
              <GiftBoxPage onExit={handleExit} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
