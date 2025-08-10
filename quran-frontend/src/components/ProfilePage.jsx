// src/components/ProfilePage.jsx

import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { useNavigate, Link } from 'react-router-dom';

function ProfilePage() {
  const { userToken } = useAuth();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    document.title = 'پروفایل کاربری';
    if (!userToken) {
      navigate('/login');
      return;
    }

    fetch('http://127.0.0.1:8000/api/profile/', {
      headers: {
        'Authorization': `Token ${userToken}`
      }
    })
    .then(res => {
      if (!res.ok) {
        throw new Error('خطا در دریافت اطلاعات پروفایل');
      }
      return res.json();
    })
    .then(data => {
      setProfileData(data);
      setIsLoading(false);
    })
    .catch(error => {
      console.error("Error fetching profile:", error);
      setIsLoading(false);
    });

  }, [userToken, navigate]);

  if (isLoading) {
    return <div style={{ textAlign: 'center' }}>در حال بارگذاری پروفایل...</div>;
  }

  if (!profileData) {
    return <div style={{ textAlign: 'center' }}>اطلاعات پروفایل یافت نشد.</div>;
  }

  return (
    <div className="profile-container">
      <h2 className="page-title">پروفایل کاربری</h2>
      
      <div className="profile-info-box">
        <p><strong>نام کاربری:</strong> {profileData.username}</p>
        <p><strong>ایمیل:</strong> {profileData.email}</p>
      </div>

      {/* بخش دوره‌های ثبت‌نام شده */}
      <div className="profile-section">
        <h3>دوره‌های ثبت‌نام شده</h3>
        <div className="item-list">
          {profileData.course_registrations.length > 0 ? (
            profileData.course_registrations.map(reg => (
              <Link to={`/course/${reg.course.id}`} key={reg.course.id} className="profile-item">
                <h4>{reg.course.title}</h4>
                <p>استاد: {reg.course.instructor}</p>
              </Link>
            ))
          ) : (
            <p>شما هنوز در هیچ دوره‌ای ثبت‌نام نکرده‌اید.</p>
          )}
        </div>
      </div>

      {/* === بخش جدید: نتایج مسابقات === */}
      <div className="profile-section">
        <h3>نتایج مسابقات</h3>
        <div className="item-list">
          {profileData.competition_results && profileData.competition_results.length > 0 ? (
            profileData.competition_results.map(result => (
              <div key={result.competition.id} className="profile-item-result">
                <div>
                  <h4>{result.competition.title}</h4>
                  <p>تاریخ شرکت: {new Date(result.completed_at).toLocaleDateString('fa-IR')}</p>
                </div>
                <div className="result-score">
                  نمره: {result.score} از {result.total_questions}
                </div>
              </div>
            ))
          ) : (
            <p>شما هنوز در هیچ مسابقه‌ای شرکت نکرده‌اید.</p>
          )}
        </div>
      </div>
      {/* === پایان بخش جدید === */}

      {/* بخش سوره‌های مورد علاقه */}
      <div className="profile-section">
        <h3>سوره‌های مورد علاقه</h3>
        <div className="item-list">
          {profileData.favorite_surahs.length > 0 ? (
            profileData.favorite_surahs.map(surah => (
              <Link to={`/surah/${surah.number}`} key={surah.number} className="profile-item">
                <h4>{surah.number}. {surah.name}</h4>
                <p>{surah.translation_farsi}</p>
              </Link>
            ))
          ) : (
            <p>شما هنوز سوره‌ای را به علاقه‌مندی‌ها اضافه نکرده‌اید.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;