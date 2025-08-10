// src/AuthContext.jsx

import React, { createContext, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// ۱. ساخت Context
const AuthContext = createContext(null);

// ۲. ساخت Provider Component
export const AuthProvider = ({ children }) => {
    const [userToken, setUserToken] = useState(localStorage.getItem('userToken') || null);
    const navigate = useNavigate();

    // تابعی برای انجام عمل ورود
    const login = (token) => {
        localStorage.setItem('userToken', token);
        setUserToken(token);
        navigate('/'); // بعد از ورود موفق، به صفحه اصلی برو
    };

    // تابعی برای انجام عمل خروج
    const logout = () => {
        localStorage.removeItem('userToken');
        setUserToken(null);
        navigate('/login'); // بعد از خروج، به صفحه ورود برو
    };

    const value = {
        userToken,
        login,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ۳. ساخت یک هوک سفارشی برای استفاده آسان‌تر از این Context
export const useAuth = () => {
    return useContext(AuthContext);
};