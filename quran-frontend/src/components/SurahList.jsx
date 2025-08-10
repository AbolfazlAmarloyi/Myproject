// src/components/SurahList.jsx

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

function SurahList({ ordering, searchTerm }) {
  const [surahs, setSurahs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [favorites, setFavorites] = useState(new Set());
  
  const auth = useAuth();

  useEffect(() => {
    setIsLoading(true);
    const apiUrl = `http://127.0.0.1:8000/api/surahs/?ordering=${ordering}`;
    
    fetch(apiUrl)
      .then(response => response.json())
      .then(data => {
        setSurahs(data.results || data);
        setIsLoading(false);
      })
      .catch(error => {
        console.error("Error fetching surahs:", error);
        setIsLoading(false);
      });
  }, [ordering]);

  useEffect(() => {
    if (auth.userToken) {
      fetch('http://127.0.0.1:8000/api/favorites/', {
        headers: {
          'Authorization': `Token ${auth.userToken}`
        }
      })
      .then(res => res.json())
      .then(data => {
        const favoriteIds = (data.results || data).map(fav => fav.id);
        setFavorites(new Set(favoriteIds));
      })
      .catch(err => console.error("Error fetching favorites:", err));
    } else {
      setFavorites(new Set());
    }
  }, [auth.userToken]);

  const handleFavoriteClick = (surahId, e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!auth.userToken) {
      alert("برای افزودن به علاقه‌مندی‌ها ابتدا باید وارد شوید.");
      return;
    }

    const newFavorites = new Set(favorites);
    const isCurrentlyFavorite = favorites.has(surahId);

    if (isCurrentlyFavorite) {
      newFavorites.delete(surahId);
    } else {
      newFavorites.add(surahId);
    }
    setFavorites(newFavorites);

    fetch('http://127.0.0.1:8000/api/toggle-favorite/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Token ${auth.userToken}`
      },
      body: JSON.stringify({ surah_id: surahId })
    })
    .then(res => {
      if (!res.ok) {
        setFavorites(new Set(favorites)); 
        alert('خطایی در ارتباط با سرور رخ داد.');
      }
      return res.json();
    })
    .catch(err => {
      console.error("Error toggling favorite:", err);
      setFavorites(new Set(favorites));
      alert('خطایی در ارتباط با سرور رخ داد.');
    });
  };

  const filteredSurahs = searchTerm
    ? surahs.filter(surah => {
        const term = searchTerm.toLowerCase();
        return (
          surah.name.toLowerCase().includes(term) ||
          surah.name_clean.toLowerCase().includes(term) ||
          surah.translation_farsi.toLowerCase().includes(term)
        );
      })
    : surahs;

  if (isLoading) return <p style={{textAlign: 'center'}}>در حال بارگذاری سوره‌ها...</p>;

  return (
    <div className="surah-list-container">
      {filteredSurahs.length > 0 ? (
        filteredSurahs.map(surah => (
          <Link to={`/surah/${surah.number}`} key={surah.number} className="surah-item">
            <div className="surah-info">
              <span className="surah-number">{surah.number}.</span>
              <div className="surah-name">{surah.name}</div>
            </div>
            
            {/* بخش جزئیات از اینجا حذف شد */}

            <div className="surah-actions">
              {auth.userToken && (
                <button 
                  className={`favorite-btn ${favorites.has(surah.id) ? 'active' : ''}`}
                  onClick={(e) => handleFavoriteClick(surah.id, e)}
                  title="افزودن به علاقه‌مندی‌ها"
                >
                  <i className="bi bi-star-fill"></i>
                </button>
              )}
            </div>
          </Link>
        ))
      ) : (
        <p style={{textAlign: 'center'}}>سوره‌ای با این مشخصات یافت نشد.</p>
      )}
    </div>
  );
}

export default SurahList;