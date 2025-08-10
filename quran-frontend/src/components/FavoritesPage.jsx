// src/components/FavoritesPage.jsx

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

function FavoritesPage() {
  const [favoriteSurahs, setFavoriteSurahs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const auth = useAuth();

  useEffect(() => {
    // فقط اگر کاربر توکن دارد، درخواست را ارسال کن
    if (auth.userToken) {
      setIsLoading(true);
      fetch('http://127.0.0.1:8000/api/favorites/', {
        headers: {
          'Authorization': `Token ${auth.userToken}`
        }
      })
      .then(res => res.json())
      .then(data => {
        setFavoriteSurahs(data.results || data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Error fetching favorites:", err);
        setIsLoading(false);
      });
    } else {
      // اگر کاربر وارد نشده، لیست را خالی نشان بده و بارگذاری را متوقف کن
      setIsLoading(false);
      setFavoriteSurahs([]);
    }
  }, [auth.userToken]);

  if (isLoading) {
    return <p style={{ textAlign: 'center' }}>در حال بارگذاری علاقه‌مندی‌ها...</p>;
  }

  if (!auth.userToken) {
    return (
      <div style={{ textAlign: 'center' }}>
        <p>برای مشاهده این صفحه ابتدا باید وارد حساب کاربری خود شوید.</p>
        <Link to="/login">رفتن به صفحه ورود</Link>
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>سوره‌های مورد علاقه شما</h2>
      <div className="surah-list-container">
        {favoriteSurahs.length > 0 ? (
          favoriteSurahs.map(surah => (
            <Link to={`/surah/${surah.number}`} key={surah.number} className="surah-item">
              <div className="surah-info">
                <span className="surah-number">{surah.number}.</span>
                <div>
                  <div className="surah-name">{surah.name}</div>
                  <div className="surah-translation">{surah.translation_farsi}</div>
                </div>
              </div>
              <div className="surah-meta">
                <span>{surah.revelation_place}</span>
                <span>{surah.number_of_ayahs} آیه</span>
              </div>
            </Link>
          ))
        ) : (
          <p style={{ textAlign: 'center' }}>شما هنوز سوره‌ای را به لیست علاقه‌مندی‌ها اضافه نکرده‌اید.</p>
        )}
      </div>
    </div>
  );
}

export default FavoritesPage;