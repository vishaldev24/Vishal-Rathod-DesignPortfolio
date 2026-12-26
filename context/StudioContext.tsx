import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface AccessibilitySettings {
  reducedMotion: boolean;
}

interface StudioContextValue {
  isDark: boolean;
  toggleTheme: () => void;
  a11y: AccessibilitySettings;
  isResumeOpen: boolean;
  setIsResumeOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toggleReducedMotion: () => void;
}

const StudioContext = createContext<StudioContextValue | undefined>(undefined);
const THEME_KEY = 'vr_cinema_theme_2026';

export const StudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light') return false;
      if (saved === 'dark') return true;
      return true;
    } catch {
      return true;
    }
  });

  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  });

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
      } catch {
        // ignore storage restrictions
      }
      return next;
    });
  }, []);

  const toggleReducedMotion = useCallback(() => {
    setReducedMotion((p) => !p);
  }, []);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    document.documentElement.dataset.reducedMotion = String(reducedMotion);
  }, [isDark, reducedMotion]);

  return (
    <StudioContext.Provider
      value={{
        isDark,
        toggleTheme,
        a11y: { reducedMotion },
        isResumeOpen,
        setIsResumeOpen,
        toggleReducedMotion,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
};

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used within StudioProvider');
  return ctx;
}
