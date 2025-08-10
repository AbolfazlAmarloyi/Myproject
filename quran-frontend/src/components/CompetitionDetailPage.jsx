// src/components/ConversationDetail.jsx

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../AuthContext';

function ConversationDetail({ conversationId }) {
  // ما آبجکت user را مستقیماً از useAuth دریافت می‌کنیم
  const { userToken, user } = useAuth();
  const [conversation, setConversation] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);

  // نام کاربری را از آبجکت user می‌خوانیم و دیگر توکن را رمزگشایی نمی‌کنیم
  const currentUsername = user ? user.username : '';

  useEffect(() => {
    if (!conversationId || !userToken) return;

    fetch(`http://127.0.0.1:8000/api/messages/${conversationId}/`, {
      headers: { 'Authorization': `Token ${userToken}` }
    })
    .then(res => res.json())
    .then(data => setConversation(data));
  }, [conversationId, userToken]);

  useEffect(() => {
    // اسکرول خودکار به آخرین پیام
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    // پیدا کردن ID گیرنده
    const recipient = conversation.participants.find(p => p.username !== currentUsername);
    if (!recipient) return;

    const response = await fetch('http://127.0.0.1:8000/api/messages/send/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Token ${userToken}`
      },
      body: JSON.stringify({
        recipient_id: recipient.id,
        text: newMessage
      })
    });
    const sentMessage = await response.json();
    
    // اضافه کردن پیام جدید به لیست پیام‌ها برای نمایش فوری
    if (response.ok) {
        setConversation(prev => ({...prev, messages: [...prev.messages, sentMessage]}));
        setNewMessage('');
    } else {
        console.error("Failed to send message:", sentMessage);
    }
  };

  if (!conversation) {
    return <div style={{textAlign: 'center', padding: '20px'}}>در حال بارگذاری پیام‌ها...</div>;
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h4>{conversation.participants.find(p => p.username !== currentUsername)?.username || 'گفتگو'}</h4>
      </div>
      <div className="messages-area">
        {conversation.messages.map(msg => (
          <div key={msg.id} className={`message-bubble ${msg.sender.username === currentUsername ? 'sent' : 'received'}`}>
            <p>{msg.text}</p>
            <span className="timestamp">{new Date(msg.sent_at).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSendMessage} className="message-input-form">
        <input 
          type="text" 
          placeholder="پیام خود را بنویسید..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
        />
        <button type="submit"><i className="bi bi-send-fill"></i></button>
      </form>
    </div>
  );
}

export default ConversationDetail;
