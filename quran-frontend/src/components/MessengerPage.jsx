// src/components/MessengerPage.jsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import ConversationList from './ConversationList';
import ConversationDetail from './ConversationDetail';
import NewConversationModal from './NewConversationModal';

function MessengerPage() {
  const { conversationId } = useParams();
  const { userToken } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    document.title = 'پیام‌ها';
    if (!userToken) {
      navigate('/login');
      return;
    }

    fetch('http://127.0.0.1:8000/api/messages/', {
      headers: { 'Authorization': `Token ${userToken}` }
    })
    .then(res => res.json())
    .then(data => {
      setConversations(data.results || data);
      setIsLoading(false);
    })
    .catch(err => {
      console.error("Error fetching conversations:", err);
      setIsLoading(false);
    });
  }, [userToken, navigate]);

  const handleConversationSelect = (id) => {
    navigate(`/messages/${id}`);
  };

  const handleConversationStarted = (conversationId) => {
    setIsModalOpen(false);
    // کاربر را به صفحه گفتگوی جدید هدایت می‌کنیم
    navigate(`/messages/${conversationId}`);
    // برای نمایش فوری، لیست گفتگوها را دوباره لود می‌کنیم
    // این روش ساده‌ترین راه برای آپدیت لیست است
    window.location.reload(); 
  };

  if (isLoading) {
    return <div style={{ textAlign: 'center' }}>در حال بارگذاری گفتگوها...</div>;
  }

  return (
    <div className="messenger-container">
      <div className="conversation-list-panel">
        <div className="new-message-header">
          <h3>گفتگوها</h3>
          <button onClick={() => setIsModalOpen(true)} title="پیام جدید">
            <i className="bi bi-plus-square-fill"></i>
          </button>
        </div>
        <ConversationList 
          conversations={conversations}
          onSelect={handleConversationSelect}
          selectedId={conversationId}
        />
      </div>
      <div className="conversation-detail-panel">
        {conversationId ? (
          <ConversationDetail key={conversationId} conversationId={conversationId} />
        ) : (
          <div className="no-conversation-selected">
            <i className="bi bi-chat-text"></i>
            <p>یک گفتگو را برای مشاهده پیام‌ها انتخاب کنید.</p>
          </div>
        )}
      </div>

      <NewConversationModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConversationStarted={handleConversationStarted}
      />
    </div>
  );
}

export default MessengerPage;
