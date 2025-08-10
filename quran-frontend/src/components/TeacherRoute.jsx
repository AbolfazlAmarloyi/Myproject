// src/components/TeacherRoute.jsx

import React from 'react';
import { useAuth } from '../AuthContext';
import { Navigate, Outlet } from 'react-router-dom';

function TeacherRoute() {
  const { user } = useAuth();

  // اگر کاربر وارد نشده یا نقش او 'teacher' نیست، او را به صفحه اصلی هدایت کن
  if (!user || user.role !== 'teacher') {
    return <Navigate to="/" />;
  }

  // در غیر این صورت، اجازه دسترسی به صفحات داخلی را بده
  return <Outlet />;
}

export default TeacherRoute;
