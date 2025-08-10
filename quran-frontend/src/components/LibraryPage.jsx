// src/components/LibraryPage.jsx

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function LibraryPage() {
  const [collections, setCollections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    document.title = 'کتابخانه دیجیتال';
    fetch('http://127.0.0.1:8000/api/book-collections/')
      .then(response => response.json())
      .then(data => {
        setCollections(data.results || data);
        setIsLoading(false);
      })
      .catch(error => {
        console.error("Error fetching book collections:", error);
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return <div style={{ textAlign: 'center', marginTop: '50px' }}>در حال بارگذاری کتابخانه...</div>;
  }

  return (
    <div className="library-container">
      <h2 className="page-title">کتابخانه دیجیتال</h2>
      <div className="collection-list">
        {collections.map(collection => (
          <Link to={`/library/${collection.id}`} key={collection.id} className="collection-card">
            <img 
              src={collection.cover_image || '/default_book_cover.png'} 
              alt={collection.title} 
              className="collection-cover"
              onError={(e) => { e.target.onerror = null; e.target.src="/default_book_cover.png" }}
            />
            <div className="collection-info">
              <h3>{collection.title}</h3>
              <p>{collection.description?.substring(0, 100) || ''}...</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default LibraryPage;