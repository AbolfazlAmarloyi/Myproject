// src/AuthContext.jsx

import React, { createContext, useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [userToken, setUserToken] = useState(localStorage.getItem('userToken') || null);
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (e) {
                console.error("Failed to parse user from localStorage", e);
                localStorage.removeItem('user');
            }
        }
    }, []);

    const login = (token, userData) => {
        localStorage.setItem('userToken', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUserToken(token);
        setUser(userData);
        navigate('/');
    };

    const logout = () => {
        localStorage.removeItem('userToken');
        localStorage.removeItem('user');
        setUserToken(null);
        setUser(null);
        navigate('/login');
    };

    const value = {
        userToken,
        user,
        login,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    return useContext(AuthContext);
};
