// src/components/TeacherDashboardPage.jsx

import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';

function TeacherDashboardPage() {
  const { userToken } = useAuth();
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // دریافت لیست دوره‌های استاد
  useEffect(() => {
    document.title = 'پنل مدیریت استاد';
    fetch('http://127.0.0.1:8000/api/teacher/courses/', {
      headers: { 'Authorization': `Token ${userToken}` }
    })
    .then(res => res.json())
    .then(data => {
      setCourses(data.results || data);
      setIsLoading(false);
    });
  }, [userToken]);

  // دریافت لیست قرآن‌آموزان یک دوره خاص
  const handleCourseSelect = (courseId) => {
    setSelectedCourse(courseId);
    setStudents([]); // لیست دانش‌آموزان را خالی کن تا لودینگ نمایش داده شود
    fetch(`http://127.0.0.1:8000/api/teacher/courses/${courseId}/students/`, {
      headers: { 'Authorization': `Token ${userToken}` }
    })
    .then(res => res.json())
    .then(data => {
      setStudents(data.results || data);
    });
  };

  if (isLoading) {
    return <div style={{ textAlign: 'center' }}>در حال بارگذاری اطلاعات...</div>;
  }

  return (
    <div className="teacher-dashboard">
      <h2 className="page-title">پنل مدیریت استاد</h2>
      
      <div className="dashboard-layout">
        <div className="dashboard-sidebar">
          <h3>دوره‌های من</h3>
          <ul className="course-list-teacher">
            {courses.map(course => (
              <li 
                key={course.id} 
                className={selectedCourse === course.id ? 'active' : ''}
                onClick={() => handleCourseSelect(course.id)}
              >
                {course.title}
              </li>
            ))}
          </ul>
        </div>

        <div className="dashboard-content">
          {selectedCourse ? (
            <div>
              <h3>قرآن‌آموزان ثبت‌نام شده</h3>
              <div className="student-table-container">
                <table className="student-table">
                  <thead>
                    <tr>
                      <th>نام و نام خانوادگی</th>
                      <th>کد ملی</th>
                      <th>شماره تماس</th>
                      <th>سطح فعلی</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.length > 0 ? students.map(reg => (
                      <tr key={reg.national_id}>
                        <td>{reg.full_name}</td>
                        <td>{reg.national_id}</td>
                        <td>{reg.mobile_number}</td>
                        <td>{reg.current_level}</td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="4">هنوز کسی در این دوره ثبت‌نام نکرده است.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <p>برای مشاهده لیست قرآن‌آموزان، یک دوره را از لیست انتخاب کنید.</p>
          )}
        </div>
      </div>
    </div>
  );
}

// === این خط کلیدی اضافه شده است ===
export default TeacherDashboardPage;