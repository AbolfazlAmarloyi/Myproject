// src/components/ConversationList.jsx

import React from 'react';
import { useAuth } from '../AuthContext';

function ConversationList({ conversations, onSelect, selectedId }) {
  const { user } = useAuth();
  // === این خط کلیدی اصلاح شده است ===
  const currentUserId = user ? user.id : null;

  return (
    <div className="conversation-list">
      {conversations.map(conv => {
        const otherParticipant = conv.participants.find(p => p.id !== currentUserId);
        
        return (
          <div 
            key={conv.id} 
            className={`conversation-item ${selectedId == conv.id ? 'active' : ''}`}
            onClick={() => onSelect(conv.id)}
          >
            <div className="conv-info">
              <p className="participant-name">{otherParticipant?.full_name || otherParticipant?.username || 'گفتگو'}</p>
              <p className="last-message">
                {conv.last_message ? `${conv.last_message.text.substring(0, 25)}...` : 'برای شروع کلیک کنید'}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ConversationList;