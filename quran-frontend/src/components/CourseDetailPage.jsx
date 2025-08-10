// src/components/CourseDetailPage.jsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

function CourseDetailPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { userToken } = useAuth();

  const [course, setCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState(''); // برای نمایش پیام موفقیت یا خطا

  // State برای فیلدهای فرم
  const [formData, setFormData] = useState({
    full_name: '',
    national_id: '',
    birth_date_shamsi: '',
    mobile_number: '',
    father_name: '',
    current_level: ''
  });

  useEffect(() => {
    fetch(`http://127.0.0.1:8000/api/courses/${courseId}/`)
      .then(res => res.json())
      .then(data => {
        setCourse(data);
        document.title = data.title;
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Error fetching course details:", err);
        setIsLoading(false);
      });
  }, [courseId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!userToken) {
      alert('برای ثبت‌نام، ابتدا باید وارد سایت شوید.');
      navigate('/login');
      return;
    }
    
    try {
      const response = await fetch('http://127.0.0.1:8000/api/courses/register/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${userToken}`
        },
        body: JSON.stringify({
          course: courseId,
          ...formData
        })
      });

      const data = await response.json();

      if (!response.ok) {
        // تبدیل خطاهای احتمالی به یک رشته قابل نمایش
        const errorText = Object.entries(data).map(([key, val]) => `${key}: ${val}`).join('\n');
        throw new Error(errorText || 'خطایی در ثبت‌نام رخ داد.');
      }
      
      setMessage(data.status); // نمایش پیام موفقیت از سرور

    } catch (error) {
      setMessage(`خطا: ${error.message}`);
    }
  };

  if (isLoading) return <div style={{textAlign: 'center'}}>در حال بارگذاری جزئیات دوره...</div>;
  if (!course) return <div style={{textAlign: 'center'}}>دوره یافت نشد.</div>;

  return (
    <div>
      <div className="course-detail-header">
        <h1>{course.title}</h1>
        <p><strong>استاد:</strong> {course.instructor}</p>
        <p><strong>سطح دوره:</strong> {course.level}</p>
        <p><strong>برنامه کلاسی:</strong> {course.schedule}</p>
        <p>{course.description}</p>
      </div>

      <div className="registration-form-container">
        <h2>فرم ثبت‌نام در دوره</h2>
        {userToken ? (
          <form onSubmit={handleSubmit} className="registration-form">
            <div className="form-grid">
              <input name="full_name" value={formData.full_name} onChange={handleInputChange} placeholder="نام و نام خانوادگی" required />
              <input name="national_id" value={formData.national_id} onChange={handleInputChange} placeholder="کد ملی" required />
              <input name="birth_date_shamsi" value={formData.birth_date_shamsi} onChange={handleInputChange} placeholder="تاریخ تولد (مثال: ۱۳۷۰/۰۱/۰۱)" required />
              <input name="mobile_number" value={formData.mobile_number} onChange={handleInputChange} placeholder="شماره تماس (+989...)" required />
              <input name="father_name" value={formData.father_name} onChange={handleInputChange} placeholder="نام پدر" required />
              <input name="current_level" value={formData.current_level} onChange={handleInputChange} placeholder="سطح فعلی شما (مثال: روخوانی)" required />
            </div>
            <button type="submit" className="submit-btn">ثبت‌نام نهایی</button>
          </form>
        ) : (
          <p className="login-prompt">برای ثبت‌نام در این دوره، لطفاً ابتدا <Link to="/login">وارد شوید</Link> یا <Link to="/register">ثبت‌نام کنید</Link>.</p>
        )}
        {message && <p className="form-message">{message}</p>}
      </div>
    </div>
  );
}

export default CourseDetailPage;
