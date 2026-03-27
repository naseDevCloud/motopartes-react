import { useState, useEffect } from 'react';

export const useSimpleTheme = () => {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('dark-mode');
    return saved !== null ? saved === 'true' : 
      window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const toggleTheme = () => {
    setIsDark(prev => {
      const newValue = !prev;
      localStorage.setItem('dark-mode', newValue);
      return newValue;
    });
  };

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.setAttribute('data-theme', 'light');
    }
  }, [isDark]);

  return { isDark, toggleTheme };
};

/*
const SimpleThemeButton = () => {
  const { isDark, toggleTheme } = useSimpleTheme();
  
  return (
    <button onClick={toggleTheme} className="theme-toggle">
      {isDark ? '☀️ Modo Claro' : '🌙 Modo Oscuro'}
    </button>
  );
};*/ 