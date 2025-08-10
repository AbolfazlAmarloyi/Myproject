// src/components/NewConversationModal.jsx

import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';

function NewConversationModal({ isOpen, onClose, onConversationStarted }) {
  const { userToken } = useAuth();
  const [teachers, setTeachers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      fetch('http://127.0.0.1:8000/api/teachers/', {
        headers: { 'Authorization': `Token ${userToken}` }
      })
      .then(res => res.json())
      .then(data => {
        setTeachers(data.results || data);
        setIsLoading(false);
      });
    }
  }, [isOpen, userToken]);

  const handleStartConversation = async (teacherId) => {
    // برای شروع گفتگو، یک پیام اولیه (مثلا "سلام") ارسال می‌کنیم
    // API ما به طور خودکار رشته گفتگو را می‌سازد
    const response = await fetch('http://127.0.0.1:8000/api/messages/send/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Token ${userToken}`
      },
      body: JSON.stringify({
        recipient_id: teacherId,
        text: "سلام"
      })
    });
   const sentMessage = await response.json();

    if (response.ok) {
        // این خط حالا به درستی کار می‌کند چون بک‌اند شناسه گفتگو را می‌فرستد
        onConversationStarted(sentMessage.conversation);
    }
};

  if (!isOpen) return null;

  return (
    <div className="modal-overlay show" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>شروع گفتگوی جدید با یک استاد</h2>
          <button className="modal-close-btn" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {isLoading ? (
            <p>در حال بارگذاری لیست اساتید...</p>
          ) : (
            <ul className="user-list">
              {teachers.length > 0 ? teachers.map(teacher => (
                <li key={teacher.id} onClick={() => handleStartConversation(teacher.id)}>
                  {/* حالا نام کامل فارسی استاد را نمایش می‌دهیم */}
                  {teacher.full_name || teacher.username}
                </li>
              )) : <p>استادی برای نمایش وجود ندارد. ابتدا باید در یک دوره ثبت‌نام کنید.</p>}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default NewConversationModal;