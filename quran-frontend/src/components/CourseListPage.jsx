// src/components/CourseListPage.jsx

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function CourseListPage() {
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    document.title = 'دوره‌های آموزشی';
    fetch('http://127.0.0.1:8000/api/courses/')
      .then(res => res.json())
      .then(data => {
        setCourses(data.results || data);
        setIsLoading(false);
      })
      .catch(error => {
        console.error("Error fetching courses:", error);
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return <div style={{ textAlign: 'center', marginTop: '50px' }}>در حال بارگذاری دوره‌ها...</div>;
  }

  return (
    <div className="course-list-container">
      <h2 className="page-title">دوره‌های آموزشی</h2>
      <div className="course-list">
        {courses.map(course => (
          <Link to={`/course/${course.id}`} key={course.id} className="course-card">
            <div className="course-card-info">
              <h3>{course.title}</h3>
              <p className="instructor">استاد: {course.instructor}</p>
              <p className="description">{course.description.substring(0, 120)}...</p>
              <div className="course-card-footer">
                <span className="level">{course.level}</span>
                <span className="details-link">مشاهده جزئیات و ثبت‌نام &larr;</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default CourseListPage;