// src/components/BookCollectionDetail.jsx

import React, { useState, useEffect } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';

function BookCollectionDetail() {
  const { collectionId } = useParams();
  const [collection, setCollection] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`http://127.0.0.1:8000/api/book-collections/${collectionId}/`)
      .then(response => response.json())
      .then(data => {
        setCollection(data);
        document.title = data.title;
        setIsLoading(false);
      })
      .catch(error => {
        console.error("Error fetching collection details:", error);
        setIsLoading(false);
      });
  }, [collectionId]);

  if (isLoading) {
    return <div style={{ textAlign: 'center', marginTop: '50px' }}>در حال بارگذاری جزئیات...</div>;
  }

  if (!collection) {
    return <div style={{ textAlign: 'center', marginTop: '50px' }}>مجموعه مورد نظر یافت نشد.</div>;
  }

  return (
    <div className="collection-detail-container">
      <div className="collection-detail-header">
        <img 
          src={collection.cover_image || '/default_book_cover.png'} 
          alt={collection.title} 
          className="collection-detail-cover"
          onError={(e) => { e.target.onerror = null; e.target.src="/default_book_cover.png" }}
        />
        <div className="collection-detail-info">
          <h1>{collection.title}</h1>
          <p>{collection.description}</p>
          <RouterLink to="/library" className="back-link">&larr; بازگشت به کتابخانه</RouterLink>
        </div>
      </div>

      <div className="book-list">
        <h3>کتاب‌های این مجموعه</h3>
        {collection.books && collection.books.map(book => (
          <div key={book.id} className="book-item">
            <span>{book.title}</span>
            <a href={book.file} target="_blank" rel="noopener noreferrer" className="download-btn">
              دانلود <i className="bi bi-download"></i>
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BookCollectionDetail;