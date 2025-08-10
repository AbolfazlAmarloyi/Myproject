// src/ThemeContext.jsx

import React, { createContext, useState, useContext, useEffect } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  // تم را از حافظه محلی می‌خوانیم یا پیش‌فرض را 'light' قرار می‌دهیم
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');

  useEffect(() => {
    // هر بار که تم تغییر کرد، آن را به تگ body اضافه می‌کنیم
    document.body.setAttribute('data-theme', theme);
    // و در حافظه محلی ذخیره می‌کنیم
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);