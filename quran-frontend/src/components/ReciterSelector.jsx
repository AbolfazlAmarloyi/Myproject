// src/components/ReciterSelector.jsx

import React, { useState, useEffect } from 'react';

function ReciterSelector({ onReciterChange }) {
  const [reciters, setReciters] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // تابع getInitialState با منطق اصلاح شده
  const getInitialState = () => {
    const name = localStorage.getItem('selectedReciterName');
    let photo = localStorage.getItem('selectedReciterPhoto'); // photo با let تعریف می‌شود تا قابل تغییر باشد

    if (name && photo) {
      // *** این بخش کلیدی اضافه شده است ***
      // اگر آدرس با /media/ شروع می‌شد، آن را کامل می‌کنیم
      if (photo.startsWith('/media/')) {
        photo = `http://127.0.0.1:8000${photo}`;
      }
      return { name, photo };
    }
    // اگر اطلاعاتی در حافظه نبود، از مقادیر پیش‌فرض استفاده کن
    return { name: '-- انتخاب نشده --', photo: '/default_avatar.png' };
  };

  const [selectedReciter, setSelectedReciter] = useState(getInitialState);

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/reciters/')
      .then(response => response.json())
      .then(data => {
        const reciterData = data.results || data; 
        const absoluteData = reciterData.map(reciter => {
          let photoUrl = reciter.photo;
          if (photoUrl && photoUrl.startsWith('/media/')) {
            photoUrl = `http://127.0.0.1:8000${photoUrl}`;
          }
          return { ...reciter, photo: photoUrl || '/default_avatar.png' };
        });
        setReciters(absoluteData);
      })
      .catch(error => console.error("Error fetching reciters:", error));
  }, []);
  
  const handleConfirm = () => {
    const checkedRadio = document.querySelector('input[name="reciter_choice"]:checked');
    if (checkedRadio) {
      const { id, name, photo } = checkedRadio.dataset;
      localStorage.setItem('selectedReciterId', id);
      localStorage.setItem('selectedReciterName', name);
      localStorage.setItem('selectedReciterPhoto', photo);
      setSelectedReciter({ name, photo });

      if (onReciterChange) {
        onReciterChange(id);
      }
    }
    setIsModalOpen(false);
  };

  return (
    <>
      <button className="reciter-card" onClick={() => setIsModalOpen(true)}>
        <img src={selectedReciter.photo} alt="عکس قاری" onError={(e) => { e.target.onerror = null; e.target.src="/default_avatar.png" }} />
        <div className="info">
          <p>قاری منتخب</p>
          <h3>{selectedReciter.name}</h3>
        </div>
        <i className="bi bi-chevron-down arrow-icon"></i>
      </button>

      {isModalOpen && (
        <div className="modal-overlay show">
          <div className="modal-content">
            <div className="modal-header"><h2>انتخاب قاری</h2></div>
            <div className="modal-body">
              <ul className="reciter-list">
                {reciters.map(reciter => (
                  <li key={reciter.id}>
                    <label>
                      <img src={reciter.photo} alt={reciter.name} onError={(e) => { e.target.onerror = null; e.target.src="/default_avatar.png" }} />
                      <span>{reciter.name}</span>
                      <input type="radio" name="reciter_choice" value={reciter.id} data-id={reciter.id} data-name={reciter.name} data-photo={reciter.photo} defaultChecked={localStorage.getItem('selectedReciterId') == reciter.id} />
                    </label>
                  </li>
                ))}
              </ul>
            </div>
            <div className="modal-footer">
              <button className="modal-btn" onClick={() => setIsModalOpen(false)}>انصراف</button>
              <button className="modal-btn confirm-btn" onClick={handleConfirm}>تایید</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ReciterSelector;