// src/components/JuzDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

function JuzDetail() {
  const { juzNumber } = useParams();
  const [ayahs, setAyahs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    fetch(`http://127.0.0.1:8000/api/juz/${juzNumber}/`)
      .then(res => res.json())
      .then(data => {
        // DRF Pagination معمولا نتایج را در کلید 'results' قرار می‌دهد
        setAyahs(data.results || data); 
        setIsLoading(false);
      })
      .catch(error => {
        console.error("Error fetching Juz details:", error);
        setIsLoading(false);
      });
  }, [juzNumber]);

  if (isLoading) return <div className="content-container" style={{textAlign: 'center'}}>در حال بارگذاری آیات...</div>;

  return (
    <div>
      <div className="surah-header-detail">
        <h2>جزء {juzNumber}</h2>
        <Link to="/" className="back-link"> &larr; بازگشت به لیست</Link>
      </div>

      <div className="ayah-list">
        {ayahs.map((ayah, index) => (
          <div key={index} className="ayah-item-detail">
            <div className="ayah-text-section">
                <p className="arabic-text">{ayah.text_arabic}</p>
                <p className="farsi-text">{ayah.text_farsi}</p>
            </div>
            {/* نمایش نام سوره و شماره آیه */}
            <span className="ayah-number-badge">
              {`${ayah.surah_name}: ${ayah.number_in_surah}`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default JuzDetail;